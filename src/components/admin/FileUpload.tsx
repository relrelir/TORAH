import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/lib/supabase';
import { toast } from '@/components/ui/use-toast';
import { useCategories } from '@/hooks/useCategories';
import ChapterInput from './ChapterInput';
import { PDFDocument } from 'pdf-lib';

interface Chapter { name: string; page: number; }

const FileUpload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileDescription, setFileDescription] = useState('');
  const [category, setCategory] = useState<string>('loading');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState('');
  const { categories, loading } = useCategories();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) { setFile(selectedFile); setFileName(selectedFile.name); }
  };

  const handleCoverImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedImage = e.target.files?.[0];
    if (selectedImage) setCoverImage(selectedImage);
  };

  const uploadCoverImage = async (): Promise<string | null> => {
    if (!coverImage) return null;
    try {
      const imageExt = coverImage.name.split('.').pop();
      const imagePath = `covers/${Date.now()}.${imageExt}`;
      const { error: uploadError } = await supabase.storage.from('pdfs').upload(imagePath, coverImage);
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from('pdfs').getPublicUrl(imagePath);
      return publicUrl;
    } catch (error) { console.error('Cover image upload error:', error); return null; }
  };

  const extractPDFPages = async (file: File, fileId: string) => {
    try {
      setProcessingStatus('מפרק עמודים...');
      setProgress(10);
      
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      
      setProgress(20);
      
      const validChapters = chapters.filter(ch => ch.name.trim() && ch.page > 0);
      const pages = [];
      
      for (let i = 0; i < pageCount; i++) {
        const pageNumber = i + 1;
        setProcessingStatus(`מעבד עמוד ${pageNumber} מתוך ${pageCount}...`);
        setProgress(20 + (i / pageCount) * 60);
        
        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
        newPdf.addPage(copiedPage);
        
        const pdfBytes = await newPdf.save();
        const pageBlob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        const pagePath = `${fileId}/page-${pageNumber}.pdf`;
        
        const { error: uploadError } = await supabase.storage
          .from('pdfs')
          .upload(pagePath, pageBlob, {
            upsert: true
          });
          
        if (uploadError) {
          console.error(`Error uploading page ${pageNumber}:`, uploadError);
          continue;
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('pdfs')
          .getPublicUrl(pagePath);
        
        const chapterForPage = validChapters.find(ch => ch.page === pageNumber);
        
        pages.push({
          file_id: fileId,
          page_number: pageNumber,
          chapter_name: chapterForPage ? chapterForPage.name : null,
          url: publicUrl
        });
      }
      
      setProgress(85);
      setProcessingStatus('שומר עמודים במסד הנתונים...');
      
      if (pages.length > 0) {
        const { error } = await supabase
          .from('pages')
          .insert(pages);
          
        if (error) {
          console.error('Error inserting pages:', error);
          throw error;
        }
      }
      
      setProgress(100);
      return { success: true, pageCount: pages.length, totalPages: pageCount };
    } catch (error) {
      console.error('Error extracting PDF pages:', error);
      throw error;
    }
  };

  const handleUpload = async () => {
    if (!file || !fileName || category === 'loading') {
      toast({ title: 'שגיאה', description: 'יש למלא את כל השדות הנדרשים ולבחור קטגוריה תקינה' }); return;
    }
    setUploading(true); setProgress(25); setProcessingStatus('מעלה קובץ...');
    try {
      const coverImageUrl = await uploadCoverImage();
      const fileExt = file.name.split('.').pop();
      const filePath = `${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage.from('pdfs').upload(filePath, file);
      if (uploadError) throw uploadError;
      
      setProgress(50); setProcessingStatus('שומר פרטי קובץ...');
      const { data: { publicUrl } } = supabase.storage.from('pdfs').getPublicUrl(filePath);
      
      const validChapters = chapters.filter(ch => ch.name.trim() && ch.page > 0);
      
      const uploadData = {
        name: fileName,
        description: fileDescription,
        url: publicUrl,
        file_path: filePath,
        category,
        chapters: validChapters.length > 0 ? JSON.stringify(validChapters) : null,
        cover_image_url: coverImageUrl,
        is_active: true
      };
      
      const { data: fileRecord, error: dbError } = await supabase.from('files').insert(uploadData).select().single();
      
      if (dbError) {
        console.error('Database error:', dbError);
        throw dbError;
      }
      
      setProgress(75); setProcessingStatus('יוצר עמודי PDF...');
      
      // Use extractPDFPages instead of createPageEntries
      await extractPDFPages(file, fileRecord.id);
      
      setProgress(100); setProcessingStatus('הושלם!');
      toast({ title: 'הצלחה', description: 'הקובץ הועלה ועובד בהצלחה' });
      setFile(null); setCoverImage(null); setFileName(''); setFileDescription(''); setCategory('loading'); setChapters([]);
    } catch (error) {
      console.error('Upload error:', error);
      toast({ title: 'שגיאה', description: `שגיאה בהעלאת הקובץ: ${error.message}` });
    } finally { setUploading(false); setProgress(0); setProcessingStatus(''); }
  };

  return (
    <div dir="rtl">
      <Card className="elegant-card">
        <CardHeader><CardTitle className="text-right text-foreground">העלאת קובץ חדש</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="text-right">
            <Label htmlFor="file" className="text-right block mb-2 text-foreground">קובץ PDF</Label>
            <Input id="file" type="file" accept=".pdf" onChange={handleFileChange} className="text-right" />
          </div>
          <div className="text-right">
            <Label htmlFor="coverImage" className="text-right block mb-2 text-foreground">תמונת עטיפה</Label>
            <Input id="coverImage" type="file" accept="image/*" onChange={handleCoverImageChange} className="text-right" />
            {coverImage && <p className="text-sm text-muted-foreground mt-1">נבחר: {coverImage.name}</p>}
          </div>
          <div className="text-right">
            <Label htmlFor="fileName" className="text-right block mb-2 text-foreground">שם הקובץ</Label>
            <Input id="fileName" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="הזן שם קובץ" className="text-right" />
          </div>
          <div className="text-right">
            <Label htmlFor="fileDescription" className="text-right block mb-2 text-foreground">תיאור הקובץ</Label>
            <Textarea id="fileDescription" value={fileDescription} onChange={(e) => setFileDescription(e.target.value)} placeholder="הזן תיאור הקובץ" rows={3} className="text-right" />
          </div>
          <div className="text-right">
            <Label htmlFor="category" className="text-right block mb-2 text-foreground">קטגוריה</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="text-right"><SelectValue placeholder="בחר קטגוריה" /></SelectTrigger>
              <SelectContent>
                {loading ? (
                  <SelectItem value="loading" disabled>טוען קטגוריות...</SelectItem>
                ) : (
                  categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name} className="text-right">
                      {cat.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          <ChapterInput chapters={chapters} onChaptersChange={setChapters} />
          {uploading && <div className="space-y-2 text-right"><div className="text-sm text-muted-foreground">{processingStatus}</div><Progress value={progress} className="w-full" /></div>}
          <Button onClick={handleUpload} disabled={uploading || !file || !fileName || category === 'loading'} className="w-full">{uploading ? 'מעלה...' : 'העלה קובץ'}</Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default FileUpload;
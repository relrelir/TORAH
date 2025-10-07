import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase';
import { toast } from '@/components/ui/use-toast';
import ChapterInput from './ChapterInput';
import { PDFDocument } from 'pdf-lib';
import { AlertTriangle } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';

interface Chapter { name: string; page: number; }

interface UploadStats {
  totalPages: number;
  processedPages: number;
  failedPages: number;
  successfulPages: number;
  failedPageNumbers: number[];
}

interface ImprovedFileUploadProps {
  onUploadSuccess?: () => void;
}

const ImprovedFileUpload: React.FC<ImprovedFileUploadProps> = ({ onUploadSuccess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [fileDescription, setFileDescription] = useState('');
  const [category, setCategory] = useState<string>('');
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [processingStatus, setProcessingStatus] = useState('');
  const [uploadStats, setUploadStats] = useState<UploadStats | null>(null);
  const { categories } = useCategories();
  const db = getFirestore(app);
  const storage = getStorage(app);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) { 
      setFile(selectedFile); 
      setFileName(selectedFile.name.replace('.pdf', '')); 
    }
  };

  const extractPDFPagesWithRetry = async (file: File, fileId: string) => {
    const stats: UploadStats = { totalPages: 0, processedPages: 0, failedPages: 0, successfulPages: 0, failedPageNumbers: [] };

    try {
      setProcessingStatus('מפרק עמודים...');
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      stats.totalPages = pageCount;
      
      const validChapters = chapters.filter(ch => ch.name.trim() && ch.page > 0);
      const pages = [];
      
      for (let i = 0; i < pageCount; i++) {
        const pageNumber = i + 1;
        stats.processedPages = i + 1;
        setProcessingStatus(`מעבד עמוד ${pageNumber} מתוך ${pageCount}...`);
        setProgress(20 + (i / pageCount) * 60);
        setUploadStats({...stats});
        
        let success = false;
        for (let retry = 0; retry < 3 && !success; retry++) {
          try {
            const newPdf = await PDFDocument.create();
            const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
            newPdf.addPage(copiedPage);
            const pdfBytes = await newPdf.save();
            const pageBlob = new Blob([pdfBytes], { type: 'application/pdf' });
            const pagePath = `${fileId}/page-${pageNumber}.pdf`;
            const pageStorageRef = ref(storage, pagePath);
            
            await uploadBytes(pageStorageRef, pageBlob);
            const publicUrl = await getDownloadURL(pageStorageRef);
            const chapterForPage = validChapters.find(ch => ch.page === pageNumber);
            
            pages.push({ file_id: fileId, page_number: pageNumber, chapter_name: chapterForPage ? chapterForPage.name : null, url: publicUrl });
            stats.successfulPages++;
            success = true;
          } catch (error) {
            if (retry === 2) {
              stats.failedPages++;
              stats.failedPageNumbers.push(pageNumber);
            } else {
              await new Promise(resolve => setTimeout(resolve, 1000));
            }
          }
        }
      }
      
      if (pages.length > 0) {
        const pagesCollection = collection(db, 'pages');
        const batchSize = 50;
        for (let i = 0; i < pages.length; i += batchSize) {
          const batch = pages.slice(i, i + batchSize);
          for (const page of batch) {
            await addDoc(pagesCollection, page);
          }
        }
      }
      
      setUploadStats(stats);
      return stats;
    } catch (error) {
      throw error;
    }
  };

  const handleUpload = async () => {
    if (!file || !fileName.trim() || !category) {
      toast({ title: 'שגיאה', description: 'יש למלא את כל השדות הנדרשים', variant: 'destructive' }); 
      return;
    }
    
    setUploading(true); 
    setProgress(0); 
    setUploadStats(null);
    
    try {
      setProcessingStatus('מעלה קובץ...');
      setProgress(10);
      
      const fileExt = file.name.split('.').pop();
      const filePath = `${Date.now()}.${fileExt}`;
      const fileStorageRef = ref(storage, filePath);
      
      await uploadBytes(fileStorageRef, file);
      const publicUrl = await getDownloadURL(fileStorageRef);
      const validChapters = chapters.filter(ch => ch.name.trim() && ch.page > 0);
      
      setProcessingStatus('שומר פרטי קובץ...');
      setProgress(15);
      
      const filesCollection = collection(db, 'files');
      const fileRecord = await addDoc(filesCollection, {
        name: fileName.trim(),
        description: fileDescription.trim() || null,
        url: publicUrl,
        file_path: filePath,
        category: category,
        chapters: validChapters.length > 0 ? JSON.stringify(validChapters) : null,
        is_active: true
      });
      
      const stats = await extractPDFPagesWithRetry(file, fileRecord.id);
      
      setProgress(100);
      setProcessingStatus('הושלם!');
      
      if (stats.failedPages > 0) {
        toast({ 
          title: 'הועלה עם שגיאות', 
          description: `הועלו ${stats.successfulPages} עמודים, נכשלו ${stats.failedPages}`, 
          variant: 'destructive' 
        });
      } else {
        toast({ 
          title: 'הצלחה', 
          description: `הקובץ הועלה בהצלחה עם ${stats.successfulPages} עמודים` 
        });
        if (onUploadSuccess) {
          onUploadSuccess();
        }
        // Reset form
        setFile(null); 
        setFileName(''); 
        setFileDescription(''); 
        setCategory(''); 
        setChapters([]);
        setProgress(0);
        setProcessingStatus('');
        setUploadStats(null);
      }
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({ 
        title: 'שגיאה', 
        description: `שגיאה בהעלאת הקובץ: ${error.message}`, 
        variant: 'destructive' 
      });
    } finally { 
      setUploading(false); 
    }
  };

  return (
    <div dir="rtl">
      <Card>
        <CardHeader><CardTitle>העלאת קובץ PDF</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="file">קובץ PDF *</Label>
            <Input 
              id="file"
              type="file" 
              accept=".pdf" 
              onChange={handleFileChange} 
              disabled={uploading}
            />
          </div>
          
          <div>
            <Label htmlFor="fileName">שם הקובץ *</Label>
            <Input 
              id="fileName"
              value={fileName} 
              onChange={(e) => setFileName(e.target.value)}
              placeholder="הכנס שם לקובץ"
              disabled={uploading}
            />
          </div>
          
          <div>
            <Label htmlFor="description">תיאור</Label>
            <Textarea 
              id="description"
              value={fileDescription} 
              onChange={(e) => setFileDescription(e.target.value)}
              placeholder="תיאור אופציונלי לקובץ"
              disabled={uploading}
            />
          </div>
          
          <div>
            <Label htmlFor="category">קטגוריה *</Label>
            <Select value={category} onValueChange={setCategory} disabled={uploading}>
              <SelectTrigger>
                <SelectValue placeholder="בחר קטגוריה" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <ChapterInput 
            chapters={chapters} 
            onChaptersChange={setChapters}
            disabled={uploading}
          />
          
          {uploading && (
            <div className="space-y-2">
              <div className="text-sm font-medium">{processingStatus}</div>
              <Progress value={progress} />
              {uploadStats && (
                <div className="text-xs text-muted-foreground">
                  <div>כולל: {uploadStats.totalPages} | הצליחו: {uploadStats.successfulPages} | נכשלו: {uploadStats.failedPages}</div>
                  {uploadStats.failedPageNumbers.length > 0 && (
                    <div>עמודים שנכשלו: {uploadStats.failedPageNumbers.join(', ')}</div>
                  )}
                </div>
              )}
            </div>
          )}
          
          {uploadStats && !uploading && uploadStats.failedPages > 0 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                נכשלו {uploadStats.failedPages} עמודים מתוך {uploadStats.totalPages}.
                עמודים שנכשלו: {uploadStats.failedPageNumbers.join(', ')}
              </AlertDescription>
            </Alert>
          )}
          
          <Button 
            onClick={handleUpload} 
            disabled={uploading || !file || !fileName.trim() || !category} 
            className="w-full"
          >
            {uploading ? 'מעלה...' : 'העלה קובץ'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImprovedFileUpload;
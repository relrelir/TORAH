import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { getFirestore, doc, getDoc, collection, query, where, getDocs, addDoc, orderBy } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase';
import { toast } from '@/components/ui/use-toast';
import { PDFDocument } from 'pdf-lib';

interface DiagnosticResult {
  fileId: string;
  fileName: string;
  originalPages: number;
  storedPages: number;
  missingPages: number[];
  duplicatePages: number[];
  invalidUrls: number[];
}

const PDFDiagnostics: React.FC = () => {
  const [fileId, setFileId] = useState('');
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [fixing, setFixing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const db = getFirestore(app);
  const storage = getStorage(app);

  const diagnoseFile = async () => {
    if (!fileId.trim()) {
      toast({ title: 'שגיאה', description: 'יש להזין מזהה קובץ' });
      return;
    }

    setLoading(true);
    setResult(null);
    
    try {
      // Get file info
      const fileDoc = await getDoc(doc(db, 'files', fileId));
      if (!fileDoc.exists()) {
        throw new Error('קובץ לא נמצא');
      }
      const fileData = fileDoc.data();

      // Get original PDF to count pages
      const response = await fetch(fileData.url);
      const arrayBuffer = await response.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const originalPages = pdfDoc.getPageCount();

      // Get stored pages
      const pagesCollection = collection(db, 'pages');
      const q = query(pagesCollection, where('file_id', '==', fileId), orderBy('page_number'));
      const querySnapshot = await getDocs(q);
      const pages = querySnapshot.docs.map(doc => doc.data());

      const storedPageNumbers = pages?.map(p => p.page_number) || [];
      const allPages = Array.from({ length: originalPages }, (_, i) => i + 1);
      const missingPages = allPages.filter(p => !storedPageNumbers.includes(p));
      
      // Find duplicates
      const duplicatePages = storedPageNumbers.filter((page, index) => 
        storedPageNumbers.indexOf(page) !== index
      );

      // Check for invalid URLs (basic check)
      const invalidUrls: number[] = [];
      for (const page of pages || []) {
        if (!page.url || !page.url.includes('page-')) {
          invalidUrls.push(page.page_number);
        }
      }

      const diagnosticResult: DiagnosticResult = {
        fileId,
        fileName: fileData.name,
        originalPages,
        storedPages: storedPageNumbers.length,
        missingPages,
        duplicatePages: [...new Set(duplicatePages)],
        invalidUrls
      };

      setResult(diagnosticResult);
      
      if (missingPages.length === 0 && duplicatePages.length === 0 && invalidUrls.length === 0) {
        toast({ title: 'הכל תקין', description: 'כל העמודים נמצאים ותקינים' });
      }

    } catch (error) {
      console.error('Diagnosis error:', error);
      toast({ title: 'שגיאה', description: `שגיאה בבדיקה: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  const fixMissingPages = async () => {
    if (!result || result.missingPages.length === 0) return;

    setFixing(true);
    setProgress(0);
    setStatus('מתחיל תיקון...');

    try {
      // Get file data
      const fileDoc = await getDoc(doc(db, 'files', result.fileId));
      if (!fileDoc.exists()) {
        throw new Error('קובץ לא נמצא');
      }
      const fileData = fileDoc.data();

      // Load original PDF
      const response = await fetch(fileData.url);
      const arrayBuffer = await response.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);

      const totalMissing = result.missingPages.length;
      let processed = 0;

      for (const pageNumber of result.missingPages) {
        setStatus(`מתקן עמוד ${pageNumber}...`);
        setProgress((processed / totalMissing) * 90);

        try {
          // Create single page PDF
          const newPdf = await PDFDocument.create();
          const [copiedPage] = await newPdf.copyPages(pdfDoc, [pageNumber - 1]);
          newPdf.addPage(copiedPage);

          const pdfBytes = await newPdf.save();
          const pageBlob = new Blob([pdfBytes], { type: 'application/pdf' });

          const pagePath = `${result.fileId}/page-${pageNumber}.pdf`;
          const storageRef = ref(storage, pagePath);

          // Upload page
          await uploadBytes(storageRef, pageBlob);

          // Get public URL
          const publicUrl = await getDownloadURL(storageRef);

          // Insert page record
          const pagesCollection = collection(db, 'pages');
          await addDoc(pagesCollection, {
            file_id: result.fileId,
            page_number: pageNumber,
            url: publicUrl,
            chapter_name: null
          });

          processed++;
        } catch (error) {
          console.error(`Error fixing page ${pageNumber}:`, error);
        }
      }

      setProgress(100);
      setStatus('הושלם!');
      toast({ title: 'הצלחה', description: `תוקנו ${processed} עמודים` });
      
      // Re-diagnose to update results
      setTimeout(() => diagnoseFile(), 1000);

    } catch (error) {
      console.error('Fix error:', error);
      toast({ title: 'שגיאה', description: `שגיאה בתיקון: ${error.message}` });
    } finally {
      setFixing(false);
      setProgress(0);
      setStatus('');
    }
  };

  return (
    <div dir="rtl" className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>אבחון עמודי PDF</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="fileId">מזהה קובץ</Label>
            <Input
              id="fileId"
              value={fileId}
              onChange={(e) => setFileId(e.target.value)}
              placeholder="הזן מזהה קובץ"
            />
          </div>
          
          <Button 
            onClick={diagnoseFile} 
            disabled={loading || !fileId.trim()}
            className="w-full"
          >
            {loading ? 'בודק...' : 'בדוק קובץ'}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>תוצאות אבחון</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <strong>שם קובץ:</strong> {result.fileName}
              </div>
              <div>
                <strong>מזהה:</strong> {result.fileId}
              </div>
              <div>
                <strong>עמודים במקור:</strong> {result.originalPages}
              </div>
              <div>
                <strong>עמודים שמורים:</strong> {result.storedPages}
              </div>
            </div>

            {result.missingPages.length > 0 && (
              <div className="p-4 bg-red-50 rounded">
                <strong className="text-red-700">עמודים חסרים ({result.missingPages.length}):</strong>
                <div className="text-sm mt-1">
                  {result.missingPages.slice(0, 20).join(', ')}
                  {result.missingPages.length > 20 && '...'}
                </div>
              </div>
            )}

            {result.duplicatePages.length > 0 && (
              <div className="p-4 bg-yellow-50 rounded">
                <strong className="text-yellow-700">עמודים כפולים:</strong>
                <div className="text-sm mt-1">{result.duplicatePages.join(', ')}</div>
              </div>
            )}

            {result.invalidUrls.length > 0 && (
              <div className="p-4 bg-orange-50 rounded">
                <strong className="text-orange-700">כתובות לא תקינות:</strong>
                <div className="text-sm mt-1">{result.invalidUrls.join(', ')}</div>
              </div>
            )}

            {result.missingPages.length > 0 && (
              <div className="space-y-2">
                {fixing && (
                  <div>
                    <div className="text-sm text-muted-foreground">{status}</div>
                    <Progress value={progress} className="w-full" />
                  </div>
                )}
                <Button 
                  onClick={fixMissingPages}
                  disabled={fixing}
                  variant="destructive"
                  className="w-full"
                >
                  {fixing ? 'מתקן...' : `תקן ${result.missingPages.length} עמודים חסרים`}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PDFDiagnostics;
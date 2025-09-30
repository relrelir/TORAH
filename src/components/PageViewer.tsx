import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { getFirestore, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import ChapterNavigation from './ChapterNavigation';
import PDFViewer from './PDFViewer';
import PageBasedPDFViewer from './PageBasedPDFViewer';
import useKeyboardNavigation from '@/hooks/useKeyboardNavigation';

interface Page {
  id: string;
  page_number: number;
  content: string;
  image_url?: string;
  chapter_name?: string;
}

interface Chapter {
  name: string;
  page: number;
}

interface PageViewerProps {
  fileId: string;
  fileName: string;
  fileUrl: string;
  chapters?: Chapter[];
}

const PageViewer: React.FC<PageViewerProps> = ({ fileId, fileName, fileUrl, chapters = [] }) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasProcessedPages, setHasProcessedPages] = useState(false);

  useEffect(() => {
    loadPages();
  }, [fileId]);

  const loadPages = async () => {
    try {
      const db = getFirestore(app);
      const pagesCollection = collection(db, 'pages');
      const q = query(pagesCollection, where('file_id', '==', fileId), orderBy('page_number'));
      const querySnapshot = await getDocs(q);
      const pagesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Page[];

      if (pagesData.length > 0) {
        setPages(pagesData);
        setHasProcessedPages(true);
      }
    } catch (error) {
      console.error('Error loading pages:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChapterClick = (pageNum: number) => {
    const pageIndex = pages.findIndex(p => p.page_number === pageNum);
    if (pageIndex >= 0) {
      setCurrentPageIndex(pageIndex);
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPageIndex < pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.click();
  };

  // Check if file is PDF
  const isPDF = fileName.toLowerCase().endsWith('.pdf');

  // Add keyboard navigation for non-PDF files
  useKeyboardNavigation({
    onPrevPage: handlePrevPage,
    onNextPage: handleNextPage,
    canGoPrev: currentPageIndex > 0,
    canGoNext: currentPageIndex < pages.length - 1,
    isEnabled: !isPDF && !loading // Only enable for non-PDF files
  });

  if (isPDF) {
    // If we have processed pages, use the page-based viewer
    if (hasProcessedPages && !loading) {
      return (
        <PageBasedPDFViewer 
          fileId={fileId}
          fileName={fileName}
          chapters={chapters}
          originalUrl={fileUrl}
        />
      );
    }
    
    // Show loading while checking for pages
    if (loading) {
      return <div className="flex justify-center items-center h-64">בודק עמודים...</div>;
    }
    
    // Otherwise, use the regular PDF viewer
    return (
      <PDFViewer 
        fileUrl={fileUrl}
        fileName={fileName}
        chapters={chapters.map(ch => ({ name: ch.name, page: ch.page.toString() }))}
      />
    );
  }

  if (loading) {
    return <div className="flex justify-center items-center h-64">טוען...</div>;
  }

  const currentPage = pages[currentPageIndex];
  const currentPageNumber = currentPage?.page_number || 1;

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      {chapters && chapters.length > 0 && (
        <div className="w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
          <ChapterNavigation 
            chapters={chapters}
            onChapterClick={handleChapterClick}
            currentPage={currentPageNumber}
          />
        </div>
      )}
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-gray-100 p-2 border-b flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="outline" onClick={handlePrevPage} disabled={currentPageIndex === 0}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <span className="text-sm px-2">
              עמוד {currentPageNumber} מתוך {pages.length}
            </span>
            <Button size="sm" variant="outline" onClick={handleNextPage} disabled={currentPageIndex === pages.length - 1}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
          <Button size="sm" variant="outline" onClick={handleDownload}>
            <Download className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Page Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          {currentPage ? (
            <div className="max-w-4xl mx-auto">
              {currentPage.chapter_name && (
                <h2 className="text-2xl font-bold mb-4 text-right">{currentPage.chapter_name}</h2>
              )}
              <div className="bg-white p-6 rounded-lg shadow-sm border text-right leading-relaxed">
                {currentPage.content || 'תוכן העמוד יטען כאן'}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500">אין עמודים זמינים</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageViewer;
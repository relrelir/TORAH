import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Download, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Menu } from 'lucide-react';
import ChapterNavigation from './ChapterNavigation';
import useKeyboardNavigation from '@/hooks/useKeyboardNavigation';
import { getFirestore, doc, setDoc, increment } from 'firebase/firestore';
import { app } from '@/lib/firebase';

interface Chapter {
  name: string;
  page: string;
}

interface PDFViewerProps {
  fileUrl: string;
  fileName: string;
  chapters?: Chapter[];
  fileId?: string;
}

const db = getFirestore(app);

const PDFViewer: React.FC<PDFViewerProps> = ({ fileUrl, fileName, chapters, fileId }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [viewTracked, setViewTracked] = useState(false);
  const [showChapters, setShowChapters] = useState(false);

  // Track view when component mounts
  useEffect(() => {
    const trackView = async () => {
      if (fileId && !viewTracked) {
        try {
          const viewCountRef = doc(db, 'view_counts', fileId);
          await setDoc(viewCountRef, {
            count: increment(1),
            last_viewed: new Date().toISOString(),
            name: fileName
          }, { merge: true });
          setViewTracked(true);
        } catch (error) {
          console.error('Failed to track view:', error);
        }
      }
    };

    trackView();
  }, [fileId, viewTracked, fileName]);

  const handleChapterClick = (pageStr: string | number) => {
    const pageNum = typeof pageStr === 'string' ? parseInt(pageStr) : pageStr;
    if (!isNaN(pageNum) && pageNum > 0) {
      setCurrentPage(pageNum);
    }
    setShowChapters(false);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    setCurrentPage(currentPage + 1);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = fileName;
    link.click();
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  useKeyboardNavigation({
    onPrevPage: handlePrevPage,
    onNextPage: handleNextPage,
    canGoPrev: currentPage > 1,
    canGoNext: true,
    isEnabled: true
  });

  const pdfUrl = `${fileUrl}#page=${currentPage}&zoom=${zoom}`;

  return (
    <div className="flex h-screen relative">
      {/* Mobile Chapter Navigation Overlay */}
      {showChapters && chapters && chapters.length > 0 && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setShowChapters(false)} />
          <div className="fixed top-0 right-0 h-full w-72 bg-background border-l border-border z-50 md:hidden">
            <div className="p-3 border-b">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">פרקים</h3>
                <Button variant="ghost" size="sm" onClick={() => setShowChapters(false)}>
                  ×
                </Button>
              </div>
            </div>
            <div className="p-3 overflow-y-auto max-h-[calc(100vh-80px)]">
              <ChapterNavigation 
                chapters={chapters.map(ch => ({ name: ch.name, page: parseInt(ch.page) }))}
                onChapterClick={handleChapterClick}
                currentPage={currentPage}
              />
            </div>
          </div>
        </>
      )}

      {/* Desktop Chapter Navigation */}
      {chapters && chapters.length > 0 && (
        <div className="hidden md:block w-64 bg-background border-r border-border p-4 overflow-y-auto">
          <ChapterNavigation 
            chapters={chapters.map(ch => ({ name: ch.name, page: parseInt(ch.page) }))}
            onChapterClick={handleChapterClick}
            currentPage={currentPage}
          />
        </div>
      )}
      
      <div className="flex-1 flex flex-col">
        <div className="bg-muted p-2 border-b flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 sm:gap-2">
            {chapters && chapters.length > 0 && (
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => setShowChapters(true)}
                className="md:hidden p-2"
                aria-label="פתח פרקים"
              >
                <Menu className="h-3 w-3" />
              </Button>
            )}
            <Button size="sm" variant="outline" onClick={handlePrevPage} disabled={currentPage === 1} className="p-2">
              <ChevronRight className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <span className="text-xs sm:text-sm px-1 sm:px-2 whitespace-nowrap">עמוד {currentPage}</span>
            <Button size="sm" variant="outline" onClick={handleNextPage} className="p-2">
              <ChevronLeft className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2">
            <Button size="sm" variant="outline" onClick={handleZoomOut} className="p-2">
              <ZoomOut className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <span className="text-xs sm:text-sm px-1 sm:px-2 whitespace-nowrap hidden sm:inline">{zoom}%</span>
            <Button size="sm" variant="outline" onClick={handleZoomIn} className="p-2">
              <ZoomIn className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={handleDownload} className="p-2">
              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 bg-muted/50">
          <iframe
            src={pdfUrl}
            className="w-full h-full border-0"
            title={fileName}
            style={{ minHeight: '400px' }}
          />
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
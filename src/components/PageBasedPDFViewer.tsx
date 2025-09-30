import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight, Download, Maximize } from 'lucide-react';
import { getFirestore, collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { app } from '@/lib/firebase';
import ChapterNavigation from './ChapterNavigation';
import FullscreenViewer from './FullscreenViewer';
import useKeyboardNavigation from '@/hooks/useKeyboardNavigation';

interface Chapter {
  name: string;
  page: number;
}

interface Page {
  id: string;
  file_id: string;
  page_number: number;
  chapter_name?: string;
  url?: string;
  created_at: string;
}

interface PageBasedPDFViewerProps {
  fileId: string;
  fileName: string;
  chapters?: Chapter[];
  originalUrl: string;
}

const PageBasedPDFViewer: React.FC<PageBasedPDFViewerProps> = ({ 
  fileId, 
  fileName, 
  chapters, 
  originalUrl 
}) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [currentPageNumber, setCurrentPageNumber] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewTracked, setViewTracked] = useState(false);

  useEffect(() => {
    fetchPages();
  }, [fileId]);

  // Track view when component mounts
  useEffect(() => {
    const trackView = async () => {
      if (fileId && !viewTracked) {
        try {
          const functions = getFunctions(app);
          const incrementViewCount = httpsCallable(functions, 'incrementViewCount');
          await incrementViewCount({ file_id: fileId });
          setViewTracked(true);
        } catch (error) {
          console.error('Failed to track view:', error);
        }
      }
    };

    trackView();
  }, [fileId, viewTracked]);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const db = getFirestore(app);
      const pagesCollection = collection(db, 'pages');
      const q = query(pagesCollection, where('file_id', '==', fileId), orderBy('page_number'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Page[];

      setPages(data || []);
      
      if (data && data.length > 0) {
        const maxPage = Math.max(...data.map(p => p.page_number));
        setTotalPages(maxPage);
        // Start with first page
        setCurrentPageNumber(1);
        setPageInput('1');
      } else {
        // If no pages in database, default to 1 page
        setTotalPages(1);
        setCurrentPageNumber(1);
        setPageInput('1');
      }
    } catch (error) {
      console.error('Error fetching pages:', error);
      setTotalPages(1);
      setCurrentPageNumber(1);
      setPageInput('1');
    } finally {
      setLoading(false);
    }
  };

  const handleChapterClick = (pageNum: number) => {
    setCurrentPageNumber(pageNum);
    setPageInput(pageNum.toString());
  };

  const handlePrevPage = () => {
    if (currentPageNumber > 1) {
      const newPage = currentPageNumber - 1;
      setCurrentPageNumber(newPage);
      setPageInput(newPage.toString());
    }
  };

  const handleNextPage = () => {
    if (currentPageNumber < totalPages) {
      const newPage = currentPageNumber + 1;
      setCurrentPageNumber(newPage);
      setPageInput(newPage.toString());
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(pageInput);
    if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPageNumber(pageNum);
    } else {
      setPageInput(currentPageNumber.toString());
    }
  };

  useKeyboardNavigation({
    onPrevPage: handlePrevPage,
    onNextPage: handleNextPage,
    canGoPrev: currentPageNumber > 1,
    canGoNext: currentPageNumber < totalPages,
    isEnabled: !isFullscreen
  });

  // Get current page URL - either from pages table or construct from original URL
  const getCurrentPageUrl = () => {
    const pageFromDb = pages.find(p => p.page_number === currentPageNumber);
    if (pageFromDb?.url) {
      return pageFromDb.url;
    }
    // Fallback to original URL with page parameter
    return `${originalUrl}#page=${currentPageNumber}`;
  };

  // Extract chapters from pages data
  const extractedChapters = pages
    .filter(page => page.chapter_name && page.chapter_name.trim() !== '')
    .map(page => ({
      name: page.chapter_name!,
      page: page.page_number
    }))
    .filter((chapter, index, array) => 
      array.findIndex(c => c.page === chapter.page) === index
    )
    .sort((a, b) => a.page - b.page);

  const selectedPage = pages.find(p => p.page_number === currentPageNumber);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">טוען עמודים...</div>
      </div>
    );
  }

  if (isFullscreen) {
    return (
      <FullscreenViewer
        selectedPage={selectedPage || null}
        pages={pages}
        chapters={chapters || extractedChapters}
        totalPages={totalPages}
        pageInput={pageInput}
        fileName={fileName}
        originalUrl={originalUrl}
        onClose={() => setIsFullscreen(false)}
        onChapterClick={handleChapterClick}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
        onPageInputChange={(e) => setPageInput(e.target.value)}
        onPageInputSubmit={handlePageInputSubmit}
        onDownload={() => {
          const link = document.createElement('a');
          link.href = originalUrl;
          link.download = fileName;
          link.click();
        }}
      />
    );
  }

  const currentPageUrl = getCurrentPageUrl();

  return (
    <div className="flex h-screen">
      {/* תמיד תפריט צד */}
      <div className="w-64 bg-background border-r border-border p-4 overflow-y-auto">
        <ChapterNavigation
          chapters={chapters || extractedChapters}
          onChapterClick={handleChapterClick}
          currentPage={selectedPage?.page_number || 1}
        />
      </div>
      
      {/* אזור ה־iframe והניווט */}
      <div className="flex-1 flex flex-col">
        <div className="p-2 border-b flex items-center justify-between">
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handlePrevPage} 
              disabled={currentPageNumber === 1}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <form onSubmit={handlePageInputSubmit} className="flex items-center space-x-2">
              <Input
                type="number"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="w-16 h-8 text-center"
                min="1"
                max={totalPages}
              />
            </form>
            <span className="text-sm">מתוך {totalPages}</span>
            
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleNextPage}
              disabled={currentPageNumber === totalPages}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button 
              size="sm" 
              variant="outline" 
              onClick={() => {
                const link = document.createElement('a');
                link.href = originalUrl;
                link.download = fileName;
                link.click();
              }}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" onClick={() => setIsFullscreen(true)}>
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex-1 bg-muted/50 p-4">
          {selectedPage?.url ? (
            <iframe
              src={selectedPage.url}
              width="100%"
              height="100%"
              style={{ border: 'none' }}
              title={`עמוד ${selectedPage.page_number}`}
              className="w-full h-full rounded-lg shadow-lg bg-background"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <p>אנא בחר עמוד להצגה</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PageBasedPDFViewer;
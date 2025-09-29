import React, { useState } from 'react';
import { PDFPageViewer } from './PDFPageViewer';
import { PDFChapterNavigation } from './PDFChapterNavigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Maximize, Minimize } from 'lucide-react';
import { usePagesData } from '@/hooks/usePagesData';
import { supabase } from '@/lib/supabase';

interface PDFViewerWithChaptersProps {
  fileId: string;
  fileUrl?: string;
  onClose?: () => void;
}

export const PDFViewerWithChapters: React.FC<PDFViewerWithChaptersProps> = ({ 
  fileId,
  fileUrl,
  onClose 
}) => {
  const { pages, loading, error } = usePagesData(fileId);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pageInput, setPageInput] = useState('');
  const [chapters, setChapters] = useState<Array<{name: string; page: number}>>([]);

  // Fetch chapters directly from files table
  React.useEffect(() => {
    const fetchChapters = async () => {
      try {
        const { data, error } = await supabase
          .from('files')
          .select('chapters')
          .eq('id', fileId)
          .single();

        if (error) {
          console.error('Error fetching chapters:', error);
          return;
        }

        if (data?.chapters) {
          let parsedChapters = [];
          try {
            parsedChapters = typeof data.chapters === 'string' 
              ? JSON.parse(data.chapters)
              : data.chapters;
          } catch (e) {
            console.error('Error parsing chapters:', e);
            parsedChapters = [];
          }
          
          console.log('Fetched chapters from database:', parsedChapters);
          setChapters(parsedChapters || []);
        }
      } catch (err) {
        console.error('Error in fetchChapters:', err);
      }
    };

    if (fileId) {
      fetchChapters();
    }
  }, [fileId]);

  const selectedPage = pages.find(p => p.page_number === currentPage);
  const totalPages = pages.length || 1;

  const goToPage = (pageNumber: number) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const handleChapterClick = (pageNumber: number) => {
    goToPage(pageNumber);
  };

  const handlePageInputSubmit = () => {
    const pageNum = parseInt(pageInput);
    if (!isNaN(pageNum)) {
      goToPage(pageNum);
      setPageInput('');
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-lg">טוען עמודים...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-red-500">שגיאה: {error}</div>
      </div>
    );
  }

  // Debug info
  console.log('Current chapters state:', chapters);
  console.log('Pages data:', pages);

  // Fullscreen mode
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex">
        <div className="w-80 bg-background border-r border-border p-4 overflow-y-auto">
          <PDFChapterNavigation
            chapters={chapters}
            onChapterClick={handleChapterClick}
            currentPage={selectedPage?.page_number || 1}
          />
        </div>
        
        <div className="flex-1 flex flex-col">
          <div className="p-2 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
              >
                עמוד קודם
              </Button>
              
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handlePageInputSubmit()}
                  placeholder={currentPage.toString()}
                  className="w-16 text-center"
                  min="1"
                  max={totalPages}
                />
                <span className="text-sm">מתוך {totalPages}</span>
              </div>
              
              <Button
                variant="outline"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
              >
                עמוד הבא
              </Button>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={toggleFullscreen}>
                <Minimize className="h-4 w-4 ml-1" />
                צא ממסך מלא
              </Button>
              {onClose && (
                <Button variant="outline" onClick={onClose}>
                  סגור
                </Button>
              )}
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
  }

  // Regular mode
  return (
    <div className="flex h-screen">
      <div className="w-80 bg-background border-r border-border p-4 overflow-y-auto">
        <PDFChapterNavigation
          chapters={chapters}
          onChapterClick={handleChapterClick}
          currentPage={selectedPage?.page_number || 1}
        />
      </div>
      
      <div className="flex-1 flex flex-col">
        <div className="p-2 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              עמוד קודם
            </Button>
            
            <div className="flex items-center gap-1">
              <Input
                type="number"
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handlePageInputSubmit()}
                placeholder={currentPage.toString()}
                className="w-16 text-center"
                min="1"
                max={totalPages}
              />
              <span className="text-sm">מתוך {totalPages}</span>
            </div>
            
            <Button
              variant="outline"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              עמוד הבא
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={toggleFullscreen}>
              <Maximize className="h-4 w-4 ml-1" />
              מסך מלא
            </Button>
            {onClose && (
              <Button variant="outline" onClick={onClose}>
                סגור
              </Button>
            )}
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
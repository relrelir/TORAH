import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import ChapterNavigation from './ChapterNavigation';
import useKeyboardNavigation from '@/hooks/useKeyboardNavigation';

interface Chapter {
  name: string;
  page: number;
}

interface Page {
  id: number;
  page_number: number;
  chapter_name?: string;
  url?: string;
}

interface FullscreenViewerProps {
  selectedPage: Page | null;
  pages: Page[];
  chapters?: Chapter[];
  totalPages: number;
  pageInput: string;
  fileName: string;
  originalUrl: string;
  onClose: () => void;
  onChapterClick: (pageNum: number) => void;
  onPrevPage: () => void;
  onNextPage: () => void;
  onPageInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPageInputSubmit: (e: React.FormEvent) => void;
  onDownload: () => void;
}

const FullscreenViewer: React.FC<FullscreenViewerProps> = ({
  selectedPage,
  pages,
  chapters,
  totalPages,
  pageInput,
  fileName,
  originalUrl,
  onClose,
  onChapterClick,
  onPrevPage,
  onNextPage,
  onPageInputChange,
  onPageInputSubmit,
  onDownload
}) => {
  useKeyboardNavigation({
    onPrevPage,
    onNextPage,
    canGoPrev: selectedPage ? selectedPage.page_number > 1 : false,
    canGoNext: selectedPage ? selectedPage.page_number < totalPages : false,
    isEnabled: true
  });

  return (
    <div className="fixed inset-0 bg-background z-50 flex">
      {chapters && chapters.length > 0 && (
        <div className="w-64 bg-card border-r border-border text-card-foreground p-4 overflow-y-auto">
          <div className="mb-4">
            <h3 className="text-lg font-semibold mb-2 text-foreground">תוכן עניינים</h3>
          </div>
          <ChapterNavigation 
            chapters={chapters}
            onChapterClick={onChapterClick}
            currentPage={selectedPage?.page_number || 1}
          />
        </div>
      )}
      
      <div className="flex-1 flex flex-col">
        <div className="bg-card border-b border-border text-card-foreground p-3 flex items-center justify-between">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <Button 
              size="sm" 
              variant="ghost" 
              onClick={onPrevPage} 
              disabled={!selectedPage || selectedPage.page_number === 1}
              className="hover:bg-accent hover:text-accent-foreground"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
            
            <form onSubmit={onPageInputSubmit} className="flex items-center space-x-2">
              <Input
                type="number"
                value={pageInput}
                onChange={onPageInputChange}
                className="w-16 h-8 text-center bg-background text-foreground border-border"
                min="1"
                max={totalPages}
              />
              <span className="text-sm text-muted-foreground">מתוך {totalPages}</span>
            </form>
            
            <Button 
              size="sm" 
              variant="ghost"
              onClick={onNextPage}
              disabled={!selectedPage || selectedPage.page_number === totalPages}
              className="hover:bg-accent hover:text-accent-foreground"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
          
          <Button 
            size="sm" 
            variant="ghost" 
            onClick={onClose}
            className="hover:bg-accent hover:text-accent-foreground"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex-1 bg-muted/30 p-4">
          {selectedPage?.url ? (
            <iframe
              src={selectedPage.url}
              width="100%"
              height="100%"
              style={{ border: "none" }}
              title={`עמוד ${selectedPage.page_number}`}
              className="w-full h-full rounded-lg border border-border bg-background"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-lg text-foreground">אנא בחר עמוד להצגה</p>
                <p className="text-sm text-muted-foreground mt-2">
                  {pages.length === 0 ? 'לא נמצאו עמודים עבור קובץ זה' : 'בחר עמוד מרשימת הפרקים'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FullscreenViewer;
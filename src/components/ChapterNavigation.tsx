import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Chapter {
  name: string;
  page: number | string;
}

interface ChapterNavigationProps {
  chapters: Chapter[];
  onChapterClick: (page: number) => void;
  currentPage?: number | string;
}

const ChapterNavigation: React.FC<ChapterNavigationProps> = ({ 
  chapters, 
  onChapterClick, 
  currentPage 
}) => {
  if (!chapters || chapters.length === 0) {
    return (
      <div className="h-full">
        <h3 className="font-semibold mb-3 text-right text-sm sm:text-base">ראשי פרקים</h3>
        <div className="text-center text-gray-500 text-xs sm:text-sm">
          אין ראשי פרקים זמינים
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <h3 className="font-semibold mb-3 text-right text-sm sm:text-base">ראשי פרקים</h3>
      <ScrollArea className="h-full">
        <div className="space-y-1">
          {chapters.map((chapter, index) => {
            const pageNum = typeof chapter.page === 'string' ? parseInt(chapter.page) : chapter.page;
            const currentPageNum = typeof currentPage === 'string' ? parseInt(currentPage) : currentPage;
            const isActive = currentPageNum === pageNum;
            
            return (
              <Button
                key={index}
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-end text-right h-auto p-2 sm:p-3 whitespace-normal text-xs sm:text-sm ${
                  isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-accent'
                }`}
                onClick={() => onChapterClick(pageNum)}
              >
                <div className="text-right">
                  <div className="font-medium leading-tight line-clamp-2">
                    {chapter.name}
                  </div>
                  <div className={`text-xs mt-1 ${
                    isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
                  }`}>
                    עמוד {chapter.page}
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};

export default ChapterNavigation;
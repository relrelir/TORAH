import React from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { BookOpen } from 'lucide-react';

interface Chapter {
  name: string;
  page: number;
}

interface PDFChapterNavigationProps {
  chapters: Chapter[];
  onChapterClick: (pageNumber: number) => void;
  currentPage: number;
}

export const PDFChapterNavigation: React.FC<PDFChapterNavigationProps> = ({
  chapters,
  onChapterClick,
  currentPage
}) => {
  if (chapters.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <div>אין פרקים זמינים</div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="p-4 border-b">
        <h3 className="font-semibold flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          תוכן עניינים
        </h3>
      </div>
      
      <ScrollArea className="h-full">
        <div className="p-2">
          {chapters.map((chapter, index) => (
            <Button
              key={index}
              variant={currentPage === chapter.page ? "default" : "ghost"}
              className="w-full justify-start mb-1 text-right h-auto py-3 px-3"
              onClick={() => onChapterClick(chapter.page)}
            >
              <div className="flex-1 text-right min-w-0">
                <div className="font-medium text-sm leading-relaxed break-words whitespace-normal">
                  {chapter.name}
                </div>
                <div className="text-xs opacity-70 mt-1">
                  עמוד {chapter.page}
                </div>
              </div>
            </Button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';
import { usePagesData } from '@/hooks/usePagesData';

interface PDFPageViewerProps {
  fileId: string;
  fileUrl?: string;
  onClose?: () => void;
  isFullscreen?: boolean;
}

export const PDFPageViewer: React.FC<PDFPageViewerProps> = ({ 
  fileId,
  fileUrl,
  onClose, 
  isFullscreen = false 
}) => {
  const { pages, loading, error } = usePagesData(fileId);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('');

  const getCurrentPageUrl = () => {
    if (pages.length > 0) {
      const pageData = pages.find(p => p.page_number === currentPage);
      return pageData?.url || `${fileUrl}#page=${currentPage}`;
    }
    return `${fileUrl}#page=${currentPage}`;
  };

  const goToPage = (pageNumber: number) => {
    const maxPages = pages.length > 0 ? pages.length : 100; // fallback
    if (pageNumber >= 1 && pageNumber <= maxPages) {
      setCurrentPage(pageNumber);
      setPageInput('');
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pageNum = parseInt(pageInput);
    if (!isNaN(pageNum)) {
      goToPage(pageNum);
    }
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

  const totalPages = pages.length || 1;
  const currentPageUrl = getCurrentPageUrl();

  return (
    <div className={`flex flex-col ${isFullscreen ? 'h-screen' : 'h-full'}`}>
      {/* Header with controls */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          
          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-2">
            <Input
              type="number"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              placeholder={currentPage.toString()}
              className="w-16 text-center"
              min={1}
              max={totalPages}
            />
            <span>/ {totalPages}</span>
          </form>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center gap-2">
          {currentPageUrl && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(currentPageUrl, '_blank')}
            >
              <Download className="h-4 w-4 mr-2" />
              הורד
            </Button>
          )}
          
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* PDF Display */}
      <div className="flex-1 bg-gray-100">
        {currentPageUrl ? (
          <iframe
            src={currentPageUrl}
            className="w-full h-full border-0"
            title={`עמוד ${currentPage}`}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-500">עמוד לא זמין</div>
          </div>
        )}
      </div>
    </div>
  );
};
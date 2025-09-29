import React from 'react';
import { PDFViewerWithChapters } from './PDFViewerWithChapters';

interface Chapter {
  name: string;
  page: number;
}

interface BookViewerProps {
  fileId: string;
  fileName: string;
  fileUrl: string;
  chapters?: Chapter[];
  usePageBased?: boolean;
  onClose?: () => void;
}

const BookViewer: React.FC<BookViewerProps> = ({ 
  fileId, 
  fileName, 
  fileUrl, 
  chapters, 
  usePageBased = true,
  onClose
}) => {
  // Use the new PDFViewerWithChapters component with fileUrl
  return (
    <PDFViewerWithChapters
      fileId={fileId}
      fileUrl={fileUrl}
      onClose={onClose}
    />
  );
};

export default BookViewer;
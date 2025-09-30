import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Copy, CheckCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getFirestore, collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { app } from '@/lib/firebase';

interface CopyFirstPageButtonProps {
  fileId: string;
  className?: string;
}

const CopyFirstPageButton: React.FC<CopyFirstPageButtonProps> = ({ fileId, className }) => {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const db = getFirestore(app);

  const handleClick = async () => {
    if (!fileId) return;

    setLoading(true);
    try {
      // Get first page for this file
      const pagesCollection = collection(db, 'pages');
      const q = query(pagesCollection, where('file_id', '==', fileId), orderBy('page_number', 'asc'), limit(1));
      const querySnapshot = await getDocs(q);
      const pages = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (!pages || pages.length === 0) {
        toast({
          title: 'אין דפים',
          description: 'לא נמצאו דפים עבור קובץ זה',
          variant: 'destructive',
        });
        return;
      }

      const firstPageId = pages[0].id;
      const url = `${window.location.origin}/page/${firstPageId}`;

      // Copy to clipboard
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
        } else {
          // Fallback for older browsers
          const textArea = document.createElement('textarea');
          textArea.value = url;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        }

        setCopied(true);
        toast({
          title: 'הקישור נעתק',
          description: 'קישור לעמוד הראשון נעתק ללוח ההדפסה',
        });

        // Reset copied state after 2 seconds
        setTimeout(() => setCopied(false), 2000);
      } catch (clipboardError) {
        console.error('Clipboard error:', clipboardError);
        toast({
          title: 'שגיאה בהעתקה',
          description: 'לא ניתן להעתיק את הקישור ללוח ההדפסה',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error fetching first page:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בשליפת העמוד הראשון',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleClick}
      variant="outline"
      size="sm"
      disabled={loading}
      className={className}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : copied ? (
        <CheckCircle className="h-4 w-4 text-green-600" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
      <span className="mr-2">
        {copied ? 'נעתק!' : 'העתק קישור לעמוד ראשון'}
      </span>
    </Button>
  );
};

export default CopyFirstPageButton;
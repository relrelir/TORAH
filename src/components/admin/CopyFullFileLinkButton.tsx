import React from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Copy } from 'lucide-react';

interface CopyFullFileLinkButtonProps {
  fileUrl: string; // הקישור הישיר ל־PDF השלם ב־Supabase Storage
}

const CopyFullFileLinkButton: React.FC<CopyFullFileLinkButtonProps> = ({ fileUrl }) => {
  const { toast } = useToast();

  const handleCopyFullFileLink = async () => {
    try {
      const url = fileUrl;
      await navigator.clipboard.writeText(url);
      
      toast({
        title: 'הצלחה',
        description: 'הקישור לקובץ המלא הועתק בהצלחה!',
        variant: 'default'
      });
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בהעתקת הקישור',
        variant: 'destructive'
      });
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      className="bg-slate-100 dark:bg-slate-600 border-slate-300 dark:border-slate-500 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-500"
      onClick={handleCopyFullFileLink}
    >
      <Copy className="h-4 w-4 ml-2" />
      העתק קישור לקובץ המלא
    </Button>
  );
};

export default CopyFullFileLinkButton;
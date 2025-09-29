import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { VisuallyHidden } from '@/components/ui/visually-hidden';

interface Tab {
  id: string;
  name: string;
  path: string;
  category_slug: string;
  order_index: number;
  is_active: boolean;
  is_file_tab: boolean;
}

interface EditTabDialogProps {
  tab: Tab | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTabUpdated: () => void;
}

const EditTabDialog: React.FC<EditTabDialogProps> = ({ 
  open, 
  onOpenChange
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>ערוך לשונית</DialogTitle>
          <VisuallyHidden>
            <DialogDescription>
              דיאלוג לעריכת לשונית קיימת במערכת
            </DialogDescription>
          </VisuallyHidden>
        </DialogHeader>
        <div className="text-center py-8 text-muted-foreground">
          עריכת טאבים אינה זמינה כרגע
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="h-4 w-4 ml-2" />
            סגור
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditTabDialog;
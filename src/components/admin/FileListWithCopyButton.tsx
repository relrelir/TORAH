import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Edit, Eye, Trash2 } from 'lucide-react';
import CopyFirstPageButton from './CopyFirstPageButton';
import { useToast } from '@/hooks/use-toast';
import { getFirestore, doc, deleteDoc } from 'firebase/firestore';
import { app } from '@/lib/firebase';

interface FileRecord {
  id: string;
  title: string;
  filename: string;
  created_at: string;
  file_size?: number;
}

interface FileListWithCopyButtonProps {
  files: FileRecord[];
  onEdit?: (file: FileRecord) => void;
  onView?: (file: FileRecord) => void;
  onDelete?: (file: FileRecord) => void;
  onRefresh?: () => void;
}

const FileListWithCopyButton: React.FC<FileListWithCopyButtonProps> = ({
  files,
  onEdit,
  onView,
  onDelete,
  onRefresh
}) => {
  const { toast } = useToast();
  const db = getFirestore(app);

  const handleDelete = async (file: FileRecord) => {
    if (!confirm(`האם אתה בטוח שברצונך למחוק את הקובץ "${file.title}"?`)) {
      return;
    }

    try {
      const fileDoc = doc(db, 'files', file.id);
      await deleteDoc(fileDoc);

      toast({
        title: 'הקובץ נמחק',
        description: `הקובץ "${file.title}" נמחק בהצלחה`,
      });

      if (onRefresh) onRefresh();
    } catch (error) {
      console.error('Error deleting file:', error);
      toast({
        title: 'שגיאה במחיקה',
        description: 'לא ניתן למחוק את הקובץ',
        variant: 'destructive',
      });
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'לא ידוע';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>רשימת קבצים</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">כותרת</TableHead>
              <TableHead className="text-right">שם קובץ</TableHead>
              <TableHead className="text-right">גודל</TableHead>
              <TableHead className="text-right">תאריך יצירה</TableHead>
              <TableHead className="text-right">פעולות</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <TableRow key={file.id}>
                <TableCell className="font-medium">{file.title}</TableCell>
                <TableCell>{file.filename}</TableCell>
                <TableCell>{formatFileSize(file.file_size)}</TableCell>
                <TableCell>{formatDate(file.created_at)}</TableCell>
                <TableCell>
                  <div className="flex gap-2 flex-wrap">
                    <CopyFirstPageButton fileId={file.id} />
                    {onView && (
                      <Button
                        onClick={() => onView(file)}
                        variant="outline"
                        size="sm"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    {onEdit && (
                      <Button
                        onClick={() => onEdit(file)}
                        variant="outline"
                        size="sm"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      onClick={() => handleDelete(file)}
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {files.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            אין קבצים להצגה
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FileListWithCopyButton;
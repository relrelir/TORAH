import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { getFirestore, collection, getDocs, query, orderBy } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import FileListWithCopyButton from './FileListWithCopyButton';

interface FileRecord {
  id: string;
  title: string;
  filename: string;
  created_at: string;
  file_size?: number;
}

const FilesListExample: React.FC = () => {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const db = getFirestore(app);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const filesCollection = collection(db, 'files');
      const q = query(filesCollection, orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as FileRecord[];
      setFiles(data || []);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast({
        title: 'שגיאה',
        description: 'לא ניתן לטעון את רשימת הקבצים',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (file: FileRecord) => {
    // Implement edit functionality
    console.log('Edit file:', file);
    toast({
      title: 'עריכה',
      description: `עריכת קובץ: ${file.title}`,
    });
  };

  const handleView = (file: FileRecord) => {
    // Implement view functionality
    console.log('View file:', file);
    toast({
      title: 'צפייה',
      description: `צפייה בקובץ: ${file.title}`,
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="mr-2">טוען קבצים...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>ניהול קבצים</CardTitle>
            <div className="flex gap-2">
              <Button onClick={fetchFiles} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                רענן
              </Button>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                הוסף קובץ
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <FileListWithCopyButton
        files={files}
        onEdit={handleEdit}
        onView={handleView}
        onRefresh={fetchFiles}
      />
    </div>
  );
};

export default FilesListExample;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Trash2, Eye, Edit } from 'lucide-react';
import { getFirestore, collection, getDocs, query, orderBy, doc, deleteDoc } from 'firebase/firestore';
import { getStorage, ref, deleteObject } from 'firebase/storage';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import CopyFullFileLinkButton from './CopyFullFileLinkButton';
import EditFileForm from './EditFileForm';

interface FileItem {
  id: string;
  name: string;
  description?: string;
  category: string;
  url?: string;
  file_path: string;
  chapters?: Array<{ name: string; page: number }>;
  created_at: string;
  is_active: boolean;
  sort_order?: number;
  cover_image_url?: string;
}

interface FileListProps {
  onEditChapters?: (file: FileItem) => void;
  onEditFile?: (file: FileItem) => void;
}

const FileList: React.FC<FileListProps> = ({ onEditChapters, onEditFile }) => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingFile, setEditingFile] = useState<FileItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const { toast } = useToast();
  const db = getFirestore(app);
  const storage = getStorage(app);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      const filesCollection = collection(db, 'files');
      const q = query(filesCollection, orderBy('created_at', 'desc'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as FileItem[];
      
      const processedFiles = (data || []).map(file => ({
        ...file,
        chapters: file.chapters ? (
          typeof file.chapters === 'string' 
            ? JSON.parse(file.chapters) 
            : file.chapters
        ) : []
      }));
      
      setFiles(processedFiles);
    } catch (error) {
      console.error('Error fetching files:', error);
      toast({ 
        title: 'שגיאה', 
        description: 'שגיאה בטעינת הקבצים', 
        variant: 'destructive' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditFile = (file: FileItem) => {
    setEditingFile(file);
    setIsEditDialogOpen(true);
    if (onEditFile) onEditFile(file);
  };

  const handleCloseEditDialog = () => {
    setIsEditDialogOpen(false);
    setEditingFile(null);
  };

  const deleteFile = async (id: string, filePath: string) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק את הקובץ?')) return;
    
    try {
      // Delete file from storage
      if (filePath) {
        const fileRef = ref(storage, filePath);
        await deleteObject(fileRef);
      }
      
      // Delete file record from database
      const fileDoc = doc(db, 'files', id);
      await deleteDoc(fileDoc);
      
      setFiles(files.filter(file => file.id !== id));
      toast({ 
        title: 'הצלחה', 
        description: 'הקובץ נמחק בהצלחה' 
      });
    } catch (error) {
      console.error('Error deleting file:', error);
      toast({ 
        title: 'שגיאה', 
        description: 'שגיאה במחיקת הקובץ', 
        variant: 'destructive' 
      });
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'מקרא': return 'bg-blue-50 text-blue-700';
      case 'הלכה': return 'bg-green-50 text-green-700';
      case 'מדרש': return 'bg-purple-50 text-purple-700';
      default: return 'bg-slate-50 text-slate-700';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>קבצים קיימים</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">טוען...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle>קבצים קיימים ({files.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {files.length === 0 ? (
            <div className="text-center py-8">אין קבצים עדיין</div>
          ) : (
            <div className="space-y-4">
              {files.map((file) => (
                <div key={file.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div className="flex-1 text-right">
                      <h3 className="font-semibold">{file.name}</h3>
                      {file.description && (
                        <p className="text-sm text-slate-600 mt-1">{file.description}</p>
                      )}
                      <div className="flex items-center gap-2 mt-2 justify-end">
                        <Badge className={getCategoryColor(file.category)}>
                          {file.category}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          {new Date(file.created_at).toLocaleDateString('he-IL')}
                        </span>
                        {!file.is_active && (
                          <Badge variant="secondary">לא פעיל</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2 mr-4">
                      {file.url && (
                        <CopyFullFileLinkButton fileUrl={file.url} />
                      )}
                      {file.url && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => window.open(file.url, '_blank')}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="bg-blue-50 text-blue-700 border-blue-300 hover:bg-blue-100" 
                        onClick={() => handleEditFile(file)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        onClick={() => deleteFile(file.id, file.file_path)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {file.chapters && file.chapters.length > 0 && (
                    <div className="mt-3 pt-3 border-t">
                      <h4 className="text-sm font-medium mb-2">ראשי פרקים:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1 text-sm">
                        {file.chapters.map((chapter, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span>עמ' {chapter.page}</span>
                            <span>{chapter.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0">
          {editingFile && (
            <EditFileForm
              file={editingFile}
              onClose={handleCloseEditDialog}
              onUpdate={() => {
                fetchFiles();
                handleCloseEditDialog();
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default FileList;
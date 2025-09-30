import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { getFirestore, collection, getDocs, query, where, orderBy, doc, updateDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Save, X } from 'lucide-react';
import { Database } from '@/types/database';
import ChapterEditor from './ChapterEditor';

type FileRow = Database['public']['Tables']['files']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];

interface Chapter { name: string; page: number; }

interface EditFileFormProps {
  file: FileRow;
  onClose: () => void;
  onUpdate: () => void;
}

const EditFileForm: React.FC<EditFileFormProps> = ({ file, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    name: file.name,
    description: file.description || '',
    category: file.category,
    is_active: file.is_active
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverImage, setCoverImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const db = getFirestore(app);
  const storage = getStorage(app);

  useEffect(() => {
    fetchCategories();
    loadChapters();
  }, []);

  const fetchCategories = async () => {
    try {
      const categoriesCollection = collection(db, 'categories');
      const q = query(categoriesCollection, where('is_active', '==', true), orderBy('sort_order'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Category[];
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const loadChapters = () => {
    if (file.chapters) {
      try {
        const parsedChapters = typeof file.chapters === 'string' 
          ? JSON.parse(file.chapters) 
          : file.chapters;
        setChapters(parsedChapters || []);
      } catch (error) {
        console.error('Error parsing chapters:', error);
        setChapters([]);
      }
    } else {
      setChapters([]);
    }
  };

  const handleFileUpload = async (file: File, path: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${path}/${fileName}`;
    const storageRef = ref(storage, filePath);
    
    await uploadBytes(storageRef, file);
    const publicUrl = await getDownloadURL(storageRef);
    
    return { filePath, publicUrl };
  };

  const handleChaptersSave = (updatedChapters: Chapter[]) => {
    setChapters(updatedChapters);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      let updateData: any = { 
        name: formData.name,
        description: formData.description,
        category: formData.category,
        is_active: formData.is_active,
        chapters: JSON.stringify(chapters)
      };
      
      if (pdfFile) {
        const { filePath, publicUrl } = await handleFileUpload(pdfFile, 'files');
        updateData = { ...updateData, file_path: filePath, url: publicUrl };
      }
      
      if (coverImage) {
        const { publicUrl: coverUrl } = await handleFileUpload(coverImage, 'covers');
        updateData = { ...updateData, cover_image_url: coverUrl };
      }
      
      const fileDoc = doc(db, 'files', file.id);
      await updateDoc(fileDoc, updateData);
      
      toast({
        title: 'הצלחה',
        description: 'הקובץ עודכן בהצלחה'
      });
      
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating file:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בעדכון הקובץ',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>עריכת קובץ - {file.name}</span>
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">שם הקובץ</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                  className="text-right"
                />
              </div>
              <div>
                <Label htmlFor="category">קטגוריה</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({...formData, category: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="בחר קטגוריה" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label htmlFor="description">תיאור</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={3}
                className="text-right"
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
              />
              <Label htmlFor="is_active">פעיל</Label>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="pdf-file">החלף קובץ PDF</Label>
                <Input
                  id="pdf-file"
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                />
                {pdfFile && (
                  <p className="text-sm text-amber-600 mt-1">
                    ⚠️ קובץ חדש יחליף את הקובץ הקיים
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="cover-image">תמונת עטיפה</Label>
                <Input
                  id="cover-image"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
                />
                {file.cover_image_url && (
                  <img
                    src={file.cover_image_url}
                    alt="תמונת עטיפה"
                    className="w-20 h-20 object-cover rounded border mt-2"
                  />
                )}
              </div>
            </div>
            
            <ChapterEditor
              fileId={file.id}
              fileName={file.name}
              initialChapters={chapters}
              onSave={handleChaptersSave}
            />
            
            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={loading} className="flex-1">
                <Save className="h-4 w-4 ml-2" />
                {loading ? 'שומר...' : 'שמור שינויים'}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                ביטול
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditFileForm;
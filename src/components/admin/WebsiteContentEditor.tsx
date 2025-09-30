import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Save, Plus, Trash2 } from 'lucide-react';
import { getFirestore, collection, query, where, getDocs, addDoc, updateDoc, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

interface WebsiteContent {
  id: string;
  page_slug: string;
  content_key: string;
  hebrew_content: string | null;
  updated_at: string;
}

const WebsiteContentEditor: React.FC = () => {
  const [selectedPage, setSelectedPage] = useState<string>('home');
  const [contents, setContents] = useState<WebsiteContent[]>([]);
  const [newContentKey, setNewContentKey] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const db = getFirestore(app);

  const pages = [
    { value: 'home', label: 'עמוד הבית' },
    { value: 'about', label: 'אודות' },
    { value: 'contact', label: 'יצירת קשר' }
  ];

  useEffect(() => {
    fetchContents();
  }, [selectedPage]);

  const fetchContents = async () => {
    try {
      setLoading(true);
      const contentsCollection = collection(db, 'website_content');
      const q = query(contentsCollection, where('page_slug', '==', selectedPage), orderBy('content_key'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as WebsiteContent[];
      setContents(data || []);
    } catch (error) {
      console.error('Error fetching contents:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בטעינת התוכן',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const saveContent = async (content: WebsiteContent) => {
    try {
      const contentDoc = doc(db, 'website_content', content.id);
      await updateDoc(contentDoc, {
        hebrew_content: content.hebrew_content
      });
      
      toast({
        title: 'נשמר בהצלחה',
        description: 'התוכן נשמר בהצלחה'
      });
    } catch (error) {
      console.error('Error saving content:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בשמירת התוכן',
        variant: 'destructive'
      });
    }
  };

  const addNewContent = async () => {
    if (!newContentKey.trim()) return;

    try {
      const contentsCollection = collection(db, 'website_content');
      const newDoc = await addDoc(contentsCollection, {
        page_slug: selectedPage,
        content_key: newContentKey,
        hebrew_content: ''
      });
      
      setContents([...contents, { id: newDoc.id, page_slug: selectedPage, content_key: newContentKey, hebrew_content: '', updated_at: new Date().toISOString() }]);
      setNewContentKey('');
      toast({
        title: 'נוסף בהצלחה',
        description: 'תוכן חדש נוסף בהצלחה'
      });
    } catch (error) {
      console.error('Error adding content:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בהוספת התוכן',
        variant: 'destructive'
      });
    }
  };

  const deleteContent = async (id: string) => {
    try {
      const contentDoc = doc(db, 'website_content', id);
      await deleteDoc(contentDoc);
      
      setContents(contents.filter(c => c.id !== id));
      toast({
        title: 'נמחק בהצלחה',
        description: 'התוכן נמחק בהצלחה'
      });
    } catch (error) {
      console.error('Error deleting content:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה במחיקת התוכן',
        variant: 'destructive'
      });
    }
  };

  const updateContent = (id: string, field: keyof WebsiteContent, value: string) => {
    setContents(contents.map(c => 
      c.id === id ? { ...c, [field]: value } : c
    ));
  };

  return (
    <div className="space-y-6" dir="rtl">
      <Card>
        <CardHeader>
          <CardTitle className="hebrew-text">עריכת תוכן אתר</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="hebrew-text">בחר עמוד</Label>
            <Select value={selectedPage} onValueChange={setSelectedPage}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pages.map(page => (
                  <SelectItem key={page.value} value={page.value}>
                    {page.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="מפתח תוכן חדש"
              value={newContentKey}
              onChange={(e) => setNewContentKey(e.target.value)}
              className="hebrew-text"
            />
            <Button onClick={addNewContent} disabled={!newContentKey.trim()}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {loading ? (
            <div className="text-center hebrew-text">טוען...</div>
          ) : (
            <div className="space-y-4">
              {contents.map(content => (
                <Card key={content.id} className="p-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="hebrew-text font-medium">
                        {content.content_key}
                      </Label>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteContent(content.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <Textarea
                      value={content.hebrew_content || ''}
                      onChange={(e) => updateContent(content.id, 'hebrew_content', e.target.value)}
                      placeholder="הכנס תוכן בעברית"
                      className="hebrew-text min-h-[100px]"
                      rows={4}
                    />
                    
                    <Button
                      onClick={() => saveContent(content)}
                      className="w-full"
                    >
                      <Save className="w-4 h-4 ml-2" />
                      שמור
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default WebsiteContentEditor;
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getFirestore, doc, updateDoc } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Save, X } from 'lucide-react';

interface Chapter {
  name: string;
  page: number;
}

interface FileItem {
  id: string;
  name: string;
  chapters?: Chapter[];
}

interface TableOfContentsFormProps {
  file?: FileItem;
  onClose?: () => void;
  onSave?: () => void;
}

const TableOfContentsForm: React.FC<TableOfContentsFormProps> = ({ 
  file, 
  onClose, 
  onSave 
}) => {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const db = getFirestore(app);

  useEffect(() => {
    if (file?.chapters) {
      setChapters(file.chapters);
    } else {
      setChapters([{ name: '', page: 1 }]);
    }
  }, [file]);

  const addChapter = () => {
    setChapters([...chapters, { name: '', page: 1 }]);
  };

  const removeChapter = (index: number) => {
    if (chapters.length > 1) {
      setChapters(chapters.filter((_, i) => i !== index));
    }
  };

  const updateChapter = (index: number, field: keyof Chapter, value: string | number) => {
    const updatedChapters = chapters.map((chapter, i) => 
      i === index ? { ...chapter, [field]: value } : chapter
    );
    setChapters(updatedChapters);
  };

  const saveChapters = async () => {
    if (!file) return;

    setLoading(true);
    try {
      const validChapters = chapters.filter(chapter => 
        chapter.name.trim() !== '' && chapter.page > 0
      );

      const fileDoc = doc(db, 'files', file.id);
      await updateDoc(fileDoc, { 
        chapters: JSON.stringify(validChapters)
      });

      if (error) throw error;

      toast({
        title: 'הצלחה',
        description: 'ראשי הפרקים נשמרו בהצלחה'
      });

      if (onSave) onSave();
      if (onClose) onClose();
    } catch (error) {
      console.error('Error saving chapters:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בשמירת ראשי הפרקים',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>עריכת ראשי פרקים - {file?.name}</span>
          {onClose && (
            <Button variant="outline" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {chapters.map((chapter, index) => (
            <div key={index} className="flex gap-4 items-end">
              <div className="flex-1">
                <Label htmlFor={`chapter-name-${index}`}>שם הפרק</Label>
                <Input
                  id={`chapter-name-${index}`}
                  value={chapter.name}
                  onChange={(e) => updateChapter(index, 'name', e.target.value)}
                  placeholder="הכנס שם פרק"
                />
              </div>
              <div className="w-24">
                <Label htmlFor={`chapter-page-${index}`}>עמוד</Label>
                <Input
                  id={`chapter-page-${index}`}
                  type="number"
                  min="1"
                  value={chapter.page}
                  onChange={(e) => updateChapter(index, 'page', parseInt(e.target.value) || 1)}
                />
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => removeChapter(index)}
                disabled={chapters.length === 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <div className="flex gap-2 pt-4">
            <Button
              variant="outline"
              onClick={addChapter}
            >
              <Plus className="h-4 w-4 ml-2" />
              הוסף פרק
            </Button>
            <Button
              onClick={saveChapters}
              disabled={loading}
            >
              <Save className="h-4 w-4 ml-2" />
              {loading ? 'שומר...' : 'שמור'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TableOfContentsForm;
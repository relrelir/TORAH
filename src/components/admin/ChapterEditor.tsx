import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2 } from 'lucide-react';

interface Chapter {
  name: string;
  page: number;
}

interface ChapterEditorProps {
  fileId: string;
  fileName: string;
  initialChapters?: Chapter[];
  onSave: (chapters: Chapter[]) => void;
}

const ChapterEditor: React.FC<ChapterEditorProps> = ({
  fileId,
  fileName,
  initialChapters = [],
  onSave
}) => {
  const [chapters, setChapters] = useState<Chapter[]>(
    initialChapters.length > 0 ? initialChapters : [{ name: '', page: 1 }]
  );

  useEffect(() => {
    if (initialChapters.length > 0) {
      setChapters(initialChapters);
    }
  }, [initialChapters]);

  const addChapter = () => {
    const newChapters = [...chapters, { name: '', page: 1 }];
    setChapters(newChapters);
    onSave(newChapters);
  };

  const removeChapter = (index: number) => {
    if (chapters.length > 1) {
      const newChapters = chapters.filter((_, i) => i !== index);
      setChapters(newChapters);
      onSave(newChapters);
    }
  };

  const updateChapter = (index: number, field: keyof Chapter, value: string | number) => {
    const updatedChapters = chapters.map((chapter, i) => 
      i === index ? { ...chapter, [field]: value } : chapter
    );
    setChapters(updatedChapters);
    onSave(updatedChapters);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">ראשי פרקים</h3>
      
      {chapters.map((chapter, index) => (
        <div key={index} className="flex gap-4 items-end">
          <div className="flex-1">
            <Label htmlFor={`chapter-name-${index}`}>שם הפרק</Label>
            <Input
              id={`chapter-name-${index}`}
              value={chapter.name}
              onChange={(e) => updateChapter(index, 'name', e.target.value)}
              placeholder="הכנס שם פרק"
              className="text-right"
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
              className="text-center"
            />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => removeChapter(index)}
            disabled={chapters.length === 1}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        onClick={addChapter}
      >
        <Plus className="h-4 w-4 ml-2" />
        הוסף פרק
      </Button>
    </div>
  );
};

export default ChapterEditor;
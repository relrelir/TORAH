import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';

interface Chapter {
  name: string;
  page: number;
}

interface ChapterInputProps {
  chapters: Chapter[];
  onChaptersChange: (chapters: Chapter[]) => void;
  disabled?: boolean;
}

const ChapterInput: React.FC<ChapterInputProps> = ({ chapters, onChaptersChange, disabled = false }) => {
  const addChapter = () => {
    if (disabled) return;
    onChaptersChange([...chapters, { name: '', page: 1 }]);
  };

  const removeChapter = (index: number) => {
    if (disabled) return;
    onChaptersChange(chapters.filter((_, i) => i !== index));
  };

  const updateChapter = (index: number, field: 'name' | 'page', value: string | number) => {
    if (disabled) return;
    const updated = chapters.map((chapter, i) => 
      i === index ? { ...chapter, [field]: value } : chapter
    );
    onChaptersChange(updated);
  };

  return (
    <div className="space-y-3" dir="rtl">
      <div className="flex justify-between items-center">
        <Label className="text-right text-foreground">ראשי פרקים (אופציונלי)</Label>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          onClick={addChapter}
          disabled={disabled}
        >
          הוסף פרק
        </Button>
      </div>
      
      {chapters.map((chapter, index) => (
        <div key={index} className="flex gap-2 items-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => removeChapter(index)}
            className="p-2 h-9"
            disabled={disabled}
          >
            <X className="h-4 w-4" />
          </Button>
          
          <div className="w-24">
            <Label htmlFor={`chapter-page-${index}`} className="text-xs text-right block text-foreground">
              עמוד
            </Label>
            <Input
              id={`chapter-page-${index}`}
              type="number"
              min="1"
              value={chapter.page}
              onChange={(e) => updateChapter(index, 'page', parseInt(e.target.value) || 1)}
              className="text-center"
              disabled={disabled}
            />
          </div>
          
          <div className="flex-1">
            <Label htmlFor={`chapter-name-${index}`} className="text-xs text-right block text-foreground">
              שם הפרק
            </Label>
            <Input
              id={`chapter-name-${index}`}
              value={chapter.name}
              onChange={(e) => updateChapter(index, 'name', e.target.value)}
              placeholder="הזן שם פרק"
              className="text-right"
              disabled={disabled}
            />
          </div>
        </div>
      ))}
      
      {chapters.length === 0 && (
        <div className="text-center text-muted-foreground text-sm py-4 border-2 border-dashed border-border rounded">
          לחץ על "הוסף פרק" כדי להתחיל
        </div>
      )}
    </div>
  );
};

export default ChapterInput;
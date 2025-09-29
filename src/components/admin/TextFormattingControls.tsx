import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

interface TextFormattingControlsProps {
  textAlign: 'left' | 'center' | 'right';
  fontSize: string;
  isBold: boolean;
  isItalic: boolean;
  isUnderline?: boolean;
  onTextAlignChange: (align: 'left' | 'center' | 'right') => void;
  onFontSizeChange: (size: string) => void;
  onBoldToggle: () => void;
  onItalicToggle: () => void;
  onUnderlineToggle?: () => void;
}

const TextFormattingControls: React.FC<TextFormattingControlsProps> = ({
  textAlign,
  fontSize,
  isBold,
  isItalic,
  isUnderline = false,
  onTextAlignChange,
  onFontSizeChange,
  onBoldToggle,
  onItalicToggle,
  onUnderlineToggle,
}) => {
  return (
    <div className="flex flex-wrap gap-4 items-center p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium">יישור:</Label>
        <div className="flex gap-1">
          <Button
            variant={textAlign === 'right' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onTextAlignChange('right')}
          >
            <AlignRight className="h-4 w-4" />
          </Button>
          <Button
            variant={textAlign === 'center' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onTextAlignChange('center')}
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button
            variant={textAlign === 'left' ? 'default' : 'outline'}
            size="sm"
            onClick={() => onTextAlignChange('left')}
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium">גודל פונט:</Label>
        <Select value={fontSize} onValueChange={onFontSizeChange}>
          <SelectTrigger className="w-20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="12px">12</SelectItem>
            <SelectItem value="14px">14</SelectItem>
            <SelectItem value="16px">16</SelectItem>
            <SelectItem value="18px">18</SelectItem>
            <SelectItem value="20px">20</SelectItem>
            <SelectItem value="24px">24</SelectItem>
            <SelectItem value="28px">28</SelectItem>
            <SelectItem value="32px">32</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-sm font-medium">עיצוב:</Label>
        <div className="flex gap-1">
          <Button
            variant={isBold ? 'default' : 'outline'}
            size="sm"
            onClick={onBoldToggle}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            variant={isItalic ? 'default' : 'outline'}
            size="sm"
            onClick={onItalicToggle}
          >
            <Italic className="h-4 w-4" />
          </Button>
          {onUnderlineToggle && (
            <Button
              variant={isUnderline ? 'default' : 'outline'}
              size="sm"
              onClick={onUnderlineToggle}
            >
              <Underline className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TextFormattingControls;
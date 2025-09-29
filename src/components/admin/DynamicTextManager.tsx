import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import TextFormattingControls from './TextFormattingControls';

interface TextFormatting {
  textAlign: 'left' | 'center' | 'right';
  fontSize: string;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
}

interface DynamicTextField {
  id: string;
  label: string;
  value: string;
  formatting: TextFormatting;
  isTextarea: boolean;
  isDefault?: boolean;
}

interface DynamicTextManagerProps {
  title: string;
  section: string;
  fields: DynamicTextField[];
  onFieldsChange: (fields: DynamicTextField[]) => void;
}

const DynamicTextManager: React.FC<DynamicTextManagerProps> = ({
  title,
  section,
  fields,
  onFieldsChange,
}) => {
  const addNewField = () => {
    const fieldCount = fields.filter(f => f.id.includes('.custom_')).length + 1;
    const newField: DynamicTextField = {
      id: `${section}.custom_${Date.now()}`,
      label: `שדה מותאם ${fieldCount}`,
      value: '',
      formatting: {
        textAlign: 'right',
        fontSize: '16px',
        isBold: false,
        isItalic: false,
        isUnderline: false,
      },
      isTextarea: true,
      isDefault: false,
    };
    
    onFieldsChange([...fields, newField]);
  };

  const removeField = (fieldId: string) => {
    onFieldsChange(fields.filter(field => field.id !== fieldId));
  };

  const updateField = (fieldId: string, updates: Partial<DynamicTextField>) => {
    onFieldsChange(
      fields.map(field => 
        field.id === fieldId ? { ...field, ...updates } : field
      )
    );
  };

  const updateFieldFormatting = (fieldId: string, formatting: Partial<TextFormatting>) => {
    onFieldsChange(
      fields.map(field => 
        field.id === fieldId 
          ? { ...field, formatting: { ...field.formatting, ...formatting } }
          : field
      )
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{title}</CardTitle>
          <Button
            onClick={addNewField}
            size="sm"
            variant="outline"
          >
            <Plus className="h-4 w-4 ml-2" />
            הוסף שדה
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {fields.map((field) => (
          <div key={field.id} className="space-y-4 p-4 border rounded-lg">
            <div className="flex justify-between items-center">
              <Label htmlFor={field.id}>{field.label}</Label>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>מחיקת שדה</AlertDialogTitle>
                    <AlertDialogDescription>
                      האם אתה בטוח שברצונך למחוק את השדה "{field.label}"?
                      פעולה זו אינה ניתנת לביטול.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>ביטול</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => removeField(field.id)}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      מחק
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            
            <TextFormattingControls
              textAlign={field.formatting.textAlign}
              fontSize={field.formatting.fontSize}
              isBold={field.formatting.isBold}
              isItalic={field.formatting.isItalic}
              isUnderline={field.formatting.isUnderline}
              onTextAlignChange={(align) => updateFieldFormatting(field.id, { textAlign: align })}
              onFontSizeChange={(size) => updateFieldFormatting(field.id, { fontSize: size })}
              onBoldToggle={() => updateFieldFormatting(field.id, { isBold: !field.formatting.isBold })}
              onItalicToggle={() => updateFieldFormatting(field.id, { isItalic: !field.formatting.isItalic })}
              onUnderlineToggle={() => updateFieldFormatting(field.id, { isUnderline: !field.formatting.isUnderline })}
            />
            
            <Textarea
              id={field.id}
              value={field.value}
              onChange={(e) => updateField(field.id, { value: e.target.value })}
              className="min-h-[100px] resize-y"
              style={{
                textAlign: field.formatting.textAlign,
                fontSize: field.formatting.fontSize,
                fontWeight: field.formatting.isBold ? 'bold' : 'normal',
                fontStyle: field.formatting.isItalic ? 'italic' : 'normal',
                textDecoration: field.formatting.isUnderline ? 'underline' : 'none',
              }}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default DynamicTextManager;
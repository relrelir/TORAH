import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useSiteTexts } from '@/hooks/useSiteTexts';
import { useCategories } from '@/hooks/useCategories';
import DynamicTextManager from './DynamicTextManager';
import CategoryTextManager from './CategoryTextManager';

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

const TextsManager: React.FC = () => {
  const [dynamicFields, setDynamicFields] = useState<{
    header: DynamicTextField[];
    home: DynamicTextField[];
    about: DynamicTextField[];
    contact: DynamicTextField[];
    footer: DynamicTextField[];
    [key: string]: DynamicTextField[];
  }>({ header: [], home: [], about: [], contact: [], footer: [] });
  const [saving, setSaving] = useState(false);
  const [deletedFields, setDeletedFields] = useState<string[]>([]);
  const { texts, loading, error, updateMultipleTexts, deleteTexts } = useSiteTexts();
  const { categories, loading: categoriesLoading } = useCategories();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading) {
      const sections = ['header', 'home', 'about', 'contact', 'footer'];
      const loadedDynamicFields = { header: [], home: [], about: [], contact: [], footer: [] } as any;
      
      // Load static sections
      sections.forEach(section => {
        const sectionTexts = texts.filter(text => text.key.startsWith(`${section}.`));
        const fieldsArray: DynamicTextField[] = [];
        
        sectionTexts.forEach(text => {
          fieldsArray.push({
            id: text.key,
            label: text.key.includes('.custom_') ? text.key.split('.custom_')[1] || 'שדה מותאם' : text.key,
            value: text.value || '',
            formatting: {
              textAlign: text.text_align || 'right',
              fontSize: text.font_size || '16px',
              isBold: text.is_bold || false,
              isItalic: text.is_italic || false,
              isUnderline: text.is_underline || false,
            },
            isTextarea: true,
            isDefault: false
          });
        });
        
        loadedDynamicFields[section] = fieldsArray;
      });
      
      // Load category sections
      categories.forEach(category => {
        const categoryTexts = texts.filter(text => text.key.startsWith(`${category.slug}.`));
        const fieldsArray: DynamicTextField[] = [];
        
        categoryTexts.forEach(text => {
          fieldsArray.push({
            id: text.key,
            label: text.key.includes('.custom_') ? text.key.split('.custom_')[1] || 'שדה מותאם' : text.key,
            value: text.value || '',
            formatting: {
              textAlign: text.text_align || 'right',
              fontSize: text.font_size || '16px',
              isBold: text.is_bold || false,
              isItalic: text.is_italic || false,
              isUnderline: text.is_underline || false,
            },
            isTextarea: true,
            isDefault: false
          });
        });
        
        loadedDynamicFields[category.slug] = fieldsArray;
      });
      
      setDynamicFields(loadedDynamicFields);
    }
  }, [loading, texts, categories]);

  const handleFieldsChange = (section: string, fields: DynamicTextField[]) => {
    const currentFields = dynamicFields[section] || [];
    const currentIds = currentFields.map(f => f.id);
    const newIds = fields.map(f => f.id);
    const deletedIds = currentIds.filter(id => !newIds.includes(id));
    
    if (deletedIds.length > 0) {
      setDeletedFields(prev => [...prev, ...deletedIds]);
    }
    
    setDynamicFields(prev => ({ ...prev, [section]: fields }));
  };

  const saveTexts = async () => {
    setSaving(true);
    try {
      // Delete removed fields first
      if (deletedFields.length > 0) {
        await deleteTexts(deletedFields);
        setDeletedFields([]);
      }

      const updates: any[] = [];
      
      Object.entries(dynamicFields).forEach(([section, fields]) => {
        fields.forEach(field => {
          if (field.value.trim() !== '') {
            updates.push({
              key: field.id,
              lang: 'he',
              value: field.value,
              text_align: field.formatting.textAlign,
              font_size: field.formatting.fontSize,
              is_bold: field.formatting.isBold,
              is_italic: field.formatting.isItalic,
              is_underline: field.formatting.isUnderline
            });
          } else {
            setDeletedFields(prev => [...prev, field.id]);
          }
        });
      });

      if (updates.length > 0) {
        await updateMultipleTexts(updates);
      }
      
      if (deletedFields.length > 0) {
        await deleteTexts(deletedFields);
        setDeletedFields([]);
      }
      
      toast({ title: 'הצלחה', description: 'הטקסטים נשמרו בהצלחה' });
    } catch (error) {
      console.error('Save error:', error);
      toast({ title: 'שגיאה', description: 'שגיאה בשמירת הטקסטים', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || categoriesLoading) {
    return (
      <div className="flex justify-center items-center h-64 bg-slate-50 dark:bg-slate-800 rounded-lg">
        <Loader2 className="h-8 w-8 animate-spin text-slate-600 dark:text-slate-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 dark:text-red-400 text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
        שגיאה בטעינת הטקסטים: {error}
      </div>
    );
  }

  return (
    <div className="relative space-y-6 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-lg pb-20" dir="rtl">
      <div className="fixed bottom-6 left-6 z-50">
        <Button onClick={saveTexts} disabled={saving} size="lg" className="bg-slate-600 dark:bg-slate-600 hover:bg-slate-700 dark:hover:bg-slate-500 text-white shadow-lg hover:shadow-xl transition-all duration-200">
          {saving ? <Loader2 className="ml-2 h-5 w-5 animate-spin" /> : <Save className="ml-2 h-5 w-5" />}
          {saving ? 'שומר...' : 'שמור'}
        </Button>
      </div>

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">ניהול טקסטים</h2>
      </div>

      <DynamicTextManager title="כותרת האתר" section="header" fields={dynamicFields.header} onFieldsChange={(fields) => handleFieldsChange('header', fields)} />
      <DynamicTextManager title="עמוד ראשי" section="home" fields={dynamicFields.home} onFieldsChange={(fields) => handleFieldsChange('home', fields)} />
      
      {/* Category sections */}
      {categories.map(category => (
        <CategoryTextManager
          key={category.slug}
          categorySlug={category.slug}
          categoryName={category.name}
          fields={dynamicFields[category.slug] || []}
          onFieldsChange={(fields) => handleFieldsChange(category.slug, fields)}
        />
      ))}
      
      <DynamicTextManager title="עמוד אודות" section="about" fields={dynamicFields.about} onFieldsChange={(fields) => handleFieldsChange('about', fields)} />
      <DynamicTextManager title="עמוד יצירת קשר" section="contact" fields={dynamicFields.contact} onFieldsChange={(fields) => handleFieldsChange('contact', fields)} />
      <DynamicTextManager title="FOOTER" section="footer" fields={dynamicFields.footer} onFieldsChange={(fields) => handleFieldsChange('footer', fields)} />
    </div>
  );
};

export default TextsManager;
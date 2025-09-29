import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface EditablePageContentProps {
  pageSlug: string;
  texts: Record<string, string>;
  onTextChange: (key: string, value: string) => void;
  language: 'he' | 'en';
}

const EditablePageContent: React.FC<EditablePageContentProps> = ({ 
  pageSlug, 
  texts, 
  onTextChange, 
  language 
}) => {
  const getTextValue = (key: string, fallback: string) => {
    return texts[key] || fallback;
  };

  const getPageConfig = () => {
    switch (pageSlug) {
      case 'home':
        return {
          title: language === 'he' ? 'עמוד ראשי' : 'Home',
          fields: [
            { 
              key: 'welcome_title', 
              label: language === 'he' ? 'כותרת ברוכים הבאים' : 'Welcome Title',
              fallback: language === 'he' ? 'ברוכים הבאים לאתר' : 'Welcome to the Website',
              type: 'input'
            },
            { 
              key: 'welcome_description', 
              label: language === 'he' ? 'תיאור ברוכים הבאים' : 'Welcome Description',
              fallback: language === 'he' ? 'כאן תוכלו למצוא מגוון חומרים ומקורות' : 'Here you can find various materials and sources',
              type: 'textarea'
            }
          ]
        };
      case 'about':
        return {
          title: language === 'he' ? 'דף אודות' : 'About Page',
          fields: [
            { 
              key: 'page_title', 
              label: language === 'he' ? 'כותרת הדף' : 'Page Title',
              fallback: language === 'he' ? 'אודות' : 'About',
              type: 'input'
            },
            { 
              key: 'page_content', 
              label: language === 'he' ? 'תוכן הדף' : 'Page Content',
              fallback: language === 'he' ? 'תוכן דף אודות' : 'About page content',
              type: 'textarea'
            }
          ]
        };
      case 'contact':
        return {
          title: language === 'he' ? 'דף יצירת קשר' : 'Contact Page',
          fields: [
            { 
              key: 'page_title', 
              label: language === 'he' ? 'כותרת הדף' : 'Page Title',
              fallback: language === 'he' ? 'יצירת קשר' : 'Contact',
              type: 'input'
            },
            { 
              key: 'page_content', 
              label: language === 'he' ? 'תוכן הדף' : 'Page Content',
              fallback: language === 'he' ? 'תוכן דף יצירת קשר' : 'Contact page content',
              type: 'textarea'
            }
          ]
        };
      default:
        return {
          title: pageSlug,
          fields: []
        };
    }
  };

  const config = getPageConfig();

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{config.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {config.fields.map((field) => (
          <div key={field.key} className="space-y-2">
            <label className="text-sm font-medium">{field.label}</label>
            {field.type === 'textarea' ? (
              <Textarea
                value={getTextValue(field.key, field.fallback)}
                onChange={(e) => onTextChange(field.key, e.target.value)}
                placeholder={field.fallback}
                className="min-h-[100px] border-dashed"
              />
            ) : (
              <Input
                value={getTextValue(field.key, field.fallback)}
                onChange={(e) => onTextChange(field.key, e.target.value)}
                placeholder={field.fallback}
                className="border-dashed"
              />
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default EditablePageContent;
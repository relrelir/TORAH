import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Menu, BookOpen, Home, Book, Info, Mail, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';

interface EditableHeaderProps {
  texts: Record<string, string>;
  onTextChange: (key: string, value: string) => void;
  language: 'he' | 'en';
}

const EditableHeader: React.FC<EditableHeaderProps> = ({ texts, onTextChange, language }) => {
  const getTextValue = (key: string, fallback: string) => {
    return texts[key] || fallback;
  };

  const navItems = [
    { path: '/', labelKey: 'nav_home', icon: Home, fallback: language === 'he' ? 'עמוד ראשי' : 'Home' },
    { path: '/about', labelKey: 'nav_about', icon: Info, fallback: language === 'he' ? 'אודות' : 'About' },
    { path: '/contact', labelKey: 'nav_contact', icon: Mail, fallback: language === 'he' ? 'יצירת קשר' : 'Contact' },
  ];

  return (
    <header className="bg-card/95 backdrop-blur-sm border-b border-border" role="banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-accent transition-colors focus-visible"
              disabled
            >
              <Menu className="h-5 w-5 text-foreground" aria-hidden="true" />
            </Button>
          </div>
          
          <div className="flex items-center">
            <Link 
              to="/" 
              className="flex items-center gap-3 hover:opacity-80 transition-opacity focus-visible"
            >
              <div className="p-2 bg-gradient-to-br from-accent to-secondary rounded-lg">
                <BookOpen className="h-6 w-6 accent-blue" aria-hidden="true" />
              </div>
              <div className="text-right hebrew-text space-y-1">
                <Input
                  value={getTextValue('site_title', language === 'he' ? 'האתר של יצחק הראל' : 'Yitzchak Harel\'s Website')}
                  onChange={(e) => onTextChange('site_title', e.target.value)}
                  placeholder={language === 'he' ? 'האתר של יצחק הראל' : 'Yitzchak Harel\'s Website'}
                  className="text-xl font-bold text-foreground tracking-tight border-dashed"
                />
                <Input
                  value={getTextValue('site_subtitle', 'yk.harel.2@gmail.com')}
                  onChange={(e) => onTextChange('site_subtitle', e.target.value)}
                  placeholder="yk.harel.2@gmail.com"
                  className="text-sm text-muted-foreground font-medium border-dashed"
                />
              </div>
            </Link>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="p-2 hover:bg-green-50 hover:text-green-600 transition-colors focus-visible"
              disabled
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </Button>
            <AccessibilityToolbar 
              isVisible={false}
              onToggle={() => {}}
            />
          </div>
        </div>
        
        <nav className="hidden lg:flex items-center justify-center gap-1 pb-2" role="navigation">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="flex items-center gap-2 px-3 py-2 hebrew-text">
                <Icon className="h-4 w-4" aria-hidden="true" />
                <Input
                  value={getTextValue(item.labelKey, item.fallback)}
                  onChange={(e) => onTextChange(item.labelKey, e.target.value)}
                  placeholder={item.fallback}
                  className="text-sm font-medium border-dashed w-auto min-w-[100px]"
                />
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default EditableHeader;
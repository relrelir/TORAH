import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Menu, Home, Info, Mail, MessageCircle } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { Link, useLocation } from 'react-router-dom';
import { AccessibilityToolbar } from '@/components/accessibility/AccessibilityToolbar';
import { useCategories } from '@/hooks/useCategories';
import FormattedText from '@/components/FormattedText';
import DynamicTextDisplay from '@/components/DynamicTextDisplay';

interface NavItem {
  id?: string;
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  is_active?: boolean;
}

const Header: React.FC = () => {
  const { toggleSidebar, sidebarOpen } = useAppContext();
  const location = useLocation();
  const [showAccessibilityToolbar, setShowAccessibilityToolbar] = useState(false);
  const { categories, loading, fetchCategories } = useCategories();
  const [navItems, setNavItems] = useState<NavItem[]>([]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    try {
      const staticItems: NavItem[] = [
        { path: '/', label: 'עמוד ראשי', icon: Home },
        { path: '/about', label: 'אודות', icon: Info },
        { path: '/contact', label: 'יצירת קשר', icon: Mail },
      ];

      if (!loading && categories && Array.isArray(categories) && categories.length > 0) {
        const activeCategories = categories.filter(cat => cat.is_active !== false);
        const categoryItems: NavItem[] = activeCategories.map(category => ({
          id: category.id,
          path: `/${category.slug}`,
          label: category.name,
          icon: Info,
          is_active: category.is_active
        }));

        setNavItems([
          staticItems[0],
          ...categoryItems,
          ...staticItems.slice(1)
        ]);
      } else {
        setNavItems(staticItems);
      }
    } catch (error) {
      console.error('Header: Error setting nav items');
      setNavItems([
        { path: '/', label: 'עמוד ראשי', icon: Home },
        { path: '/about', label: 'אודות', icon: Info },
        { path: '/contact', label: 'יצירת קשר', icon: Mail },
      ]);
    }
  }, [categories, loading]);

  const whatsappUrl = 'https://wa.me/972585011200';

  return (
    <header className="bg-card/95 backdrop-blur-sm border-b border-border fixed top-0 left-0 right-0 z-50" role="banner">
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSidebar}
              className="p-1.5 sm:p-2 hover:bg-accent transition-colors focus-visible"
              aria-label="פתח/סגור תפריט צד"
              aria-expanded={sidebarOpen}
            >
              <Menu className="h-4 w-4 sm:h-5 sm:w-5 text-foreground" aria-hidden="true" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4 flex-1 justify-center">
            <div className="hidden sm:block">
              <DynamicTextDisplay section="header" className="text-center" />
            </div>
            <Link 
              to="/" 
              className="flex items-center gap-2 sm:gap-3 hover:opacity-80 transition-opacity focus-visible"
              aria-label="חזור לעמוד הבית"
            >
              <div className="text-right hebrew-text">
                <h1 className="text-base sm:text-xl font-bold text-foreground tracking-tight">
                  <FormattedText textKey="header.title" />
                </h1>
              </div>
            </Link>
          </div>
          
          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(whatsappUrl, '_blank')}
              className="p-1.5 sm:p-2 hover:bg-green-50 hover:text-green-600 transition-colors focus-visible"
              aria-label="פתח וואטסאפ"
              title="שלח הודעה בוואטסאפ"
            >
              <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            </Button>
            <AccessibilityToolbar 
              isVisible={showAccessibilityToolbar}
              onToggle={() => setShowAccessibilityToolbar(!showAccessibilityToolbar)}
            />
          </div>
        </div>
        
        <nav className="hidden lg:flex items-center justify-center gap-1 pb-2" role="navigation" aria-label="תפריט ראשי">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.id || index} to={item.path}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  size="sm"
                  className={`flex items-center gap-2 px-3 py-2 hebrew-text focus-visible ${
                    isActive 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-accent hover:text-accent-foreground'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={`עבור לעמוד ${item.label}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="text-sm font-medium">{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

export default Header;
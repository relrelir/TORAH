import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home, Book, Info, Mail, X } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { useCategories } from '@/hooks/useCategories';

const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar } = useAppContext();
  const location = useLocation();
  const { categories, loading, fetchCategories } = useCategories();

  // Force refresh categories data on mount
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const staticItems = [
    { path: '/', label: 'עמוד ראשי', icon: Home },
    { path: '/about', label: 'אודות', icon: Info },
    { path: '/contact', label: 'יצירת קשר', icon: Mail },
  ];

  // Filter active categories and ensure proper data structure
  const activeCategories = categories.filter(cat => cat.is_active !== false);
  const categoryItems = activeCategories.map(category => ({
    path: `/${category.slug}`,
    label: category.name,
    icon: Book,
  }));

  const allItems = [staticItems[0], ...categoryItems, ...staticItems.slice(1)];

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40" onClick={toggleSidebar} />
      )}
      <aside className={`fixed top-0 right-0 h-full w-72 sm:w-80 bg-card border-l border-border z-50 transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full'}`} dir="rtl">
        <div className="p-3 sm:p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-semibold hebrew-text">תפריט</h2>
            <Button variant="ghost" size="sm" onClick={toggleSidebar} className="p-1.5">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <nav className="p-3 sm:p-4 space-y-1 sm:space-y-2 overflow-y-auto max-h-[calc(100vh-80px)]">
          {loading ? (
            <div className="text-muted-foreground hebrew-text text-sm">טוען...</div>
          ) : (
            allItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link key={index} to={item.path} onClick={toggleSidebar}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className="w-full justify-start gap-2 hebrew-text text-sm sm:text-base py-2 sm:py-2.5 px-3 sm:px-4 h-auto"
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Button>
                </Link>
              );
            })
          )}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
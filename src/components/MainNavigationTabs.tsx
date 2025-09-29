import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Book, Info, Mail } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useNavigationTabs } from '@/hooks/useNavigationTabs';

const MainNavigationTabs: React.FC = () => {
  const location = useLocation();
  const { categories = [], loading: categoriesLoading } = useCategories();
  const { tabs = [], loading: tabsLoading } = useNavigationTabs();

  const staticItems = [
    { path: '/about', label: 'אודות', icon: Info, description: 'מידע על האתר' },
    { path: '/contact', label: 'יצירת קשר', icon: Mail, description: 'פרטי התקשרות' },
  ];

  const safeCategories = Array.isArray(categories) ? categories : [];
  const activeCategories = safeCategories.filter(cat => cat.is_active !== false);
  const categoryItems = activeCategories.map(category => ({
    path: `/${category.slug}`,
    label: category.name,
    icon: Book,
    description: category.description || ''
  }));

  const safeTabs = Array.isArray(tabs) ? tabs : [];
  const activeTabs = safeTabs.filter(tab => tab.is_active);
  const tabItems = activeTabs.map(tab => ({
    path: `/${tab.category_slug}/${tab.path}`,
    label: tab.name,
    icon: Book,
    description: 'עמוד'
  }));

  const allItems = [
    ...categoryItems,
    ...tabItems,
    ...staticItems
  ];

  if (categoriesLoading || tabsLoading) {
    return (
      <div className="flex justify-center mb-4 sm:mb-6 px-2">
        <Card className="elegant-card">
          <CardContent className="p-4 sm:p-6">
            <div className="text-center text-muted-foreground hebrew-text text-sm">
              טוען תפריט...
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex justify-center mb-4 sm:mb-6 px-2">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6 max-w-6xl w-full">
        {allItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link key={index} to={item.path}>
              <Card className={`elegant-card transition-all duration-200 hover:shadow-lg h-full ${
                isActive ? 'ring-2 ring-primary' : ''
              }`}>
                <CardContent className="p-4 sm:p-6 lg:p-8">
                  <div className="flex flex-col items-center gap-2 sm:gap-4 min-h-[80px] sm:min-h-[120px] justify-center">
                    <Icon className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-primary flex-shrink-0" />
                    <div className="text-center">
                      <h3 className="text-sm sm:text-lg lg:text-xl font-semibold hebrew-text mb-1 sm:mb-2 line-clamp-2">{item.label}</h3>
                      {item.description && (
                        <p className="text-xs sm:text-sm text-muted-foreground hebrew-text line-clamp-2">{item.description}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default MainNavigationTabs;
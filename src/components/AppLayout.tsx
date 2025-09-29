import React from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { useIsMobile } from '@/hooks/use-mobile';
import Header from './Header';
import Sidebar from './Sidebar';
import MainContent from './MainContent';
import Footer from './Footer';

interface AppLayoutProps {
  children?: React.ReactNode;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const { sidebarOpen } = useAppContext();
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen warm-bg flex flex-col" dir="rtl">
      <Header />
      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} />
        {children ? (
          <main className="flex-1 transition-all duration-300 ease-in-out">
            {children}
          </main>
        ) : (
          <MainContent />
        )}
      </div>
      <Footer />
    </div>
  );
};

export default AppLayout;
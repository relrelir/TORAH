import React from 'react';
import { AppProvider } from '@/contexts/AppContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import MainNavigationTabs from '@/components/MainNavigationTabs';
import { useAppContext } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DynamicTextDisplay from '@/components/DynamicTextDisplay';

const IndexContent: React.FC = () => {
  const { sidebarOpen } = useAppContext();

  return (
    <div className="min-h-screen warm-bg flex flex-col" dir="rtl">
      <Header />
      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} />
        <main className="flex-1 p-6 warm-bg">
          <div className="max-w-4xl mx-auto">
            <Card className="elegant-card mb-6">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-center text-foreground hebrew-text">
                  ברוכים הבאים לאתר
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <DynamicTextDisplay section="home" className="mt-6" />
              </CardContent>
            </Card>
            
            <MainNavigationTabs />
          </div>
        </main>
      </div>
    </div>
  );
};

const Index: React.FC = () => {
  return (
    <AppProvider>
      <IndexContent />
    </AppProvider>
  );
};

export default Index;
import React from 'react';
import { AppProvider } from '@/contexts/AppContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useAppContext } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import DynamicTextDisplay from '@/components/DynamicTextDisplay';

const AboutContent: React.FC = () => {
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
                  אודות
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <DynamicTextDisplay section="about" className="mt-6" />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};

const About: React.FC = () => {
  return (
    <AppProvider>
      <AboutContent />
    </AppProvider>
  );
};

export default About;
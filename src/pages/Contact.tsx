import React from 'react';
import { AppProvider } from '@/contexts/AppContext';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import { useAppContext } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ContactInfo from '@/components/ContactInfo';
import DynamicTextDisplay from '@/components/DynamicTextDisplay';

const ContactContent: React.FC = () => {
  const { sidebarOpen } = useAppContext();

  return (
    <div className="min-h-screen warm-bg flex flex-col" dir="rtl">
      <Header />
      <div className="flex flex-1 relative">
        <Sidebar isOpen={sidebarOpen} />
        <main className="flex-1 p-6 warm-bg">
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="elegant-card">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-center text-foreground hebrew-text">
                  יצירת קשר
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <DynamicTextDisplay section="contact" className="mt-6" />
              </CardContent>
            </Card>
            
            <ContactInfo />
          </div>
        </main>
      </div>
    </div>
  );
};

const Contact: React.FC = () => {
  return (
    <AppProvider>
      <ContactContent />
    </AppProvider>
  );
};

export default Contact;
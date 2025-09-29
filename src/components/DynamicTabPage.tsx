import React from 'react';
import AppLayout from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const DynamicTabPage: React.FC = () => {
  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-center">עמוד דינמי</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>תוכן לא זמין</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center py-8">
              עמודים דינמיים אינם זמינים כרגע
            </p>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
};

export default DynamicTabPage;
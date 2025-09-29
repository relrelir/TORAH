import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const TabManager: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>ניהול טאבים</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8 text-muted-foreground">
          ניהול טאבים אינו זמין כרגע
        </div>
      </CardContent>
    </Card>
  );
};

export default TabManager;
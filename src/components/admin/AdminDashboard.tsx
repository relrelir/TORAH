import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Upload, Settings, FileText, BarChart3, FolderOpen, Type } from 'lucide-react';
import FileUpload from './FileUpload';
import FileList from './FileList';
import PasswordChange from './PasswordChange';
import StatisticsCard from './StatisticsCard';
import CategoryManager from './CategoryManager';
import TextsManager from './TextsManager';
import useTranslations from '@/hooks/useTranslations';

interface AdminDashboardProps {
  onLogout: () => void;
}

interface FileItem {
  id: string;
  name: string;
  description?: string;
  category: string;
  url?: string;
  file_path: string;
  chapters?: Array<{ name: string; page: number }>;
  created_at: string;
  is_active: boolean;
  sort_order?: number;
  cover_image_url?: string;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { t } = useTranslations();

  const handleFileUpdate = () => {
    // Trigger refresh of file list
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-right text-slate-800 dark:text-slate-200">
            {t('admin.dashboard')}
          </h1>
          <Button 
            onClick={onLogout} 
            variant="outline" 
            className="bg-slate-100 dark:bg-slate-700 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
          >
            <LogOut className="ml-2 h-4 w-4" />
            {t('admin.logout')}
          </Button>
        </div>

        <Tabs defaultValue="files" className="w-full">
          <TabsList className="flex w-full justify-evenly bg-slate-200 dark:bg-slate-700 border border-slate-300 dark:border-slate-600">
            <TabsTrigger 
              value="files" 
              className="text-right text-slate-700 dark:text-slate-300 data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-600 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100"
            >
              <FileText className="ml-2 h-4 w-4" />
              {t('admin.files')}
            </TabsTrigger>
            <TabsTrigger 
              value="upload" 
              className="text-right text-slate-700 dark:text-slate-300 data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-600 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100"
            >
              <Upload className="ml-2 h-4 w-4" />
              העלאה רגילה
            </TabsTrigger>
            <TabsTrigger 
              value="categories" 
              className="text-right text-slate-700 dark:text-slate-300 data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-600 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100"
            >
              <FolderOpen className="ml-2 h-4 w-4" />
              {t('admin.categories')}
            </TabsTrigger>
            <TabsTrigger 
              value="texts" 
              className="text-right text-slate-700 dark:text-slate-300 data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-600 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100"
            >
              <Type className="ml-2 h-4 w-4" />
              {t('admin.texts')}
            </TabsTrigger>
            <TabsTrigger 
              value="stats" 
              className="text-right text-slate-700 dark:text-slate-300 data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-600 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100"
            >
              <BarChart3 className="ml-2 h-4 w-4" />
              {t('admin.statistics')}
            </TabsTrigger>
            <TabsTrigger 
              value="settings" 
              className="text-right text-slate-700 dark:text-slate-300 data-[state=active]:bg-slate-50 dark:data-[state=active]:bg-slate-600 data-[state=active]:text-slate-900 dark:data-[state=active]:text-slate-100"
            >
              <Settings className="ml-2 h-4 w-4" />
              {t('admin.settings')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="files">
            <FileList key={refreshTrigger} />
          </TabsContent>

          <TabsContent value="upload">
            <FileUpload onUploadSuccess={handleFileUpdate} />
          </TabsContent>

          <TabsContent value="categories">
            <CategoryManager />
          </TabsContent>

          <TabsContent value="texts">
            <TextsManager />
          </TabsContent>

          <TabsContent value="stats">
            <StatisticsCard />
          </TabsContent>

          <TabsContent value="settings">
            <PasswordChange />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
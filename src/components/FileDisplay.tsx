import React, { useState } from 'react';
import { getFirestore, doc, setDoc, increment } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, Download, FileText, ArrowRight } from 'lucide-react';
import BookViewer from './BookViewer';
import { usePDFFiles } from '@/hooks/usePDFFiles';

interface Chapter {
  name: string;
  page: number;
}

interface FileData {
  id: string;
  name: string;
  url: string;
  category: string;
  chapters?: Chapter[];
  description?: string;
  cover_image_url?: string;
}

interface FileDisplayProps {
  category?: string;
  files?: FileData[];
}

const db = getFirestore(app);

const FileDisplay: React.FC<FileDisplayProps> = ({ category, files: propFiles }) => {
  const { files: hookFiles = [], loading, error, refetch } = usePDFFiles(category);
  const [selectedFile, setSelectedFile] = useState<FileData | null>(null);
  
  const rawFiles = propFiles || hookFiles;
  const files = Array.isArray(rawFiles) ? rawFiles : [];

  const handleView = async (file: FileData) => {
    try {
      const fileId = file.id || 'unknown_file';
      const viewCountRef = doc(db, 'view_counts', fileId);
      await setDoc(viewCountRef, {
        count: increment(1),
        last_viewed: new Date().toISOString(),
        name: file.name
      }, { merge: true });
    } catch (error) {
      console.error('Failed to track view:', error);
    }
    setSelectedFile(file);
  };

  const handleDownload = async (file: any) => {
    try {
      const response = await fetch(file.url);
      if (!response.ok) throw new Error('Failed to fetch file');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      link.target = '_blank';
      link.click();
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'מקרא': return 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border-green-200 dark:border-green-800';
      case 'הלכה': return 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      case 'מדרש': return 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'מדרש ואגדה': return 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800';
      default: return 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  if (selectedFile) {
    return (
      <div className="relative">
        <div className="fixed top-20 right-4 z-50">
          <Button 
            onClick={() => setSelectedFile(null)}
            className="elegant-shadow bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-3 py-1.5 text-sm"
            variant="outline"
          >
            <ArrowRight className="h-3 w-3 ml-1" />
            חזור
          </Button>
        </div>
        <div className="pt-4">
          <BookViewer 
            fileId={selectedFile.id}
            fileName={selectedFile.name}
            fileUrl={selectedFile.url}
            chapters={Array.isArray(selectedFile.chapters) ? selectedFile.chapters : []}
            onClose={() => setSelectedFile(null)}
          />
        </div>
      </div>
    );
  }

  if (loading && !propFiles) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400">
          <FileText className="h-5 w-5 animate-pulse" />
          <span className="font-medium">טוען קבצים...</span>
        </div>
      </div>
    );
  }

  if (error && !propFiles) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center gap-2 text-red-600 dark:text-red-400">
          <FileText className="h-5 w-5" />
          <span className="font-medium">{error}</span>
        </div>
        <Button onClick={refetch} className="mt-4" variant="outline">
          נסה שוב
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {files.length === 0 ? (
        <Card className="elegant-shadow border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
          <CardContent className="p-8 text-center">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 font-medium">אין קבצים זמינים בקטגוריה זו</p>
            {refetch && (
              <Button onClick={refetch} className="mt-4" variant="outline" size="sm">
                רענן
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {files.map((file) => (
            <Card key={file.id} className="group hover:elegant-shadow-lg transition-all duration-300 border-0 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm overflow-hidden">
              {file.cover_image_url && (
                <div className="aspect-[4/3] overflow-hidden">
                  <img 
                    src={file.cover_image_url} 
                    alt={`כריכה של ${file.name}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                </div>
              )}
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-4">
                  <div className="flex justify-between items-start gap-4">
                    <CardTitle className="text-lg text-gray-900 dark:text-white group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors font-semibold tracking-tight flex-1">
                      {file.name}
                    </CardTitle>
                    <Badge className={`${getCategoryColor(file.category)} border font-medium text-xs flex-shrink-0`}>
                      {file.category}
                    </Badge>
                  </div>
                  {file.description && (
                    <div className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm whitespace-pre-wrap w-full">
                      {file.description}
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex gap-2">
                  <Button 
                    onClick={() => handleView(file)}
                    className="flex-1 flex items-center gap-2 bg-gray-900 hover:bg-gray-800 dark:bg-gray-700 dark:hover:bg-gray-600 text-white elegant-shadow hover:elegant-shadow-lg transition-all text-sm"
                  >
                    <Eye className="h-4 w-4" />
                    צפה
                  </Button>
                  <Button 
                    onClick={() => handleDownload(file)}
                    variant="outline"
                    className="flex items-center gap-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 elegant-shadow hover:elegant-shadow-lg transition-all text-sm"
                  >
                    <Download className="h-4 w-4" />
                    הורד
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileDisplay;
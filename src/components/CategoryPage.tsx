import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AppLayout from '@/components/AppLayout';
import FileDisplay from '@/components/FileDisplay';
import DynamicTextDisplay from '@/components/DynamicTextDisplay';
import { usePDFFiles } from '@/hooks/usePDFFiles';
import { useCategories, Category } from '@/hooks/useCategories';
import { Card, CardContent } from '@/components/ui/card';

const CategoryPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const { getCategoryBySlug, loading: categoriesLoading, error: categoriesError } = useCategories();
  const [category, setCategory] = useState<Category | null>(null);
  
  const { files, loading: filesLoading } = usePDFFiles(categorySlug);

  useEffect(() => {
    if (categorySlug && !categoriesLoading) {
      const foundCategory = getCategoryBySlug(categorySlug);
      setCategory(foundCategory || null);
    }
  }, [categorySlug, getCategoryBySlug, categoriesLoading]);

  const loading = categoriesLoading || filesLoading;
  const error = categoriesError || (!category && !loading ? 'קטגוריה לא נמצאה' : null);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-64">
          <div className="text-lg hebrew-text">טוען...</div>
        </div>
      </AppLayout>
    );
  }

  if (error || !category) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-64">
          <Card className="max-w-md">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold mb-2 hebrew-text">עמוד לא נמצא</h2>
              <p className="text-muted-foreground hebrew-text">
                {error || 'הקטגוריה המבוקשת לא נמצאה'}
              </p>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 hebrew-text">{category.name}</h1>
          {category.description && (
            <p className="text-lg text-muted-foreground hebrew-text max-w-2xl mx-auto">
              {category.description}
            </p>
          )}
        </div>
        
        <div className="mb-8">
          <DynamicTextDisplay section={categorySlug || ''} />
        </div>
        
        {filesLoading ? (
          <div className="flex justify-center items-center min-h-32">
            <div className="text-lg hebrew-text">טוען קבצים...</div>
          </div>
        ) : (
          <FileDisplay files={files} />
        )}
      </div>
    </AppLayout>
  );
};

export default CategoryPage;
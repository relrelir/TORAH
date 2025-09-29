import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import AppLayout from '@/components/AppLayout';
import FileDisplay from '@/components/FileDisplay';
import DynamicTextDisplay from '@/components/DynamicTextDisplay';
import { usePDFFiles } from '@/hooks/usePDFFiles';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
}

const CategoryPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Use the categorySlug to fetch PDF files
  const { files, loading: filesLoading } = usePDFFiles(categorySlug);

  useEffect(() => {
    if (categorySlug) {
      fetchCategory();
    }
  }, [categorySlug]);

  const fetchCategory = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data: categoryData, error: categoryError } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', categorySlug)
        .eq('is_active', true)
        .single();

      if (categoryError) {
        console.error('Error fetching category:', categoryError);
        setError('קטגוריה לא נמצאה');
        return;
      }
      
      setCategory(categoryData);
    } catch (err) {
      console.error('Error in fetchCategory:', err);
      setError('שגיאה בטעינת הקטגוריה');
    } finally {
      setLoading(false);
    }
  };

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
        
        {/* Dynamic texts for category */}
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
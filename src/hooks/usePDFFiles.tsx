import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';
import { useCategories } from '@/hooks/useCategories';

interface PDFFile {
  id: string;
  name: string;
  description?: string;
  category: string;
  url: string;
  chapters?: Array<{ name: string; page: number }>;
  created_at: string;
  is_active: boolean;
  sort_order?: number;
  cover_image_url?: string;
}

interface UsePDFFilesReturn {
  files: PDFFile[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const usePDFFiles = (categorySlug?: string): UsePDFFilesReturn => {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { categories = [] } = useCategories();

  const fetchFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let query = supabase
        .from('files')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true, nullsLast: true })
        .order('created_at', { ascending: false });

      if (categorySlug && categorySlug.trim() !== '') {
        const safeCategories = Array.isArray(categories) ? categories : [];
        const category = safeCategories.find(cat => cat.slug === categorySlug);
        if (category) {
          query = query.eq('category', category.name);
        } else {
          setFiles([]);
          setLoading(false);
          return;
        }
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        if (fetchError.code === 'PGRST116' || fetchError.message.includes('does not exist')) {
          console.log('Files table does not exist, using empty array');
          setFiles([]);
          return;
        }
        throw fetchError;
      }
      
      const safeData = Array.isArray(data) ? data : [];
      const processedFiles = safeData.map(file => ({
        ...file,
        chapters: file.chapters ? (Array.isArray(file.chapters) ? file.chapters : JSON.parse(file.chapters)) : []
      }));
      
      setFiles(processedFiles);
    } catch (err) {
      console.log('Files not available, using empty array');
      setFiles([]);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const safeCategories = Array.isArray(categories) ? categories : [];
    if (safeCategories.length > 0 || !categorySlug) {
      fetchFiles();
    }
  }, [categorySlug, categories]);

  return {
    files: Array.isArray(files) ? files : [],
    loading,
    error,
    refetch: fetchFiles
  };
};

export default usePDFFiles;
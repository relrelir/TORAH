import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          console.log('Categories table does not exist, using empty array');
          setCategories([]);
          return;
        }
        throw error;
      }
      
      // Ensure data is always an array
      const safeData = Array.isArray(data) ? data : [];
      setCategories(safeData);
    } catch (err: any) {
      console.log('Categories not available, using empty array');
      setCategories([]);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const getCategoryBySlug = useCallback((slug: string) => {
    const safeCategories = Array.isArray(categories) ? categories : [];
    return safeCategories.find(cat => cat.slug === slug);
  }, [categories]);

  const getActiveCategories = useCallback(() => {
    const safeCategories = Array.isArray(categories) ? categories : [];
    return safeCategories.filter(cat => cat.is_active);
  }, [categories]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  return {
    categories: Array.isArray(categories) ? categories : [],
    loading,
    error,
    fetchCategories,
    getCategoryBySlug,
    getActiveCategories
  };
};
import { useState, useEffect, useCallback } from 'react';
import { getFirestore, collection, getDocs, orderBy, query } from 'firebase/firestore';
import { app } from '@/lib/firebase';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

const db = getFirestore(app);

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const categoriesCollection = collection(db, 'categories');
      const q = query(categoriesCollection, orderBy('name', 'asc'));
      const querySnapshot = await getDocs(q);
      
      const categoriesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Category[];

      setCategories(categoriesData);
    } catch (err: any) {
      console.error("Error fetching categories from Firestore:", err);
      setCategories([]);
      setError("Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  const getCategoryBySlug = useCallback((slug: string) => {
    return categories.find(cat => cat.slug === slug);
  }, [categories]);

  const getActiveCategories = useCallback(() => {
    return categories.filter(cat => cat.is_active);
  }, [categories]);



  return {
    categories,
    loading,
    error,
    fetchCategories,
    getCategoryBySlug,
    getActiveCategories
  };
};
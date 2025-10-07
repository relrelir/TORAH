import { useState, useEffect, useCallback } from 'react';
import { getFirestore, collection, getDocs, query, where, orderBy, QueryConstraint } from 'firebase/firestore';
import { app } from '@/lib/firebase';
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

const db = getFirestore(app);

export const usePDFFiles = (categorySlug?: string): UsePDFFilesReturn => {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { categories = [], loading: categoriesLoading } = useCategories();

  const fetchFiles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const filesCollection = collection(db, 'files');
      const constraints: QueryConstraint[] = [
        where('is_active', '==', true),
        orderBy('sort_order', 'asc')
      ];

      if (categorySlug && categorySlug.trim() !== '') {
        const category = categories.find(cat => cat.slug === categorySlug);

        if (category) {
          constraints.push(where('category', '==', category.id));
        } else {
          setFiles([]);
          setLoading(false);
          return;
        }
      }

      const q = query(filesCollection, ...constraints);
      const querySnapshot = await getDocs(q);

      const filesData = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          chapters: data.chapters ? (Array.isArray(data.chapters) ? data.chapters : JSON.parse(data.chapters)) : []
        } as PDFFile;
      });

      setFiles(filesData);
    } catch (err: any) {
      console.error("Error fetching files from Firestore:", err);
      setFiles([]);
      setError("Failed to load files.");
      toast({
        title: "Error",
        description: "Could not fetch PDF files.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [categorySlug, categories, toast]);

  useEffect(() => {
    if (categoriesLoading) {
      return; // Wait for categories to be loaded
    }
    fetchFiles();
  }, [categorySlug, categories, categoriesLoading, fetchFiles]);

  return {
    files,
    loading,
    error,
    refetch: fetchFiles,
  };
};

export default usePDFFiles;
import { useState, useEffect, useCallback } from 'react';
import { getFirestore, collection, getDocs, doc, getDoc, query, where, orderBy } from 'firebase/firestore';
import { app } from '@/lib/firebase';

interface Page {
  id: string;
  file_id: string;
  page_number: number;
  content?: string;
  image_url?: string;
  chapter_name?: string;
  url?: string;
  created_at: string;
}

interface Chapter {
  name: string;
  page: number;
}

const db = getFirestore(app);

export const usePagesData = (fileId: string) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPages = useCallback(async () => {
    if (!fileId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const pagesCollection = collection(db, 'pages');
      const q = query(pagesCollection, where('file_id', '==', fileId), orderBy('page_number'));
      const pagesSnapshot = await getDocs(q);
      const pagesData = pagesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Page[];

      const fileDocRef = doc(db, 'files', fileId);
      const fileDoc = await getDoc(fileDocRef);
      
      let fetchedChapters: Chapter[] = [];
      if (fileDoc.exists()) {
        const fileData = fileDoc.data();
        if (fileData.chapters) {
          try {
            fetchedChapters = typeof fileData.chapters === 'string' 
              ? JSON.parse(fileData.chapters)
              : fileData.chapters;
          } catch (e) {
            console.warn('Could not parse chapters:', e);
          }
        }
      } else {
        console.warn('Could not fetch file chapters: File document does not exist.');
      }
      setChapters(fetchedChapters);

      const pagesWithChapters = pagesData.map(page => {
        const matchingChapter = fetchedChapters.find(ch => ch.page === page.page_number);
        return {
          ...page,
          chapter_name: matchingChapter?.name || page.chapter_name
        };
      });

      setPages(pagesWithChapters);
    } catch (err) {
      console.error('Error fetching pages:', err);
      setError(err instanceof Error ? err.message : 'Failed to load pages');
    } finally {
      setLoading(false);
    }
  }, [fileId]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  return { pages, chapters, loading, error, refetch: fetchPages };
};
import { useState, useEffect, useCallback } from 'react';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';
import { app } from '@/lib/firebase';

export interface WebsiteContent {
  id: string;
  page_slug: string;
  content_key: string;
  hebrew_content: string | null;
  updated_at: string;
}

const db = getFirestore(app);

export const useWebsiteContent = (pageSlug: string) => {
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const contentCollection = collection(db, 'website_content');
      const q = query(contentCollection, where('page_slug', '==', pageSlug));
      const querySnapshot = await getDocs(q);

      const contentMap: Record<string, string> = {};
      querySnapshot.forEach((doc) => {
        const item = doc.data() as Omit<WebsiteContent, 'id'>;
        contentMap[item.content_key] = item.hebrew_content || '';
      });

      setContent(contentMap);
    } catch (err) {
      console.error("Error fetching website content from Firestore:", err);
      setContent({});
      setError("Failed to load content.");
    } finally {
      setLoading(false);
    }
  }, [pageSlug]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const getContent = useCallback((key: string, fallback: string = '') => {
    return content[key] || fallback;
  }, [content]);

  return { content, loading, error, getContent, fetchContent };
};
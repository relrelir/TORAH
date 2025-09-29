import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export interface WebsiteContent {
  id: string;
  page_slug: string;
  content_key: string;
  hebrew_content: string | null;
  updated_at: string;
}

export const useWebsiteContent = (pageSlug: string) => {
  const [content, setContent] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContent = useCallback(async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('website_content')
        .select('*')
        .eq('page_slug', pageSlug);

      if (error) {
        // Handle missing table gracefully
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          console.log('Website content table does not exist, using empty content');
          setContent({});
          return;
        }
        throw error;
      }

      const contentMap: Record<string, string> = {};
      data?.forEach((item) => {
        contentMap[item.content_key] = item.hebrew_content || '';
      });

      setContent(contentMap);
    } catch (err) {
      console.log('Website content not available, using empty content');
      setContent({});
      setError(null); // Don't show error to user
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
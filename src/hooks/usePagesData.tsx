import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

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

interface FileWithChapters {
  id: string;
  chapters?: any;
}

export const usePagesData = (fileId: string) => {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPages = async () => {
    if (!fileId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Fetch pages from pages table
      const { data: pagesData, error: pagesError } = await supabase
        .from('pages')
        .select('*')
        .eq('file_id', fileId)
        .order('page_number');

      if (pagesError) {
        throw pagesError;
      }

      // Fetch chapters from files table
      const { data: fileData, error: fileError } = await supabase
        .from('files')
        .select('id, chapters')
        .eq('id', fileId)
        .single();

      if (fileError) {
        console.warn('Could not fetch file chapters:', fileError);
      }

      let chapters: Array<{name: string; page: number}> = [];
      if (fileData?.chapters) {
        try {
          chapters = typeof fileData.chapters === 'string' 
            ? JSON.parse(fileData.chapters)
            : fileData.chapters;
        } catch (e) {
          console.warn('Could not parse chapters:', e);
        }
      }

      // Merge chapter names into pages based on page numbers
      const pagesWithChapters = (pagesData || []).map(page => {
        const matchingChapter = chapters.find(ch => ch.page === page.page_number);
        return {
          ...page,
          chapter_name: matchingChapter?.name || page.chapter_name
        };
      });

      console.log('Loaded chapters from files table:', chapters);
      console.log('Pages with chapters:', pagesWithChapters);

      setPages(pagesWithChapters);
    } catch (err) {
      console.error('Error fetching pages:', err);
      setError(err instanceof Error ? err.message : 'Failed to load pages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, [fileId]);

  return { pages, loading, error, refetch: fetchPages };
};
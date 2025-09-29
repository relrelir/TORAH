import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Database } from '@/types/database';

type SiteText = Database['public']['Tables']['site_texts']['Row'];
type SiteTextInsert = Database['public']['Tables']['site_texts']['Insert'];
type SiteTextUpdate = Database['public']['Tables']['site_texts']['Update'];

export const useSiteTexts = () => {
  const [texts, setTexts] = useState<SiteText[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTexts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('site_texts')
        .select('*')
        .order('key', { ascending: true });

      if (error) {
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          console.log('Site texts table does not exist, using empty array');
          setTexts([]);
          return;
        }
        throw error;
      }
      setTexts(data || []);
    } catch (err) {
      console.log('Site texts not available, using empty array');
      setTexts([]);
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const getText = (key: string, lang: string = 'he'): string => {
    const text = texts.find(t => t.key === key && t.lang === lang);
    return text?.value || key;
  };

  const getTextWithFormatting = (key: string, lang: string = 'he') => {
    const text = texts.find(t => t.key === key && t.lang === lang);
    return {
      value: text?.value || key,
      textAlign: text?.text_align || 'right',
      fontSize: text?.font_size || '16px',
      isBold: text?.is_bold || false,
      isItalic: text?.is_italic || false,
      isUnderline: text?.is_underline || false
    };
  };

  const updateText = async (key: string, lang: string, value: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('manage-site-texts', {
        body: {
          action: 'upsert',
          updates: [{ key, lang, value }]
        }
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      
      await fetchTexts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update text');
      throw err;
    }
  };

  const updateMultipleTexts = async (updates: { 
    key: string; 
    lang: string; 
    value: string;
    text_align?: 'left' | 'center' | 'right';
    font_size?: string;
    is_bold?: boolean;
    is_italic?: boolean;
    is_underline?: boolean;
  }[]) => {
    try {
      const { data, error } = await supabase.functions.invoke('manage-site-texts', {
        body: {
          action: 'upsert',
          updates
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }
      
      if (data?.error) {
        console.error('Function returned error:', data.error);
        throw new Error(data.error);
      }
      
      await fetchTexts();
    } catch (err) {
      console.error('Update error:', err);
      setError(err instanceof Error ? err.message : 'Failed to update texts');
      throw err;
    }
  };

  const deleteTexts = async (keys: string[]) => {
    try {
      const { data, error } = await supabase.functions.invoke('manage-site-texts', {
        body: {
          action: 'delete',
          deleteKeys: keys
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }
      
      if (data?.error) {
        console.error('Function returned error:', data.error);
        throw new Error(data.error);
      }
      
      await fetchTexts();
    } catch (err) {
      console.error('Delete error:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete texts');
      throw err;
    }
  };

  useEffect(() => {
    fetchTexts();
  }, []);

  return {
    texts,
    loading,
    error,
    getText,
    getTextWithFormatting,
    updateText,
    updateMultipleTexts,
    deleteTexts,
    refetch: fetchTexts
  };
};
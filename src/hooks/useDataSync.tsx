import { useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';

export const useDataSync = () => {
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncing, setSyncing] = useState(false);

  const clearBrowserCache = useCallback(() => {
    try {
      // Clear localStorage
      localStorage.clear();
      
      // Clear sessionStorage
      sessionStorage.clear();
      
      // Force reload from server
      window.location.reload();
    } catch (error) {
      // Silent error handling
    }
  }, []);

  const syncData = useCallback(async () => {
    setSyncing(true);
    try {
      // Force refresh all data sources
      const promises = [
        supabase.from('categories').select('*'),
        supabase.from('navigation_tabs').select('*'),
        supabase.from('files').select('*'),
        supabase.from('website_content').select('*')
      ];
      
      await Promise.all(promises);
      setLastSync(new Date());
      
      // Clear any cached data
      clearBrowserCache();
    } catch (error) {
      // Silent error handling
    } finally {
      setSyncing(false);
    }
  }, [clearBrowserCache]);

  return {
    lastSync,
    syncing,
    syncData,
    clearBrowserCache
  };
};
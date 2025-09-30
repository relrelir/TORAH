import { useState, useCallback } from 'react';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { app } from '@/lib/firebase';

const db = getFirestore(app);

export const useDataSync = () => {
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncing, setSyncing] = useState(false);

  const clearBrowserCache = useCallback(() => {
    try {
      localStorage.clear();
      sessionStorage.clear();
      window.location.reload();
    } catch (error) {
      console.error("Failed to clear browser cache:", error);
    }
  }, []);

  const syncData = useCallback(async () => {
    setSyncing(true);
    try {
      const collections = ['categories', 'navigation_tabs', 'files', 'website_content'];
      const promises = collections.map(col => getDocs(collection(db, col)));
      
      await Promise.all(promises);
      setLastSync(new Date());
      
      clearBrowserCache();
    } catch (error) {
      console.error("Failed to sync data from Firestore:", error);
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
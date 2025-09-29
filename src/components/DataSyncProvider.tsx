import React, { createContext, useContext, useEffect } from 'react';
import { useDataSync } from '@/hooks/useDataSync';
import { useCategories } from '@/hooks/useCategories';
import { useNavigationTabs } from '@/hooks/useNavigationTabs';

interface DataSyncContextType {
  lastSync: Date | null;
  syncing: boolean;
  syncData: () => Promise<void>;
  clearBrowserCache: () => void;
}

const DataSyncContext = createContext<DataSyncContextType | undefined>(undefined);

export const useDataSyncContext = () => {
  const context = useContext(DataSyncContext);
  if (!context) {
    throw new Error('useDataSyncContext must be used within DataSyncProvider');
  }
  return context;
};

interface DataSyncProviderProps {
  children: React.ReactNode;
}

export const DataSyncProvider: React.FC<DataSyncProviderProps> = ({ children }) => {
  const { lastSync, syncing, syncData, clearBrowserCache } = useDataSync();
  const { fetchCategories } = useCategories();
  const { fetchTabs } = useNavigationTabs();

  // Auto-sync on mount to ensure fresh data
  useEffect(() => {
    const performInitialSync = async () => {
      try {
        await Promise.all([
          fetchCategories(),
          fetchTabs()
        ]);
      } catch (error) {
        // Silent error handling to prevent console.log issues
      }
    };

    performInitialSync();
  }, [fetchCategories, fetchTabs]);

  return (
    <DataSyncContext.Provider value={{
      lastSync,
      syncing,
      syncData,
      clearBrowserCache
    }}>
      {children}
    </DataSyncContext.Provider>
  );
};
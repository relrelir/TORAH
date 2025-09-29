import { useState, useEffect, useCallback } from 'react';

export interface NavigationTab {
  id: string;
  name: string;
  path: string;
  category_slug: string;
  order_index: number;
  is_active: boolean;
  is_file_tab: boolean;
  created_at: string;
}

export const useNavigationTabs = () => {
  const [tabs, setTabs] = useState<NavigationTab[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTabs = useCallback(async () => {
    setTabs([]);
    setLoading(false);
    setError(null);
  }, []);

  const updateTabName = async (id: string, newName: string) => {
    return Promise.resolve();
  };

  const getTabBySlug = useCallback((slug: string) => {
    return undefined;
  }, []);

  const getActiveTabs = useCallback(() => {
    const safeTabs = Array.isArray(tabs) ? tabs : [];
    return safeTabs.filter(tab => tab.is_active);
  }, [tabs]);

  useEffect(() => {
    fetchTabs();
  }, [fetchTabs]);

  return {
    tabs: Array.isArray(tabs) ? tabs : [],
    loading,
    error,
    fetchTabs,
    updateTabName,
    getTabBySlug,
    getActiveTabs
  };
};
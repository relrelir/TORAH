import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  where, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  writeBatch,
  onSnapshot
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

export interface SiteText {
  id: string;
  key: string;
  lang: string;
  value: string;
  text_align?: 'left' | 'center' | 'right';
  font_size?: string;
  is_bold?: boolean;
  is_italic?: boolean;
  is_underline?: boolean;
}


const siteTextsCollection = collection(db, 'site_texts');

export const useSiteTexts = () => {
  const [texts, setTexts] = useState<SiteText[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const q = query(siteTextsCollection, orderBy('key', 'asc'));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const textsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SiteText));
      setTexts(textsData);
      setError(null);
      setLoading(false);
    }, (err) => {
      console.error("Firestore onSnapshot error:", err);
      setError("Failed to load site texts in real-time.");
      setTexts([]);
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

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
      const existingText = texts.find(t => t.key === key && t.lang === lang);
      if (existingText) {
        const textDoc = doc(db, 'site_texts', existingText.id);
        await updateDoc(textDoc, { value });
      } else {
        await addDoc(siteTextsCollection, { key, lang, value });
      }
    } catch (err) {
      console.error('Failed to update text:', err);
      setError(err instanceof Error ? err.message : 'Failed to update text');
      throw err;
    }
  };

  const updateMultipleTexts = async (updates: Partial<SiteText> & { key: string; lang: string }[]) => {
    const batch = writeBatch(db);
    try {
        for (const update of updates) {
            const existingText = texts.find(t => t.key === update.key && t.lang === update.lang);
            if (existingText) {
                const docRef = doc(db, 'site_texts', existingText.id);
                batch.update(docRef, update as { [key: string]: any });
            } else {
                const newDocRef = doc(siteTextsCollection);
                batch.set(newDocRef, update);
            }
        }
        await batch.commit();
    } catch (err) {
        console.error('Failed to update multiple texts:', err);
        setError(err instanceof Error ? err.message : 'Failed to update texts');
        throw err;
    }
  };

  const deleteTexts = async (keys: string[]) => {
    const batch = writeBatch(db);
    try {
        const textsToDelete = texts.filter(t => keys.includes(t.key));
        if (textsToDelete.length === 0) return;

        textsToDelete.forEach(text => {
            const docRef = doc(db, 'site_texts', text.id);
            batch.delete(docRef);
        });
        
        await batch.commit();
    } catch (err) {
        console.error('Failed to delete texts:', err);
        setError(err instanceof Error ? err.message : 'Failed to delete texts');
        throw err;
    }
  };

  return {
    texts,
    loading,
    error,
    getText,
    getTextWithFormatting,
    updateText,
    updateMultipleTexts,
    deleteTexts
  };
};
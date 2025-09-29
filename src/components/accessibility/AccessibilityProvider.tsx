import React, { createContext, useContext, useState, useEffect } from 'react';

interface AccessibilityContextType {
  fontSize: number;
  darkMode: boolean;
  reducedMotion: boolean;
  screenReader: boolean;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  resetFontSize: () => void;
  toggleDarkMode: () => void;
  toggleReducedMotion: () => void;
  announceToScreenReader: (message: string) => void;
}

const defaultContext: AccessibilityContextType = {
  fontSize: 16,
  darkMode: false,
  reducedMotion: false,
  screenReader: false,
  increaseFontSize: () => {},
  decreaseFontSize: () => {},
  resetFontSize: () => {},
  toggleDarkMode: () => {},
  toggleReducedMotion: () => {},
  announceToScreenReader: () => {},
};

const AccessibilityContext = createContext<AccessibilityContextType>(defaultContext);

export const useAccessibility = () => {
  try {
    const context = useContext(AccessibilityContext);
    return context || defaultContext;
  } catch (error) {
    console.warn('Error accessing AccessibilityContext:', error);
    return defaultContext;
  }
};

interface AccessibilityProviderProps {
  children: React.ReactNode;
}

export const AccessibilityProvider: React.FC<AccessibilityProviderProps> = ({ children }) => {
  const [fontSize, setFontSize] = useState(16);
  const [darkMode, setDarkMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    // Add WCAG compliance styles
    const style = document.createElement('style');
    style.textContent = `
      /* WCAG 2.1 AA Compliance */
      :focus {
        outline: 2px solid #005fcc;
        outline-offset: 2px;
      }
      
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      }
      
      @media (prefers-contrast: high) {
        :focus {
          outline: 3px solid currentColor;
        }
      }
    `;
    document.head.appendChild(style);
  }, []);

  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return;
    
    try {
      const savedFontSize = localStorage.getItem('accessibility-font-size');
      const savedDarkMode = localStorage.getItem('accessibility-dark-mode');
      const savedReducedMotion = localStorage.getItem('accessibility-reduced-motion');
      
      if (savedFontSize) {
        const parsedSize = parseInt(savedFontSize);
        if (!isNaN(parsedSize)) setFontSize(parsedSize);
      }
      if (savedDarkMode) setDarkMode(savedDarkMode === 'true');
      if (savedReducedMotion) setReducedMotion(savedReducedMotion === 'true');
      
      const detectScreenReader = () => {
        try {
          const isScreenReader = window.navigator.userAgent.includes('NVDA') ||
                               window.navigator.userAgent.includes('JAWS') ||
                               !!window.speechSynthesis;
          setScreenReader(isScreenReader);
        } catch (error) {
          console.warn('Error detecting screen reader:', error);
        }
      };
      
      detectScreenReader();
    } catch (error) {
      console.warn('Error loading accessibility settings:', error);
    }
  }, [isClient]);

  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return;
    
    try {
      document.documentElement.style.fontSize = `${fontSize}px`;
      localStorage.setItem('accessibility-font-size', fontSize.toString());
    } catch (error) {
      console.warn('Error saving font size:', error);
    }
  }, [fontSize, isClient]);

  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return;
    
    try {
      if (darkMode) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('accessibility-dark-mode', darkMode.toString());
    } catch (error) {
      console.warn('Error saving dark mode:', error);
    }
  }, [darkMode, isClient]);

  useEffect(() => {
    if (!isClient || typeof window === 'undefined') return;
    
    try {
      if (reducedMotion) {
        document.documentElement.classList.add('reduce-motion');
      } else {
        document.documentElement.classList.remove('reduce-motion');
      }
      localStorage.setItem('accessibility-reduced-motion', reducedMotion.toString());
    } catch (error) {
      console.warn('Error saving reduced motion:', error);
    }
  }, [reducedMotion, isClient]);

  const increaseFontSize = () => {
    setFontSize(prev => Math.min(prev + 2, 24));
  };

  const decreaseFontSize = () => {
    setFontSize(prev => Math.max(prev - 2, 12));
  };

  const resetFontSize = () => {
    setFontSize(16);
  };

  const toggleDarkMode = () => {
    setDarkMode(prev => !prev);
  };

  const toggleReducedMotion = () => {
    setReducedMotion(prev => !prev);
  };

  const announceToScreenReader = (message: string) => {
    if (!isClient || typeof window === 'undefined') return;
    
    try {
      const announcement = document.createElement('div');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = message;
      document.body.appendChild(announcement);
      
      setTimeout(() => {
        if (document.body.contains(announcement)) {
          document.body.removeChild(announcement);
        }
      }, 1000);
    } catch (error) {
      console.warn('Error announcing to screen reader:', error);
    }
  };

  const value = {
    fontSize,
    darkMode,
    reducedMotion,
    screenReader,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    toggleDarkMode,
    toggleReducedMotion,
    announceToScreenReader,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};
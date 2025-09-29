import React, { useEffect } from 'react';
import { useAccessibility } from './AccessibilityProvider';

interface KeyboardNavigationProps {
  children: React.ReactNode;
}

export const KeyboardNavigation: React.FC<KeyboardNavigationProps> = ({ children }) => {
  const { announceToScreenReader } = useAccessibility();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Skip to main content with Alt+M
      if (event.altKey && event.key === 'm') {
        event.preventDefault();
        const mainContent = document.getElementById('main-content');
        if (mainContent) {
          mainContent.focus();
          announceToScreenReader('עבר לתוכן הראשי');
        }
      }
      
      // Skip to navigation with Alt+N
      if (event.altKey && event.key === 'n') {
        event.preventDefault();
        const nav = document.querySelector('[role="navigation"]') as HTMLElement;
        if (nav) {
          const firstLink = nav.querySelector('a, button') as HTMLElement;
          if (firstLink) {
            firstLink.focus();
            announceToScreenReader('עבר לתפריט הניווט');
          }
        }
      }
      
      // Accessibility toolbar with Alt+A
      if (event.altKey && event.key === 'a') {
        event.preventDefault();
        const accessibilityButton = document.querySelector('[aria-label*="נגישות"]') as HTMLElement;
        if (accessibilityButton) {
          accessibilityButton.click();
          announceToScreenReader('פתח כלי נגישות');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [announceToScreenReader]);

  return <>{children}</>;
};

export default KeyboardNavigation;
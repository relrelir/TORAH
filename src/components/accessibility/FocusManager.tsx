import React, { useEffect, useRef } from 'react';

interface FocusManagerProps {
  children: React.ReactNode;
}

export const FocusManager: React.FC<FocusManagerProps> = ({ children }) => {
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    // Store the currently focused element when component mounts
    lastFocusedElement.current = document.activeElement as HTMLElement;

    // Add focus visible styles for keyboard navigation
    const addFocusStyles = () => {
      const style = document.createElement('style');
      style.textContent = `
        .focus-visible {
          outline: 2px solid hsl(var(--ring));
          outline-offset: 2px;
          border-radius: 4px;
        }
        
        .focus-visible:focus {
          outline: 2px solid hsl(var(--ring));
          outline-offset: 2px;
        }
        
        /* High contrast focus indicators */
        @media (prefers-contrast: high) {
          .focus-visible:focus {
            outline: 3px solid currentColor;
            outline-offset: 3px;
          }
        }
      `;
      document.head.appendChild(style);
    };

    addFocusStyles();

    // Trap focus within modals and dialogs
    const handleFocusTrap = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;

      const modal = document.querySelector('[role="dialog"], [role="alertdialog"]');
      if (!modal) return;

      const focusableElements = modal.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleFocusTrap);
    return () => document.removeEventListener('keydown', handleFocusTrap);
  }, []);

  return <>{children}</>;
};

export default FocusManager;
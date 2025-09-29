import { useEffect } from 'react';

interface UseKeyboardNavigationProps {
  onPrevPage: () => void;
  onNextPage: () => void;
  canGoPrev: boolean;
  canGoNext: boolean;
  isEnabled?: boolean;
}

export const useKeyboardNavigation = ({
  onPrevPage,
  onNextPage,
  canGoPrev,
  canGoNext,
  isEnabled = true
}: UseKeyboardNavigationProps) => {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input field
      if (event.target instanceof HTMLInputElement || 
          event.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          // Left arrow = forward in Hebrew (next page)
          if (canGoNext) {
            event.preventDefault();
            onNextPage();
          }
          break;
        case 'ArrowRight':
          // Right arrow = backward in Hebrew (previous page)
          if (canGoPrev) {
            event.preventDefault();
            onPrevPage();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onPrevPage, onNextPage, canGoPrev, canGoNext, isEnabled]);
};

export default useKeyboardNavigation;
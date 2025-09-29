import React from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useAccessibility } from './AccessibilityProvider';
import { ZoomIn, ZoomOut, RotateCcw, Moon, Sun, Pause } from 'lucide-react';

interface AccessibilityToolbarProps {
  isVisible: boolean;
  onToggle: () => void;
}

export const AccessibilityToolbar: React.FC<AccessibilityToolbarProps> = ({ isVisible, onToggle }) => {
  const {
    fontSize,
    darkMode,
    reducedMotion,
    increaseFontSize,
    decreaseFontSize,
    resetFontSize,
    toggleDarkMode,
    toggleReducedMotion,
    announceToScreenReader
  } = useAccessibility();

  const handleFontIncrease = () => {
    increaseFontSize();
    announceToScreenReader('גודל הטקסט הוגדל');
  };

  const handleFontDecrease = () => {
    decreaseFontSize();
    announceToScreenReader('גודל הטקסט הוקטן');
  };

  const handleFontReset = () => {
    resetFontSize();
    announceToScreenReader('גודל הטקסט אופס');
  };

  const handleDarkModeToggle = () => {
    toggleDarkMode();
    announceToScreenReader(darkMode ? 'מצב כהה בוטל' : 'מצב כהה הופעל');
  };

  const handleMotionToggle = () => {
    toggleReducedMotion();
    announceToScreenReader(reducedMotion ? 'הפחתת תנועה בוטלה' : 'הפחתת תנועה הופעלה');
  };

  if (!isVisible) {
    return (
      <Button
        onClick={onToggle}
        className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm px-2 sm:px-3 py-1 sm:py-2 h-auto"
        size="sm"
        aria-label="פתח כלי נגישות"
      >
        נגישות
      </Button>
    );
  }

  return (
    <Card className="fixed top-12 sm:top-16 left-2 sm:left-4 right-2 sm:right-auto sm:w-64 z-50 p-3 sm:p-4 bg-card border shadow-lg" dir="rtl">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-sm">כלי נגישות</h3>
          <Button
            onClick={onToggle}
            variant="ghost"
            size="sm"
            className="p-1 h-auto"
            aria-label="סגור כלי נגישות"
          >
            ×
          </Button>
        </div>
        
        <div className="grid grid-cols-3 gap-1">
          <Button
            onClick={handleFontIncrease}
            size="sm"
            variant="outline"
            className="p-2 h-auto"
            aria-label="הגדל טקסט"
            title="הגדל טקסט"
          >
            <ZoomIn className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
          <Button
            onClick={handleFontDecrease}
            size="sm"
            variant="outline"
            className="p-2 h-auto"
            aria-label="הקטן טקסט"
            title="הקטן טקסט"
          >
            <ZoomOut className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
          <Button
            onClick={handleFontReset}
            size="sm"
            variant="outline"
            className="p-2 h-auto"
            aria-label="אפס גודל טקסט"
            title="אפס גודל טקסט"
          >
            <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4" />
          </Button>
        </div>
        
        <Button
          onClick={handleDarkModeToggle}
          size="sm"
          variant={darkMode ? "default" : "outline"}
          className="justify-start text-xs sm:text-sm py-2 h-auto"
          aria-label={darkMode ? "בטל מצב כהה" : "הפעל מצב כהה"}
        >
          {darkMode ? <Sun className="h-3 w-3 sm:h-4 sm:w-4 ml-2" /> : <Moon className="h-3 w-3 sm:h-4 sm:w-4 ml-2" />}
          מצב כהה
        </Button>
        
        <Button
          onClick={handleMotionToggle}
          size="sm"
          variant={reducedMotion ? "default" : "outline"}
          className="justify-start text-xs sm:text-sm py-2 h-auto"
          aria-label={reducedMotion ? "בטל הפחתת תנועה" : "הפעל הפחתת תנועה"}
        >
          <Pause className="h-3 w-3 sm:h-4 sm:w-4 ml-2" />
          הפחת תנועה
        </Button>
        
        <div className="text-xs text-muted-foreground mt-1">
          גודל טקסט: {fontSize}px
        </div>
      </div>
    </Card>
  );
};

export default AccessibilityToolbar;
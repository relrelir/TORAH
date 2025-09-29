import React from 'react';
import SkipToContent from './SkipToContent';
import { KeyboardNavigation } from './KeyboardNavigation';
import { FocusManager } from './FocusManager';
import { GlobalAriaLiveRegion } from './AriaLiveRegion';

interface AccessibilityEnhancedLayoutProps {
  children: React.ReactNode;
}

export const AccessibilityEnhancedLayout: React.FC<AccessibilityEnhancedLayoutProps> = ({ children }) => {
  return (
    <>
      <SkipToContent />
      <GlobalAriaLiveRegion />
      <KeyboardNavigation>
        <FocusManager>
          <div className="min-h-screen bg-background">
            {children}
          </div>
        </FocusManager>
      </KeyboardNavigation>
    </>
  );
};

export default AccessibilityEnhancedLayout;
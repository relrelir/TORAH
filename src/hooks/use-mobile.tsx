import * as React from "react"

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const checkMobile = () => {
      try {
        return window.innerWidth < MOBILE_BREAKPOINT;
      } catch (error) {
        console.warn('Error checking mobile state:', error);
        return false;
      }
    };

    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

    const onChange = () => {
      setIsMobile(checkMobile());
    };

    // Set initial value
    setIsMobile(checkMobile());
    
    try {
      mql.addEventListener("change", onChange);
    } catch (error) {
      console.warn('Error adding media query listener:', error);
    }
    
    return () => {
      try {
        mql.removeEventListener("change", onChange);
      } catch (error) {
        console.warn('Error removing media query listener:', error);
      }
    };
  }, []);

  // Return false during SSR or if undefined
  return isMobile ?? false;
}
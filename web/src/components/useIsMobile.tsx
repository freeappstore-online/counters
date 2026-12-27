import { useState, useEffect } from 'react';

export function useIsMobile(breakpointPx: number = 768): boolean {
  const [isBelow, setIsBelow] = useState<boolean>(() => 
    typeof window !== 'undefined' ? window.innerWidth < breakpointPx : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    
    // Sync initial state
    setIsBelow(mediaQuery.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsBelow(event.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [breakpointPx]);

  return isBelow;
}

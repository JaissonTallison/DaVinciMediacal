'use client';

import { useEffect, useState } from 'react';
import { formatElapsed } from '@/lib/format';

export function useElapsedTime(sinceIso: string): string {
  const [label, setLabel] = useState(() => formatElapsed(sinceIso));

  useEffect(() => {
    setLabel(formatElapsed(sinceIso));
    const interval = setInterval(() => {
      setLabel(formatElapsed(sinceIso));
    }, 30000);
    return () => clearInterval(interval);
  }, [sinceIso]);

  return label;
}

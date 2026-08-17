'use client';

import { useEffect, useState } from 'react';
import { formatElapsed } from '@/lib/format';

export function useElapsedTime(sinceIso: string): string {
  const [label, setLabel] = useState(() => formatElapsed(sinceIso));
  const [prevSince, setPrevSince] = useState(sinceIso);

  if (sinceIso !== prevSince) {
    setPrevSince(sinceIso);
    setLabel(formatElapsed(sinceIso));
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setLabel(formatElapsed(sinceIso));
    }, 30000);
    return () => clearInterval(interval);
  }, [sinceIso]);

  return label;
}

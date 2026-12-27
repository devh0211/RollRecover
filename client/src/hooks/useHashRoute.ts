import { useCallback, useEffect, useState } from 'react';
import type { Area } from '../types/api';

export const AREAS: Area[] = ['bookings', 'recovery', 'fleet', 'insights'];

function areaFromHash(): Area {
  const h = window.location.hash.replace('#', '');
  return (AREAS as string[]).includes(h) ? (h as Area) : 'bookings';
}

// Keeps the active area in sync with the URL hash (#bookings, #recovery, ...).
export function useHashRoute() {
  const [area, setArea] = useState<Area>(areaFromHash);

  useEffect(() => {
    const onHash = () => setArea(areaFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((a: Area) => {
    const next = AREAS.includes(a) ? a : 'bookings';
    window.location.hash = next;
    setArea(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return { area, go };
}

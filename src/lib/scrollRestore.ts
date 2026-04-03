import { useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SCROLL_PREFIX = 'aura_scroll_';

export function getScrollKey(pathname: string): string {
  return SCROLL_PREFIX + pathname.replace(/\//g, '_') || SCROLL_PREFIX + 'root';
}

export function saveScrollPosition(pathname: string, y: number) {
  try {
    localStorage.setItem(getScrollKey(pathname), String(Math.round(y)));
  } catch {
    // ignore
  }
}

export function loadScrollPosition(pathname: string): number | null {
  try {
    const raw = localStorage.getItem(getScrollKey(pathname));
    if (raw == null) return null;
    const y = parseInt(raw, 10);
    return Number.isFinite(y) ? y : null;
  } catch {
    return null;
  }
}

const SCROLL_DEBOUNCE_MS = 150;

export function useScrollRestore() {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = useLocation().pathname;

  useEffect(() => {
    const saved = loadScrollPosition(pathname);
    if (saved != null && saved > 0) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: saved, behavior: 'auto' });
      });
    }
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        saveScrollPosition(pathname, window.scrollY);
        timeoutRef.current = null;
      }, SCROLL_DEBOUNCE_MS);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [pathname]);
}

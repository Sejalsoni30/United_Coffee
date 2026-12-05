import { useCallback, useRef } from 'react';

/**
 * Provides WAI-ARIA roving focus and Arrow/Home/End keyboard navigation for horizontal or grid tablists.
 */
export function useRovingTabList({ items, getKey, onSelect }) {
  const tabRefs = useRef({});

  const registerTabRef = useCallback((key, el) => {
    if (el) {
      tabRefs.current[key] = el;
    } else {
      delete tabRefs.current[key];
    }
  }, []);

  const handleTabKeyDown = useCallback(
    (e, currentIndex) => {
      if (!items || items.length === 0) return;

      let nextIndex = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        nextIndex = (currentIndex + 1) % items.length;
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        nextIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        nextIndex = 0;
      } else if (e.key === 'End') {
        nextIndex = items.length - 1;
      }

      if (nextIndex === null) return;

      e.preventDefault();
      const targetItem = items[nextIndex];
      const key = getKey(targetItem);
      onSelect(targetItem, nextIndex);
      tabRefs.current[key]?.focus();
    },
    [items, getKey, onSelect]
  );

  return { registerTabRef, handleTabKeyDown };
}

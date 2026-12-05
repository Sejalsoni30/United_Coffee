import { useEffect, useRef } from 'react';

const TYPING_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

/**
 * Returns true when the event target is an editable form control or contentEditable region.
 */
export function isTypingTarget(target) {
  if (!target || typeof target !== 'object') return false;
  if (target.isContentEditable) return true;
  if (typeof target.closest === 'function' && target.closest('[contenteditable="true"]')) {
    return true;
  }
  return TYPING_TAGS.has(target.tagName);
}

/**
 * Returns true when an accessible modal dialog overlay is currently open.
 */
export function hasOpenModal() {
  if (typeof document === 'undefined') return false;
  return Boolean(document.querySelector('[role="dialog"][aria-modal="true"]'));
}

// LIFO stack ensures Escape always closes only the top-most active overlay/modal.
const escapeStack = [];
let listenerAttached = false;

function handleGlobalEscape(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || e.isComposing) return;
  const top = escapeStack[escapeStack.length - 1];
  if (!top) return;
  e.preventDefault();
  top.callbackRef.current?.(e);
}

function ensureGlobalListener() {
  if (listenerAttached || typeof window === 'undefined') return;
  window.addEventListener('keydown', handleGlobalEscape);
  listenerAttached = true;
}

function cleanupGlobalListener() {
  if (!listenerAttached || escapeStack.length > 0 || typeof window === 'undefined') return;
  window.removeEventListener('keydown', handleGlobalEscape);
  listenerAttached = false;
}

/**
 * Registers an Escape handler for an active modal/overlay on a LIFO stack
 * so Escape closes only the top-most overlay without conflicting with sibling listeners.
 */
export function useEscapeKey(active, onEscape) {
  const callbackRef = useRef(onEscape);
  callbackRef.current = onEscape;

  useEffect(() => {
    if (!active) return;
    const entry = { callbackRef };
    escapeStack.push(entry);
    ensureGlobalListener();

    return () => {
      const idx = escapeStack.lastIndexOf(entry);
      if (idx !== -1) escapeStack.splice(idx, 1);
      cleanupGlobalListener();
    };
  }, [active]);
}

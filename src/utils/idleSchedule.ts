/**
 * Schedules non-urgent background work (speculative prefetching, SW registration)
 * without competing with hydration or immediate user interaction frames.
 */
export function scheduleIdleWork(task: () => void, timeoutMs = 1200): () => void {
  if (typeof window === 'undefined') return () => {};
  const win = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof win.requestIdleCallback === 'function') {
    const id = win.requestIdleCallback(task, { timeout: timeoutMs });
    return () => win.cancelIdleCallback?.(id);
  }
  const timer = window.setTimeout(task, 1);
  return () => window.clearTimeout(timer);
}

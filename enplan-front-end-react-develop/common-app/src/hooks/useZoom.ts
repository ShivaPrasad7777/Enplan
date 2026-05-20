import { useEffect } from 'react';

type Args = {
  level: number; // percent
  selector: string;
};

// Apply zoom to an element. Uses non-standard `zoom` when available (Chromium),
// otherwise falls back to scaling an inner wrapper so the container's layout
// size remains the same and scrollbars appear when content grows.
/**
 * Hook: useZoom
 * Applies a visual zoom to the element matched by `selector` at the
 * requested `level` (percent). Uses the non-standard `zoom` css property
 * when available; otherwise creates an inner wrapper and scales it.
 *
 * The hook is intentionally defensive: it logs when the selector is not
 * found and wraps DOM mutations in try/catch blocks to avoid throwing
 * in environments such as test runners.
 */
export default function useZoom({ level, selector }: Args): void {
  useEffect(() => {
    const getElement = () => (typeof document !== 'undefined' ? document.querySelector(selector) : null);
    const el = getElement();
    if (!(el instanceof HTMLElement)) {
      // eslint-disable-next-line no-console
      console.log(`[useZoom] selector not found: ${selector}`);
      return;
    }

    const scale = Math.max(0.01, level / 100);
    // eslint-disable-next-line no-console
    console.log(`[useZoom] applying scale=${scale} (${level}%) to selector='${selector}'`);

    el.style.overflow = 'auto';

    // Apply zoom using the non-standard `zoom` CSS property (Chromium)
    const applyZoomWithZoomProp = () => {
      if (scale === 1) el.style.zoom = '';
      else el.style.zoom = String(scale);
      el.style.transform = '';
      el.style.width = '';
    };

    // Locate an existing zoom wrapper produced by this hook
    const findWrapper = () => Array.from(el.children).find((c) => (c instanceof HTMLElement) && c.classList.contains('zoom-scale-wrapper')) as HTMLElement | undefined;

    // Create a wrapper that will be scaled instead of changing the container
    // width; this preserves layout while visually zooming contents.
    const createWrapper = () => {
      const wrapper = document.createElement('div');
      wrapper.className = 'zoom-scale-wrapper';
      wrapper.setAttribute('data-enplan-zoom-wrapper', '1');
      while (el.firstChild) wrapper.appendChild(el.firstChild);
      el.appendChild(wrapper);
      wrapper.style.display = 'block';
      wrapper.style.width = '100%';
      wrapper.style.boxSizing = 'border-box';
      return wrapper;
    };

    // Apply zoom by creating/manipulating the wrapper element
    const applyZoomWithWrapper = () => {
      el.style.transformOrigin = '0 0';
      let wrapper = findWrapper() || null;
      if (!wrapper && scale !== 1) wrapper = createWrapper();
      if (!wrapper) return;
      if (scale === 1) {
        wrapper.style.transform = '';
        wrapper.style.width = '';
        if (wrapper.getAttribute('data-enplan-zoom-wrapper') === '1') {
          while (wrapper.firstChild) el.appendChild(wrapper.firstChild);
          if (wrapper.parentElement === el) el.removeChild(wrapper);
        }
      } else {
        wrapper.style.transformOrigin = '0 0';
        wrapper.style.transform = `scale(${scale})`;
        wrapper.style.width = `calc(100% / ${scale})`;
      }
    };

    if ('zoom' in el.style) applyZoomWithZoomProp();
    else applyZoomWithWrapper();

    try { el.style.setProperty('--zoom', String(scale)); } catch (e) {}

    try { window.dispatchEvent(new CustomEvent('enplan:zoom', { detail: { scale } })); } catch (e) {}

    return () => {
      try {
        el.style.transform = '';
        el.style.width = '';
        el.style.removeProperty('--zoom');
        el.style.removeProperty('transform-origin');
        const wrapper = findWrapper();
        if (wrapper && wrapper.getAttribute('data-enplan-zoom-wrapper') === '1') {
          while (wrapper.firstChild) el.appendChild(wrapper.firstChild);
          if (wrapper.parentElement === el) el.removeChild(wrapper);
        }
      } catch (e) {}
      try { window.dispatchEvent(new CustomEvent('enplan:zoom', { detail: { scale: 1 } })); } catch (e) {}
    };
  }, [level, selector]);
}

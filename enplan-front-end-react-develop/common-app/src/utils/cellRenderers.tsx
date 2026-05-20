import React, { useEffect, useRef, useState } from 'react';
import { highlightSearchTerm, highlightSearchTermHTML } from './searchUtils';

// Module Federation imports
import CustomTooltip from '../components/common/CustomTooltip';

// Ellipsis cell: uses CSS truncation (text-overflow: ellipsis) so visual truncation
// is consistent regardless of character widths. Maintains a 12px gap to the
// right border and shows tooltip only when the content actually overflows.
export const EllipsisCell: React.FC<{ text?: string; searchTerm?: string; className?: string }> = ({ text = '', searchTerm, className }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const checkOverflow = () => {
      const innerEl = innerRef.current;
      if (innerEl) {
        try {
          const computed = window.getComputedStyle(innerEl);
          // Only consider overflow if the element is actually truncated with nowrap/hidden
          if (computed.whiteSpace !== 'nowrap' || computed.overflow === 'visible' || computed.textOverflow !== 'ellipsis') {
            setIsOverflowing(false);
            return;
          }

          const scrollW = innerEl.scrollWidth;
          const clientW = innerEl.clientWidth;
          // If client width is zero (not yet laid out) avoid falsely reporting overflow —
          // schedule a re-check on next animation frame so we measure after layout.
          if (!clientW) {
            // Defer check to next frame; don't update state now to avoid flicker
            requestAnimationFrame(() => {
              try {
                const deferredClientW = innerEl.clientWidth;
                const deferredScrollW = innerEl.scrollWidth;
                const deferredOverflowing = Math.round(deferredScrollW) > Math.round(deferredClientW) + 2;
                setIsOverflowing(deferredOverflowing);
              } catch (e) {
                // ignore
              }
            });
            return;
          }

          // Use rounded values + small tolerance to avoid false positives caused by sub-pixel/rounding
          const overflowing = Math.round(scrollW) > Math.round(clientW) + 2;
          setIsOverflowing(overflowing);
          return;
        } catch (e) {
          // fall through to conservative check below
        }
      }

      try {
        const scrollW = el.scrollWidth;
        const clientW = el.clientWidth;
        setIsOverflowing(Math.round(scrollW) > Math.round(clientW) + 2);
      } catch (e) {
        setIsOverflowing(false);
      }
    };

    // Run initial check after a RAF to ensure layout is stable.
    requestAnimationFrame(checkOverflow);

    // Use ResizeObserver when available to react to column/viewport changes
    let localRo: ResizeObserver | null = null;
    if ((window as any).ResizeObserver) {
      localRo = new (window as any).ResizeObserver(checkOverflow);
      localRo.observe(el);
      const possibleInner = innerRef.current || el.firstElementChild;
      if (possibleInner instanceof Element) localRo.observe(possibleInner);
    } else {
      // fallback: listen to window resize
      window.addEventListener('resize', checkOverflow);
    }

    return () => {
      if (localRo) {
        try { localRo.disconnect(); } catch (e) {}
      } else {
        window.removeEventListener('resize', checkOverflow);
      }
    };
  }, [text, searchTerm]);

  // When a searchTerm is provided we render HTML produced by
  // `highlightSearchTermHTML` via `dangerouslySetInnerHTML` to ensure
  // the highlighted markup appears consistently across AG Grid renderers.
  // When no searchTerm is provided we render plain text or React nodes.
  const innerHtml = searchTerm ? highlightSearchTermHTML(text, searchTerm) : null;
  const inner = innerHtml ?? text;

  // CSS inline styles keep this self-contained; boxSizing ensures padding behaves predictably
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    boxSizing: 'border-box',
    minWidth: 0,
    maxWidth: '100%',
    overflow: 'hidden',
  };

  const innerStyle: React.CSSProperties = {
    display: 'block',
    flex: '1 1 auto',
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    // paddingRight intentionally omitted — cell-level padding provides the 12px gap
  };

  const rootClassName = className ? `${className} allow-tooltip` : 'allow-tooltip';

  const content = (
    <div ref={containerRef} className={rootClassName} style={containerStyle}>
      <div ref={innerRef} style={innerStyle}>
        {innerHtml ? (
          <span dangerouslySetInnerHTML={{ __html: innerHtml }} />
        ) : (
          inner
        )}
      </div>
    </div>
  );

  // Use the shared CustomTooltip when content actually overflows so existing tooltip styling is reused.
  return isOverflowing ? (
    <CustomTooltip title={text} placement="bottom">
      {content}
    </CustomTooltip>
  ) : (
    content
  );
};

// Render single-line with character-based truncation; show tooltip when text exceeds maxChars
export const ConditionalTooltipText: React.FC<{ text: string; maxChars: number; searchTerm?: string }> = ({ text, maxChars, searchTerm }) => {
  const actualText = text ?? '';
  const shouldShowTooltip = actualText.length > maxChars;

  const truncatedText = shouldShowTooltip ? actualText.substring(0, maxChars) + '...' : actualText;

  const content = searchTerm ? (
    <span style={{ display: 'inline-block', maxWidth: '100%', whiteSpace: 'nowrap' }}>
      {highlightSearchTerm(truncatedText, searchTerm)}
    </span>
  ) : (
    <span style={{ display: 'inline-block', maxWidth: '100%', whiteSpace: 'nowrap' }}>{truncatedText}</span>
  );

  return shouldShowTooltip ? (
    <React.Suspense fallback={<span>{content}</span>}>
      <CustomTooltip title={actualText} placement="bottom">
        {content}
      </CustomTooltip>
    </React.Suspense>
  ) : (
    content
  );
};

// AG Grid cell renderer factory that returns an EllipsisCell. Provide optional searchValue to highlight.
export const createEllipsisCellRenderer = (searchValue?: string) => {
  return (params: any) => {
    // Prefer the formatted value (provided by AG Grid valueFormatter) when available
    const value = params.valueFormatted ?? params.value ?? '';
    return <EllipsisCell text={value} searchTerm={searchValue} />;
  };
};

// Backwards-compatible alias for existing code that expects `createHighlightedCellRenderer`.
// We accept the old `(searchValue, maxChars)` signature but ignore `maxChars` because
// visual truncation is now handled via CSS/width rather than a character count.
export const createHighlightedCellRenderer = (searchValue?: string, maxChars: number = 26) => {
  return (params: any) => {
    const value = params.value ?? '';
    return <ConditionalTooltipText text={value} maxChars={maxChars} searchTerm={searchValue} />;
  };
};

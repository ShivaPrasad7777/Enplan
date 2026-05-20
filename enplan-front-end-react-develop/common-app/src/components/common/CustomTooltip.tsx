import React, { useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import './TooltipStyles.scss';
import { useGridTooltipBoundary } from '../grid/GridTooltipBoundaryContext';

/**
 * Placement options used to position the tooltip relative to its anchor.
 * - 'bottom': Tooltip appears below the anchor element.
 * - 'top': Tooltip appears above the anchor element.
 * - 'left': Tooltip appears to the left of the anchor element.
 * - 'right': Tooltip appears to the right of the anchor element.
 */
type Placement = 'bottom' | 'top' | 'left' | 'right';

/**
 * Returned shape from the positioning algorithm describing a safe
 * on-screen location for the tooltip.
 * - `top` / `left`: final coordinates in pixels (relative to viewport
 *    or provided boundary container) where the tooltip should be placed.
 * - `placement`: resolved placement after any flipping logic (one of `Placement`).
 * - `arrowOffset`: pixel offset for the tooltip arrow from the tooltip's center
 *    (positive values move the arrow right/down, negative values move it left/up).
 */
interface SafePositionResult {
  top: number;
  left: number;
  placement: Placement;
  arrowOffset: number;
}

/**
 * Represents a boundary rectangle for tooltip positioning.
 * Can be viewport bounds or a custom container (e.g., AG Grid viewport).
 */
interface BoundaryRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

/**
 * Computes a safe tooltip position that avoids overflow beyond specified boundaries.
 * Automatically flips placement and shifts position to keep tooltip visible.
 * Returns arrow offset to point at the trigger element/cursor.
 * 
 * @param desiredPlacement - Preferred placement (top | bottom | left | right)
 * @param triggerCoords - Coordinates of trigger element or cursor { x, y }
 * @param tooltipSize - Measured tooltip dimensions { width, height }
 * @param boundaryRect - Optional custom boundary (e.g., grid container). Defaults to viewport.
 * @param margin - Minimum distance from boundary edges (default: 8px)
 */
const computeSafeTooltipPosition = (
  desiredPlacement: Placement,
  // Accept the trigger element rect so we can compute correct anchor
  // coordinates for each candidate placement (top uses rect.top,
  // bottom uses rect.bottom, left/right use rect.left/right etc.).
  triggerRect: { left: number; top: number; right: number; bottom: number; width: number; height: number },
  tooltipSize: { width: number; height: number },
  boundaryRect?: BoundaryRect | null,
  margin = 8
): SafePositionResult => {
  const triggerXCenter = triggerRect.left + triggerRect.width / 2;
  const triggerYTop = triggerRect.top;
  const triggerYBottom = triggerRect.bottom;
  const { width: tooltipWidth, height: tooltipHeight } = tooltipSize;
  
  // Use custom boundary if provided, otherwise fall back to viewport
  const bounds: BoundaryRect = boundaryRect || {
    top: 0,
    left: 0,
    right: window.innerWidth,
    bottom: window.innerHeight,
    width: window.innerWidth,
    height: window.innerHeight,
  };
  
  const viewportMargin = margin;
  const arrowSize = 9; // Arrow height/width from SCSS
  const gap = 8; // Gap between trigger and tooltip

  let placement = desiredPlacement;
  let top = 0;
  let left = 0;
  let arrowOffset = 0; // Offset from center (0 = centered)

  // Helper: Check if tooltip fits in a given placement within the boundary
  // Use the appropriate trigger anchor for each placement
  const fitsInPlacement = (p: Placement): boolean => {
    switch (p) {
      case 'bottom':
        return triggerYBottom + gap + tooltipHeight + viewportMargin <= bounds.bottom;
      case 'top':
        return triggerYTop - gap - tooltipHeight >= bounds.top + viewportMargin;
      case 'right':
        return triggerXCenter + gap + tooltipWidth + viewportMargin <= bounds.right;
      case 'left':
        return triggerRect.left - gap - tooltipWidth >= bounds.left + viewportMargin;
      default:
        return false;
    }
  };

  // Attempt to flip placement if desired placement doesn't fit
  const flipMap: Record<Placement, Placement> = {
    bottom: 'top',
    top: 'bottom',
    left: 'right',
    right: 'left',
  };

  if (!fitsInPlacement(placement)) {
    const flipped = flipMap[placement];
    if (fitsInPlacement(flipped)) {
      placement = flipped;
    }
    // If neither fits, keep desired placement and shift below
  }

  // Calculate initial position based on (possibly flipped) placement
  switch (placement) {
    case 'bottom':
      top = triggerYBottom + gap;
      left = triggerXCenter - tooltipWidth / 2;
      break;
    case 'top':
      top = triggerYTop - gap - tooltipHeight;
      left = triggerXCenter - tooltipWidth / 2;
      break;
    case 'right':
      top = triggerRect.top + triggerRect.height / 2 - tooltipHeight / 2;
      left = triggerRect.right + gap;
      break;
    case 'left':
      top = triggerRect.top + triggerRect.height / 2 - tooltipHeight / 2;
      left = triggerRect.left - gap - tooltipWidth;
      break;
  }

  // Shift tooltip to stay within boundary
  // For horizontal placements (top/bottom), shift left/right if needed
  if (placement === 'top' || placement === 'bottom') {
    const minLeft = bounds.left + viewportMargin;
    const maxLeft = bounds.right - tooltipWidth - viewportMargin;

    if (left < minLeft) {
      left = minLeft;
    } else if (left > maxLeft) {
      left = maxLeft;
    }

    // Calculate arrow offset: how far arrow should shift from center
    // to point at trigger when tooltip is shifted
    const tooltipCenterX = left + tooltipWidth / 2;
    arrowOffset = triggerXCenter - tooltipCenterX;

    // Clamp arrow offset so it doesn't go outside tooltip bounds
    const maxArrowShift = tooltipWidth / 2 - arrowSize - 4;
    arrowOffset = Math.max(-maxArrowShift, Math.min(maxArrowShift, arrowOffset));
  }

  // For vertical placements (left/right), shift up/down if needed
  if (placement === 'left' || placement === 'right') {
    const minTop = bounds.top + viewportMargin;
    const maxTop = bounds.bottom - tooltipHeight - viewportMargin;

    if (top < minTop) {
      top = minTop;
    } else if (top > maxTop) {
      top = maxTop;
    }

    // Calculate arrow offset for vertical arrow shift
    const tooltipCenterY = top + tooltipHeight / 2;
    // Use vertical anchor based on trigger rect center
    const triggerCenterY = triggerRect.top + triggerRect.height / 2;
    arrowOffset = triggerCenterY - tooltipCenterY;

    // Clamp arrow offset
    const maxArrowShift = tooltipHeight / 2 - arrowSize - 4;
    arrowOffset = Math.max(-maxArrowShift, Math.min(maxArrowShift, arrowOffset));
  }

  // Final bounds check for top/left (ensure tooltip stays within boundary)
  top = Math.max(bounds.top + viewportMargin, Math.min(top, bounds.bottom - tooltipHeight - viewportMargin));
  left = Math.max(bounds.left + viewportMargin, Math.min(left, bounds.right - tooltipWidth - viewportMargin));

  return { top, left, placement, arrowOffset };
};

// Legacy helper: Compute basic tooltip style (now superseded by safe positioning)
// Kept for initial render before tooltip dimensions are measured.
const computeTooltipStyle = (placement: string, coords: { x: number; y: number }): React.CSSProperties => {
  const base: React.CSSProperties = {
    position: 'fixed',
    zIndex: 9999,
    pointerEvents: 'none',
    left: coords.x,
    top: coords.y,
    transform: 'translate(-50%, 0)',
  };
 
  if (placement === 'bottom') {
    return { ...base, top: coords.y + 8, transform: 'translate(-50%, 0)' };
  }
  if (placement === 'top') {
    return { ...base, top: coords.y - 8, transform: 'translate(-50%, -100%)' };
  }
  if (placement === 'left') {
    return { ...base, left: coords.x - 8, top: coords.y, transform: 'translate(-100%, -50%)' };
  }
  if (placement === 'right') {
    return { ...base, left: coords.x + 8, top: coords.y, transform: 'translate(0, -50%)' };
  }
  return base;
};
 
// Attach native event listeners to an element and return a cleanup function.
const attachNativeListeners = (el: HTMLElement | null, handlers: Record<string, EventListener>) => {
  if (!el) return () => {};
  Object.entries(handlers).forEach(([name, fn]) => {
    try { el.addEventListener(name, fn); } catch (e) { /* ignore */ }
  });
  return () => {
    Object.entries(handlers).forEach(([name, fn]) => {
      try { el.removeEventListener(name, fn); } catch (e) { /* ignore */ }
    });
  };
};
 
// Generate a tooltip id in a safe, SSR-friendly way.
// Prefer React.useId() (stable and SSR-compatible). If not available,
// fallback to crypto.randomUUID() when present, otherwise use a
// counter + timestamp fallback.
let __tooltipIdCounter = 0;
const generateTooltipId = (): string => {
  const randomUUID = (globalThis as typeof globalThis & { crypto?: { randomUUID?: () => string } })?.crypto?.randomUUID;
  if (typeof randomUUID === 'function') {
    return `custom-tooltip-${randomUUID()}`;
  }
  __tooltipIdCounter += 1;
  return `custom-tooltip-${Date.now().toString(36)}-${__tooltipIdCounter}`;
};
 
interface CustomTooltipProps {
  title: string;
  placement?: 'bottom' | 'top' | 'left' | 'right';
  children: React.ReactElement;
  arrow?: boolean;
  followCursor?: boolean;
}
 
const CustomTooltip: React.FC<CustomTooltipProps> = ({
  title,
  placement = 'bottom',
  children,
  arrow = true,
  followCursor = false,
}) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  // Track measured tooltip dimensions for safe positioning
  const [tooltipSize, setTooltipSize] = useState<{ width: number; height: number } | null>(null);
  // Track actual placement after flipping and arrow offset
  const [actualPlacement, setActualPlacement] = useState<Placement>(placement);
  const [arrowOffset, setArrowOffset] = useState(0);
  
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  
  // Get grid boundary context if available (for grid-constrained tooltips)
  const gridBoundary = useGridTooltipBoundary();
  
  // Use a wrapper element for mouse handlers and bounding rect measurements.
  // Some child components may not forward refs reliably (or may be fragments),
  // so attaching handlers to an outer DOM node ensures consistent tooltip
  // behavior for icon-only and icon+text buttons without changing visuals.
  const childRef = useRef<HTMLElement | null>(null);
  const [childNode, setChildNode] = React.useState<HTMLElement | null>(null);
 
 
 
  const getCoordsForPlacement = (rect: DOMRect, place: CustomTooltipProps['placement']) => {
    const centerX = rect.left + rect.width / 2;
    switch (place) {
      case 'bottom':
        return { x: centerX, y: rect.bottom };
      case 'top':
        return { x: centerX, y: rect.top };
      case 'left':
        return { x: rect.left, y: rect.top + rect.height / 2 };
      case 'right':
        return { x: rect.right, y: rect.top + rect.height / 2 };
      default:
        return { x: centerX, y: rect.bottom };
    }
  };
 
  // Use React.useId when available for SSR-safe ids, otherwise fall back
  // to a generator that prefers crypto.randomUUID(). To satisfy the
  // Hooks rules we call a stable function reference unconditionally:
  const useIdFn: () => string | undefined = (React as unknown as { useId?: () => string }).useId ?? (() => undefined);
  const idFromUseId = useIdFn();
 
  // Initialize tooltip id lazily in a ref so we don't call generators on
  // every render. This preserves existing behavior and avoids conditional
  // hook usage.
  const tooltipIdRef = React.useRef<string | undefined>(undefined);
  tooltipIdRef.current ??= idFromUseId ? `custom-tooltip-${idFromUseId}` : generateTooltipId();
  // Suppress tooltip after activation (click/keyboard) until the pointer leaves
  // and re-enters. This prevents the tooltip from sticking when a menu opens
  // after the button is activated.
  const suppressUntilNextHoverRef = React.useRef(false);
 
  const handleMouseEnter = (e: MouseEvent | React.MouseEvent) => {
    // If tooltip was suppressed by a recent activation, clear suppression
    // but don't show until the pointer leaves and re-enters again.
    if (suppressUntilNextHoverRef.current) {
      suppressUntilNextHoverRef.current = false;
      return;
    }
    setVisible(true);
    if (followCursor) {
      setCoords({ x: e.clientX, y: e.clientY });
    } else {
      const el = childRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        setCoords(getCoordsForPlacement(rect, placement));
      }
    }
  };
 
  const handleMouseMove = (e: MouseEvent | React.MouseEvent) => {
    if (followCursor) {
      setCoords({ x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY });
    }
  };
 
  const handleMouseLeave = () => {
    setVisible(false);
  };
 
  const handleFocus = () => {
    // Do not show tooltip on focus if it was suppressed due to activation.
    if (suppressUntilNextHoverRef.current) return;
    setVisible(true);
    if (!followCursor) {
      const el = childRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        setCoords(getCoordsForPlacement(rect, placement));
      }
    }
  };
 
  const handleBlur = () => {
    setVisible(false);
  };
 
  const handleKeyDown = (e: KeyboardEvent | React.KeyboardEvent) => {
    // If the user activates the button via keyboard, hide the tooltip and
    // suppress until next hover to avoid it sticking while a menu opens.
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setVisible(false);
      suppressUntilNextHoverRef.current = true;
    }
  };
 
  const handleTouchStart = (e: TouchEvent | React.TouchEvent) => {
    const touchList = e.touches;
    const touch = touchList?.[0] ?? null;
    setVisible(true);
    if (followCursor && touch) {
      setCoords({ x: touch.clientX, y: touch.clientY });
      return;
    }
 
    // For non-followCursor, compute position from the wrapper element.
    // Use requestAnimationFrame to ensure layout is stable on touch devices.
    requestAnimationFrame(() => {
      const el = childRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        setCoords(getCoordsForPlacement(rect, placement));
      }
    });
  };
 
  const handleTouchEnd = () => {
    setVisible(false);
  };
 
  const handleMouseDown = () => {
    // When the button is pressed (mouse), hide tooltip immediately and
    // suppress until the pointer leaves and re-enters.
    setVisible(false);
    suppressUntilNextHoverRef.current = true;
  };
 
  // Measure tooltip dimensions after render and apply safe positioning
  React.useLayoutEffect(() => {
    if (!visible || !tooltipRef.current) return;

    const rect = tooltipRef.current.getBoundingClientRect();
    const newSize = { width: rect.width, height: rect.height };

    // Update size state if changed
    if (
      !tooltipSize ||
      Math.abs(tooltipSize.width - newSize.width) > 1 ||
      Math.abs(tooltipSize.height - newSize.height) > 1
    ) {
      setTooltipSize(newSize);
    }

    // Always recalculate position when visible (coords, boundary, or placement may have changed)
    // Get custom boundary from grid context if available
    let customBoundary: BoundaryRect | null = null;
    if (gridBoundary) {
      const gridRect = gridBoundary.getBoundaryRect();
      if (gridRect) {
        customBoundary = {
          top: gridRect.top,
          left: gridRect.left,
          right: gridRect.right,
          bottom: gridRect.bottom,
          width: gridRect.width,
          height: gridRect.height,
        };
      }
    }

    // Compute trigger element rect so positioning uses the correct anchor
    let triggerRectForPosition = {
      left: coords.x - 2,
      top: coords.y - 2,
      right: coords.x + 2,
      bottom: coords.y + 2,
      width: 4,
      height: 4,
    } as { left: number; top: number; right: number; bottom: number; width: number; height: number };

    const triggerEl = childRef.current;
    if (triggerEl) {
      const tr = triggerEl.getBoundingClientRect();
      triggerRectForPosition = {
        left: tr.left,
        top: tr.top,
        right: tr.right,
        bottom: tr.bottom,
        width: tr.width,
        height: tr.height,
      };
    }

    // Apply safe positioning with custom boundary (or viewport if no boundary)
    const safePosition = computeSafeTooltipPosition(placement, triggerRectForPosition, newSize, customBoundary);
    setActualPlacement(safePosition.placement);
    setArrowOffset(safePosition.arrowOffset);

    // Update coords to match the resolved placement anchor so initial transforms/layout are correct
    const desiredCoords = getCoordsForPlacement(triggerRectForPosition as any, safePosition.placement);
    if (coords.x !== desiredCoords.x || coords.y !== desiredCoords.y) {
      setCoords(desiredCoords);
    }

    // Update tooltip position in DOM directly for immediate effect
    tooltipRef.current.style.top = `${safePosition.top}px`;
    tooltipRef.current.style.left = `${safePosition.left}px`;
    tooltipRef.current.style.transform = 'none'; // Remove default transform
  }, [visible, coords, placement, tooltipSize, gridBoundary]);

  // Tooltip positioning (initial positioning before measurement)
  const tooltipStyle = computeTooltipStyle(actualPlacement, coords);

  // Compute arrow classname separately to avoid nested ternary in JSX
  const arrowClass = React.useMemo(() => {
    switch (actualPlacement) {
      case 'top':
        return 'tooltip-top-arrow';
      case 'bottom':
        return 'tooltip-bottom-arrow';
      case 'left':
        return 'tooltip-left-arrow';
      default:
        return 'tooltip-right-arrow';
    }
  }, [actualPlacement]);

  // Render tooltip in portal
  const tooltip = visible ? ReactDOM.createPortal(
    <div 
      ref={tooltipRef}
      id={tooltipIdRef.current} 
      className={`tooltip tooltip-light tooltip-${actualPlacement}`}
      style={{
        ...tooltipStyle,
        // Pass arrow offset as CSS variable for dynamic arrow positioning
        ['--arrow-offset' as any]: `${arrowOffset}px`,
      }}
      role="tooltip"
    >
      {arrow && (
        <span className={arrowClass} />
      )}
      <div className="tooltip-title">{title}</div>
    </div>,
    document.body
  ) : null;
 
  // Attach handlers to the child as well so focus/keyboard events on
  // interactive inner elements also show/hide the tooltip. We clone the
  // child when possible, preserving its original handlers and ref.
  const mergeHandler = (orig?: (...args: any[]) => any, added?: (...args: any[]) => any) => {
    if (!orig) return added;
    if (!added) return orig;
    return (...args: any[]) => {
      try { orig(...args); } catch (e) { /* preserve original errors */ }
      try { added(...args); } catch (e) { /* swallow */ }
    };
  };
 
  const setChildRef = React.useCallback((node: HTMLElement | null) => {
    childRef.current = node;
    const origRef = (children as any)?.ref;
    if (typeof origRef === 'function' && origRef !== setChildRef) {
      try { origRef(node); } catch (e) { /* ignore errors from user refs */ }
    } else if (origRef && typeof origRef === 'object' && 'current' in origRef) {
      try { (origRef as { current: HTMLElement | null }).current = node; } catch (e) { /* ignore */ }
    }
    setChildNode((prev) => (prev === node ? prev : node));
  }, [children]);
 
  let renderedChild: React.ReactNode;
  if (React.isValidElement(children)) {
    const childElement = children;
    const childProps: any = {};
    const events: Record<string, any> = {
      onMouseEnter: handleMouseEnter,
      onMouseMove: handleMouseMove,
      onMouseLeave: handleMouseLeave,
      onFocus: handleFocus,
      onBlur: handleBlur,
      onKeyDown: handleKeyDown,
      onMouseDown: handleMouseDown,
      onTouchStart: handleTouchStart,
      onTouchEnd: handleTouchEnd,
    };
    Object.keys(events).forEach((k) => {
      const key = k;
      childProps[key] = mergeHandler(childElement.props?.[key], events[key]);
    });
    childProps.ref = setChildRef;
    // Ensure child itself can receive pointer events; some parent rules
    // may have disabled pointer events on nested elements. Use nullish
    // coalescing so we don't overwrite explicit values.
    const existingStyle = childElement.props?.style ?? {};
    childProps.style = { ...existingStyle, pointerEvents: existingStyle.pointerEvents ?? 'auto' };
    // Ensure the child is focusable/keyboard-accessible if it isn't already.
    childProps.role = childElement.props?.role ?? 'button';
    childProps.tabIndex = childElement.props?.tabIndex ?? 0;
    renderedChild = React.cloneElement(children, childProps);
  } else {
    // Use a native button for interactive semantics while keeping it
    // visually neutral so existing UI/UX is preserved. Default button
    // styles are removed via inline styles.
    renderedChild = (
      <button
        type="button"
        ref={setChildRef}
        onMouseDown={handleMouseDown}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        tabIndex={-1}
        aria-describedby={visible ? tooltipIdRef.current : undefined}
        style={{
          display: 'inline-block',
          background: 'none',
          border: 'none',
          padding: 0,
          margin: 0,
          font: 'inherit',
          color: 'inherit',
          cursor: 'inherit',
        }}
      >
        {children}
      </button>
    );
  }
 
  // Also attach native listeners to wrapper and child to ensure tooltip
  // activates even when React synthetic events aren't present on the
  // interactive descendants (some AG Grid wrappers and third-party
  // components don't forward refs or handlers reliably). We use
  // mouseover/mouseout and focusin/focusout (which bubble) to reliably
  // detect enter/leave across nested elements.
  React.useEffect(() => {
    const handlers: Record<string, EventListener> = {};
    handlers.mouseover = (ev: Event) => handleMouseEnter(ev as MouseEvent);
    handlers.mousemove = (ev: Event) => handleMouseMove(ev as MouseEvent);
    handlers.mouseout = () => handleMouseLeave();
    handlers.focusin = () => handleFocus();
    handlers.focusout = () => handleBlur();
    handlers.touchstart = (ev: Event) => handleTouchStart(ev as TouchEvent);
    handlers.touchend = () => handleTouchEnd();
    handlers.mousedown = () => handleMouseDown();
    handlers.keydown = (ev: Event) => handleKeyDown(ev as KeyboardEvent);
 
    return attachNativeListeners(childNode, handlers);
  }, [followCursor, placement, childNode]);
 
  return (
    <>
      {renderedChild}
      {tooltip}
    </>
  );
};
 
export default CustomTooltip;

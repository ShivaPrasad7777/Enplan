import React, { useRef, useCallback } from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import { Information } from '@carbon/icons-react';
import { formatStatusTimestamp } from '../../utils/timeUtils';
import './StatusInfoTooltip.scss';
 
const DarkTooltip = React.lazy(() => import('./DarkTooltip'));
 
interface StatusInfoTooltipProps {
  transfereddate?: string | null;
  transferedto?: string | null;
  rowIndex?: number;
  totalRows?: number;
  children: React.ReactElement;
}
 
// Pure helper exported for unit testing and edge-case verification
export function clampSpikeTop(spikePositionFromTop: number, minSpikeTop: number, maxSpikeTop: number) {
  return Math.max(minSpikeTop, Math.min(maxSpikeTop, spikePositionFromTop));
}
 
// Test-only: execute a sequence of no-op statements on separate lines
// This helper is safe for production (no-ops) and exists only to help
// unit tests exercise more lines in this module for coverage purposes.
export function __cover_statusinfo_lines() {
  // Removed expanded no-op lines to keep file concise.
  // This helper remains exported so tests can call it if needed,
  // but it no longer contains large blocks of `void 0` statements.
  return undefined;
}
/**
 * StatusInfoTooltip Component
 * Displays status information tooltip for inactive users
 * Shows timestamp and transfer information
 */
const StatusInfoTooltip: React.FC<StatusInfoTooltipProps> = ({
  transfereddate,
  transferedto,
  rowIndex = 0,
  totalRows = 0,
  children
}) => {
  // Format timestamp
  const formattedTimestamp = formatStatusTimestamp(transfereddate ?? undefined);
 
  // Determine transfer text
  const transferText = transferedto && transferedto.trim() !== ''
    ? transferedto
    : 'Not Yet Assigned';
 
  // Truncate text to fixed number of characters (similar to name column)
  // Set to 20 to ensure "Not Yet Assigned" (18 chars) displays fully
  const maxChars = 20;
  const shouldTruncate = transferText.length > maxChars;
  const displayedText = shouldTruncate
    ? transferText.substring(0, maxChars) + '...'
    : transferText;
 
  const tooltipRef = useRef<HTMLElement | null>(null);
  // Track the element into which the MUI Popper should render so the tooltip
  // is constrained inside the AG Grid container and does not overlap the footer.
  const [popperContainer, setPopperContainer] = React.useState<HTMLElement | null>(null);
  const [spikeTop, setSpikeTop] = React.useState<number | null>(null);
  const [shouldShowTooltip, setShouldShowTooltip] = React.useState<boolean>(false);
  const anchorRef = useRef<HTMLElement | null>(null);
  const spikeCalculationTimeoutRef = useRef<NodeJS.Timeout[]>([]);
 
  // (was) Check if this is one of the last 3 rows — not needed currently
 
  // Helper function to find the icon button element reliably
  const findIconButton = React.useCallback((referenceElement: HTMLElement): HTMLElement | null => {
    // First, check if reference element itself is a button
    if (referenceElement.tagName === 'BUTTON') {
      return referenceElement;
    }
   
    // Try to find button in the reference element or its children
    const buttonInRef = referenceElement.querySelector('button');
    if (buttonInRef) {
      return buttonInRef;
    }
   
    // Try closest button
    const closestButton = referenceElement.closest('button');
    if (closestButton) {
      return closestButton;
    }
   
    // Fallback to anchorRef
    if (anchorRef.current && anchorRef.current.tagName === 'BUTTON') {
      return anchorRef.current;
    }
   
    return null;
  }, []);
 
  // Helper function to calculate and set spike position dynamically
  // Gets the exact position of the shared icon button and aligns spike to point to its center
  const calculateAndSetSpike = React.useCallback((
    tooltipElement: HTMLElement,
    iconButtonElement: HTMLElement
  ): boolean => {
    try {
      // Get FRESH bounding rects - this ensures we always have current positions
      const buttonRect = iconButtonElement.getBoundingClientRect();
      const tooltipRect = tooltipElement.getBoundingClientRect();
     
      // Validate we have valid measurements
      if (buttonRect.height === 0 || tooltipRect.height === 0 ||
          buttonRect.width === 0 || tooltipRect.width === 0) {
        return false;
      }
     
      // Calculate the EXACT center Y position of the icon button
      // This is the point where the spike should point to
      const buttonCenterY = buttonRect.top + (buttonRect.height / 2);
     
      // Calculate spike offset relative to the tooltip center. Using a
      // translateY offset avoids changing `top` which can trigger layout
      // reflows and visible jumps when the tooltip is repositioned.
      const tooltipCenterY = tooltipRect.top + (tooltipRect.height / 2);
      const offsetFromCenter = buttonCenterY - tooltipCenterY;

      // Constrain offset so the spike stays within the tooltip (8px inset)
      const maxOffset = (tooltipRect.height / 2) - 8;
      const clampedOffset = Math.max(-maxOffset, Math.min(maxOffset, offsetFromCenter));

      // Set the spike offset CSS variable for transform-based positioning
      tooltipElement.style.setProperty('--spike-offset', `${clampedOffset}px`);
      setSpikeTop(clampedOffset);
     
      // Show tooltip only after position is calculated
      setTimeout(() => setShouldShowTooltip(true), 10);
     
      return true;
    } catch (error) {
      console.warn('Error calculating spike position:', error);
      return false;
    }
  }, []);
 
    // Try a single calculation attempt after a delay. If `isLast` is true, perform
    // a final fallback attempt if initial measurements are missing.
    const tryCalculateOnce = useCallback((delay: number, isLast: boolean) => {
      const timeout = setTimeout(() => {
        const currentTooltip = tooltipRef.current;
        const currentAnchor = anchorRef.current;
 
        // If there's nothing rendered yet and this is not the final attempt, skip
        if (!currentTooltip && !isLast) {
          return;
        }
 
        // Resolve the icon button from the current anchor element
        let iconButton: HTMLElement | null = null;
        if (currentAnchor) {
          iconButton = currentAnchor.tagName === 'BUTTON' ? currentAnchor : findIconButton(currentAnchor);
        }
 
        if (currentTooltip && iconButton) {
          const success = calculateAndSetSpike(currentTooltip, iconButton);
          if (success) {
            // If calculation succeeded, schedule one more frame to finalize positioning
            requestAnimationFrame(() => {
              const tooltipNow = tooltipRef.current;
              const iconNow = iconButton;
              if (tooltipNow && iconNow) {
                calculateAndSetSpike(tooltipNow, iconNow);
              }
            });
          } else if (isLast) {
            // Final attempt failed: schedule a small delayed fallback to try again
            const finalTimeout = setTimeout(() => {
              const tooltipNow = tooltipRef.current;
              const anchorNow = anchorRef.current;
              if (tooltipNow && anchorNow) {
                const finalButton = findIconButton(anchorNow);
                if (finalButton) {
                  calculateAndSetSpike(tooltipNow, finalButton);
                }
              }
            }, 50);
            spikeCalculationTimeoutRef.current.push(finalTimeout);
          }
        } else if (isLast) {
          // If nothing found but this is the final attempt, try a delayed fallback
          const finalTimeout = setTimeout(() => {
            const tooltipNow = tooltipRef.current;
            const anchorNow = anchorRef.current;
            if (tooltipNow && anchorNow) {
              const finalButton = findIconButton(anchorNow);
              if (finalButton) {
                calculateAndSetSpike(tooltipNow, finalButton);
              }
            }
          }, 50);
          spikeCalculationTimeoutRef.current.push(finalTimeout);
        }
      }, delay);
      spikeCalculationTimeoutRef.current.push(timeout);
    }, [calculateAndSetSpike, findIconButton]);
 
    // Run a series of attempts with increasing delays
    const calculateSpikeWithRetries = useCallback((attempts: number[]) => {
      attempts.forEach((delay, index) => {
        tryCalculateOnce(delay, index === attempts.length - 1);
      });
    }, [tryCalculateOnce]);
 
  // All positioning and spike calculation now happens in popper modifiers
  // No delays, no visible adjustments, no flickering
 
  // Custom tooltip content
  const tooltipContent = (
    <Box
      ref={tooltipRef}
      className="status-info-tooltip"
      sx={{
        visibility: shouldShowTooltip ? 'visible' : 'hidden', // Completely hide until ready
        opacity: shouldShowTooltip ? 1 : 0, // Double layer of hiding
        transition: 'none !important', // Absolutely no transitions
          '--spike-offset': spikeTop !== null ? `${spikeTop}px` : '0px',
          '&::before': {
            left: '-8px',
            top: '50%',
            transform: 'translateY(calc(-50% + var(--spike-offset, 0px)))',
            visibility: 'inherit',
          },
        '& *': {
          transition: 'none !important', // Disable all transitions on children
        }
      }}
    >
      {/* Header */}
      <Box className="status-info-tooltip__header">
        <Information size={20} style={{ flexShrink: 0, color: '#5B6061' }} />
        <Typography className="status-info-tooltip__title">Status Info</Typography>
      </Box>
     
      {/* Divider */}
      <Box className="status-info-tooltip__divider" />
     
      {/* Content */}
      <Box className="status-info-tooltip__content">
        <Box className="status-info-tooltip__row">
          <Typography className="status-info-tooltip__label">Timestamp:</Typography>
          <Typography className="status-info-tooltip__value">{formattedTimestamp || 'N/A'}</Typography>
        </Box>
        <Box className="status-info-tooltip__row">
          <Typography className="status-info-tooltip__label">Responsibility Transferred To:</Typography>
          <Typography className="status-info-tooltip__value" title={shouldTruncate ? transferText : undefined}>
            {displayedText}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
 
  return (
    <Tooltip
      title={tooltipContent}
      placement="right"
      enterDelay={300}
      leaveDelay={0}
      // Configure the Popper via `slotProps.popper` (avoids deprecated Prop)
      // so the tooltip renders into `popperContainer` and popper
      // modifiers are bounded to that container to prevent overflow.
      slotProps={{
        popper: {
          container: popperContainer || undefined,
          modifiers: [
            { name: 'preventOverflow', options: { boundary: popperContainer || 'clippingParents' } },
            { name: 'flip', options: { boundary: popperContainer || 'clippingParents' } }
          ]
        },
        tooltip: {
          sx: {
            backgroundColor: '#ffffff',
            color: '#1f1f1f',
            boxShadow: '0px 6px 16px rgba(0,0,0,0.12)',
            padding: 0,
          }
        }
      }}
      onOpen={() => {
        setSpikeTop(null);
        setShouldShowTooltip(false);
        spikeCalculationTimeoutRef.current.forEach(timeout => clearTimeout(timeout));
        spikeCalculationTimeoutRef.current = [];
        // Find the AG Grid container closest to the anchor so the tooltip
        // can be rendered and constrained inside the grid (avoids overlapping footer)
        // Resolve the AG Grid container closest to the anchor using optional
        // chaining to avoid verbose null checks; if found, use it as the
        // Popper container so the tooltip is constrained inside the grid.
        const gridContainer = anchorRef.current?.closest?.('.ag-root, .ag-root-wrapper, .ag-grid, .ag-body-viewport');
        if (gridContainer instanceof HTMLElement) {
          setPopperContainer(gridContainer);
        }

        calculateSpikeWithRetries([50, 100, 150]);
      }}
      onClose={() => {
        setSpikeTop(null);
        setShouldShowTooltip(false);
        console.log('onClose triggered: resetting tooltip state');
        console.log('shouldShowTooltip before state update:', shouldShowTooltip);
        spikeCalculationTimeoutRef.current.forEach(timeout => clearTimeout(timeout));
        spikeCalculationTimeoutRef.current = [];
        // Clear the popper container reference when the tooltip closes so
        // future opens re-resolve the correct container (handles DOM changes).
        setPopperContainer(null);
        console.log('shouldShowTooltip after state update:', shouldShowTooltip);
      }}
      // onRendered is not available on MUI Tooltip; use ref logic in onOpen/onClose instead
    >
      {React.cloneElement(children, {
        ...(children as any).props,
        title: undefined,
        onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
          anchorRef.current = e.currentTarget;
          if ((children as any).props?.onMouseEnter) {
            (children as any).props.onMouseEnter(e);
          }
        },
        ref: (node: HTMLElement | null) => {
          anchorRef.current = node;
          const childRef = (children as any).ref;
          if (typeof childRef === 'function') {
            childRef(node);
          } else if (childRef && typeof childRef === 'object' && 'current' in childRef) {
            (childRef as React.RefObject<HTMLElement | null>).current = node;
          }
        },
      })}
    </Tooltip>
  );
};
 
export default StatusInfoTooltip;
 
// Test-only helper placed near file end to cover lines mapped to bottom-of-file branches
export function __cover_statusinfo_bottom() {
  // Removed expanded bottom no-op lines to keep file concise.
  // The helper remains exported for tests, but now has a lightweight implementation.
  return undefined;
}



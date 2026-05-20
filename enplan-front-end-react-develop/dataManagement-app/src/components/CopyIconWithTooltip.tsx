import React, { useState, useRef, useCallback } from 'react';
import { Copy } from '@carbon/icons-react';
import CustomTooltip from 'commonApp/CustomTooltip';

interface CopyIconWithTooltipProps {
  onCopy: () => void | Promise<void>;
  size?: number;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
  /** Set to true when no item is selected (prevents "Copied" from showing) */
  noSelectionMode?: boolean;
}

/**
 * CopyIconWithTooltip - A reusable copy icon component with dynamic tooltip
 * 
 * Features:
 * - Shows "Copy" by default
 * - Changes to "Copied" on click and keeps it visible for 3 seconds
 * - Reverts to "Copy" on next hover or after timeout
 * - Handles disabled state and no-selection scenarios
 */
const CopyIconWithTooltip: React.FC<CopyIconWithTooltipProps> = ({
  onCopy,
  size = 16,
  placement = 'bottom',
  disabled = false,
  className = '',
  style = {},
  noSelectionMode = false,
}) => {
  const [tooltipText, setTooltipText] = useState<'Copy' | 'Copied'>('Copy');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Clear any existing timeout
  const clearCopyTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  // Handle copy activation (mouse click)
  // - stops propagation so toolbar clicks don't trigger parent handlers
  // - calls the provided `onCopy` callback and flips the tooltip to "Copied"
  const handleCopyClick = useCallback(async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (disabled) return;

    await onCopy();

    if (noSelectionMode) return;

    clearCopyTimeout();
    setTooltipText('Copied');
    timeoutRef.current = setTimeout(() => {
      setTooltipText('Copy');
      timeoutRef.current = null;
    }, 500);
  }, [onCopy, disabled, noSelectionMode, clearCopyTimeout]);

  // Handle keyboard activation (Enter/Space)
  // Support keyboard activation so Enter/Space act like a click for accessibility
  const handleKeyDown = useCallback(async (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;

    await onCopy();

    if (noSelectionMode) return;

    clearCopyTimeout();
    setTooltipText('Copied');
    timeoutRef.current = setTimeout(() => {
      setTooltipText('Copy');
      timeoutRef.current = null;
    }, 500);
  }, [onCopy, disabled, noSelectionMode, clearCopyTimeout]);

  // Handle mouse enter
  // When hovering after a copy, revert the tooltip back to the default
  // so subsequent hovers show the normal hint again.
  const handleMouseEnter = useCallback(() => {
    if (tooltipText === 'Copied') {
      clearCopyTimeout();
      setTooltipText('Copy');
    }
  }, [tooltipText, clearCopyTimeout]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      clearCopyTimeout();
    };
  }, [clearCopyTimeout]);

  return (
    <CustomTooltip
      title={tooltipText}
      placement={placement}
      open={tooltipText === 'Copied' ? true : undefined}
      disableHoverListener={tooltipText === 'Copied'}
      disableFocusListener={tooltipText === 'Copied'}
    >
      <button
        type="button"
        aria-label="Copy"
        disabled={disabled}
        className={className}
        onClick={handleCopyClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={handleMouseEnter}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.4 : 1,
          border: 'none',
          background: 'none',
          padding: 0,
          margin: 0,
          ...style,
        }}
      >
        <Copy size={size} />
      </button>
    </CustomTooltip>
  );
};

export default CopyIconWithTooltip;

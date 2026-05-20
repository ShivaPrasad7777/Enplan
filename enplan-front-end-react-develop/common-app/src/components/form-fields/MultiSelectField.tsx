import React, { useState, useRef, useEffect } from 'react';
import { Box, FormControl, Select, MenuItem, Chip, ListItemText } from '@mui/material';
import { Close, ChevronDown } from '@carbon/icons-react';
import CustomTooltip from '../common/CustomTooltip';
import CloseIcon from '../common/CloseIcon/CloseIcon';
import COMMON_MENU_PROPS from './menuConfig';
import CustomCheckbox from '../common/CustomCheckbox';
import runValidation, { ValidationRule } from './validation';
import {
  getSelectedValues,
  getMenuHeight,
  getFinalErrorFromError,
  getFinalErrorFromComputedError,
  getFinalErrorDisabled,
  getFinalErrorReadOnly,
  getFinalErrorMessageErrorTrue,
  getFinalErrorMessageComputedErrorTrue,
  getFinalErrorMessageDisabled,
  getFinalErrorMessageReadOnly
} from './MultiSelectFieldHelper';

// Helper utilities extracted to top-level to reduce component cognitive complexity
const detectRowPositions = (chipElements: NodeListOf<Element>): number[] => {
  const rowPositions: number[] = [];
  chipElements.forEach((chip) => {
    const top = (chip as HTMLElement).offsetTop;
    if (!rowPositions.includes(top)) {
      rowPositions.push(top);
    }
  });
  return rowPositions.sort((a, b) => a - b);
};

// Calculate average row height based on detected row positions to handle variable content and wrapping
const calculateAverageRowHeight = (rowPositions: number[]): number => {
  if (rowPositions.length < 2) return 22;
  const heights: number[] = [];
  for (let i = 1; i < rowPositions.length; i++) {
    heights.push(rowPositions[i] - rowPositions[i - 1]);
  }
  return Math.round(heights.reduce((a, b) => a + b, 0) / heights.length);
};

// Find the closest row index to the current scroll position for snapping behavior
const findClosestRow = (rowPositions: number[], scrollTop: number): number => {
  if (!rowPositions || rowPositions.length === 0) return 0;
  let closestRow = 0;
  let minDistance = Math.abs(scrollTop - rowPositions[0]);
  for (let i = 1; i < rowPositions.length; i++) {
    const distance = Math.abs(scrollTop - rowPositions[i]);
    if (distance < minDistance) {
      minDistance = distance;
      closestRow = i;
    }
  }
  return closestRow;
};

// Keyboard navigation helper to determine next highlighted index based on key press and current state
const getNextIndex = (key: string, currentIndex: number | null, optionsLength: number): number | null => {
  if (key === 'ArrowDown') {
    if (currentIndex === null || currentIndex < 0) return 0;
    if (currentIndex < optionsLength - 1) return currentIndex + 1;
    return -1; // Wrap to Select All
  } else if (key === 'ArrowUp') {
    if (currentIndex === null || currentIndex === 0) return -1; // Select All
    if (currentIndex <= -1) return optionsLength - 1; // Wrap to last option
    return currentIndex - 1;
  }
  return currentIndex;
};

// Top-level helper: compute final error boolean and message consistently
const computeFinalErrorAndMessage = ({
  disabled,
  readOnly,
  error,
  errorMessage,
  computedError,
  computedErrorMessage,
}: {
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  errorMessage?: string;
  computedError?: boolean;
  computedErrorMessage?: string;
}): [boolean, string | undefined] => {
  if (disabled) {
    return [getFinalErrorDisabled(), getFinalErrorMessageDisabled()];
  }
  if (readOnly) {
    return [getFinalErrorReadOnly(), getFinalErrorMessageReadOnly()];
  }
  if (typeof error === 'boolean') {
    return [getFinalErrorFromError(error), getFinalErrorMessageErrorTrue(errorMessage)];
  }
  if (typeof computedError === 'boolean') {
    return [getFinalErrorFromComputedError(computedError), getFinalErrorMessageComputedErrorTrue(computedErrorMessage)];
  }
  return [false, errorMessage];
};

interface MultiSelectFieldProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  width?: string | number;
  noOptionsMessage?: string;
  maxDropdownHeight?: number;
  error?: boolean;
  errorMessage?: string;
  validationRules?: ValidationRule[];
}
// CustomDeleteIcon for chips - reuse common CloseIcon without hover/tooltip
const CustomDeleteIcon: React.FC<{ onDelete: () => void }> = ({ onDelete }) => (
  <CloseIcon
    onClick={(e?: any) => { e?.stopPropagation?.(); onDelete(); }}
    size={14}
    ariaLabel="Cancel"
    disableHover={true}
    sx={{ width: 18, height: 18 }}
  />
);

const MultiSelectField: React.FC<MultiSelectFieldProps> = ({
  label,
  value,
  onChange,
  options = [],
  placeholder = '',
  disabled = false,
  readOnly = false,
  required = false,
  fullWidth = true,
  size = 'small',
  width = '100%',
  noOptionsMessage = 'No options available',
  maxDropdownHeight = 200,
  error = false,
  errorMessage,
  validationRules,
}) => {
  const [open, setOpen] = useState(false);
  // Tracks whether we previously modified `document.documentElement.style.overflow`
  // the menu position to avoid accidental page scroll during menu interactions.
  const [restoredOverflow, setRestoredOverflow] = useState(false);
  const [isXHovered, setIsXHovered] = useState(false);
  // Refs and state from both branches - merged
  const chipsContainerRef = useRef<HTMLDivElement>(null);
  const chipsContentRef = useRef<HTMLDivElement>(null);
  const [showScrollbar, setShowScrollbar] = useState(false);
  const [rowHeight, setRowHeight] = useState(22); // Default: chip height (18px) + gap (4px)
  const menuScrollRef = useRef<HTMLDivElement | null>(null);

  // Keyboard/menu interaction state merged from both branches
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [lastInteraction, setLastInteraction] = useState<'mouse' | 'keyboard' | 'touch' | 'unknown'>('unknown');

  // Menu appearance state
  const [menuEnableTransition, setMenuEnableTransition] = useState(false);
  const [menuMaxHeight, setMenuMaxHeight] = useState<number | undefined>(undefined);
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined);

  const selectedValues = getSelectedValues(value);
  const optionCount = options?.length ?? 0;
  const menuHeightPx = getMenuHeight(optionCount, maxDropdownHeight);

  const validationResult = runValidation(value, validationRules);
  // Compute final error state and message based on props and validation results
  const computedError = validationResult.error;
  const computedErrorMessage = validationResult.message;

  const [finalError, finalErrorMessage] = computeFinalErrorAndMessage({
    disabled,
    readOnly,
    error,
    errorMessage,
    computedError,
    computedErrorMessage,
  });

  // Shared handler for chip delete to eliminate duplication
  const handleChipDelete = (item: string) => {
    onChange?.(selectedValues.filter((v) => v !== item));
  };

  // Reference to the FormControl DOM node used as the anchor for the menu.
  // We read its `getBoundingClientRect()` to compute the input position
  const formControlRef = useRef<HTMLDivElement | null>(null);

  // No programmatic scroll manipulation: leave scroll behavior to user and browser

  // Helper function to detect row positions from chip elements (shared between useEffects)
  

  // Calculate row height by detecting actual row positions
  // Container shows exactly 2 rows, scrollbar appears when content exceeds 2 rows
  // Also supports fallback calculation based on content height
  useEffect(() => {
    const container = chipsContainerRef.current;
    const content = chipsContentRef.current;
    if (!container) {
      setShowScrollbar(false);
      return;
    }

    // Helper function to process row detection using content
    const processRowDetection = (chipElements: NodeListOf<Element>): void => {
      if (chipElements.length === 0) {
        setRowHeight(22); // Fallback: chip height (18px) + gap (4px)
        setShowScrollbar(false);
        return;
      }

      const rowPositions = detectRowPositions(chipElements);

      if (rowPositions.length >= 2) {
        const avgHeight = calculateAverageRowHeight(rowPositions);
        setRowHeight(avgHeight);
      } else if (rowPositions.length === 1) {
        // Single row - use chip height + gap
        const firstChip = chipElements[0] as HTMLElement;
        setRowHeight(firstChip.offsetHeight + 4); // chip height + gap
      } else {
        setRowHeight(22); // Fallback
      }

      // Show scrollbar when content has more than 2 rows
      setShowScrollbar(rowPositions.length > 2);
    };

    // Helper function to calculate scrollbar visibility based on content height
    const calculateScrollbarFromHeight = (): void => {
      const scrollHeight = container.scrollHeight;
      // Two lines = 2 * (chip height 18px + gap 4px) = 44px
      // Show scrollbar only when content height exceeds 2 lines
      const twoLinesHeight = 44;
      setShowScrollbar(scrollHeight > twoLinesHeight);
    };

    const calculateRowHeight = () => {
      // Use requestAnimationFrame to ensure DOM has fully updated
      requestAnimationFrame(() => {
        // If chipsContentRef is available, use row detection method
        if (content) {
          // Get all chip elements
          const chipElements = content.querySelectorAll('.form-field__chip-row');
          processRowDetection(chipElements);
        } else {
          // Fallback: Calculate if scrollbar should be visible based on content height
          calculateScrollbarFromHeight();
        }
      });
    };

    // Calculate immediately
    calculateRowHeight();

    // Set up ResizeObserver to handle container width changes (affects chip wrapping)
    const resizeObserver = new ResizeObserver(() => {
      calculateRowHeight();
    });

    resizeObserver.observe(container);
    if (content) {
      resizeObserver.observe(content);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, [selectedValues]);

  // Handle scroll snapping to rows - snaps when scrolling stops
  // This effect watches the chips container and snaps the scroll position
  // to the nearest row after the user stops scrolling to maintain row alignment.
  useEffect(() => {
    const container = chipsContainerRef.current;
    const content = chipsContentRef.current;
    if (!container || !content || !showScrollbar || rowHeight <= 0) return;

    let scrollTimer: NodeJS.Timeout;
    let isSnapping = false;

    // Helper function to find closest row position to current scroll
    const findClosestRow = (rowPositions: number[], scrollTop: number): number => {
      let closestRow = 0;
      let minDistance = Math.abs(scrollTop - rowPositions[0]);

      for (let i = 1; i < rowPositions.length; i++) {
        const distance = Math.abs(scrollTop - rowPositions[i]);
        if (distance < minDistance) {
          minDistance = distance;
          closestRow = i;
        }
      }
      return closestRow;
    };

    // Helper function to perform the snap animation
    // Smoothly scrolls the chips container to the target row position.
    const performSnap = (targetPosition: number): void => {
      isSnapping = true;
      container.scrollTo({ top: targetPosition, behavior: 'smooth' });
      // Reset snapping flag after animation completes
      setTimeout(() => {
        isSnapping = false;
      }, 300);
    };

    // Determine the nearest row to the current scroll position and snap to it
    const snapToRow = () => {
      if (isSnapping || !container) return;

      const chipElements = content.querySelectorAll('.form-field__chip-row');
      // Determine the nearest row to the current scroll position and snap to it
      const rowPositions = detectRowPositions(chipElements);


      // No need to snap if 2 or fewer rows since content fits without scrolling
      if (rowPositions.length <= 2) return;

      const scrollTop = container.scrollTop;
      const closestRow = findClosestRow(rowPositions, scrollTop);
      const minDistance = Math.abs(scrollTop - rowPositions[closestRow]);

      if (minDistance > 2) {
        performSnap(rowPositions[closestRow]);
      }
    };

    const handleScroll = () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        snapToRow();
         // Debounced scroll handler: waits for scroll to stop then triggers snapping
      }, 150);
    };

    const containerElement = container as HTMLElement;
    const hasScrollEnd = 'onscrollend' in containerElement;
    if (hasScrollEnd) {
      containerElement.addEventListener('scrollend', snapToRow, { passive: true });
    } else {
      container.addEventListener('scroll', handleScroll, { passive: true });
    }

    return () => {
      if (hasScrollEnd) {
        containerElement.removeEventListener('scrollend', snapToRow);
      } else {
        container.removeEventListener('scroll', handleScroll);
      }
      clearTimeout(scrollTimer);
    };
  }, [showScrollbar, rowHeight, selectedValues]);

  // Keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!open || options.length === 0) return;
    const nextIndex = getNextIndex(event.key, highlightedIndex, options.length);
    if (nextIndex !== null) {
      event.preventDefault();
      setLastInteraction('keyboard');
      setHighlightedIndex(nextIndex);
    }
  };

  // Extracted handlers and render helpers to reduce JSX complexity
  const handleMenuOpen = () => {
    setOpen(true);
    setMenuEnableTransition(false);
    try {
      const el = formControlRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const availBelow = Math.max(48, Math.floor(window.innerHeight - rect.bottom - 16));
        const finalMax = menuHeightPx ? Math.min(availBelow, menuHeightPx) : availBelow;
        setMenuMaxHeight(finalMax);
        setMenuWidth(Math.floor(rect.width));
        setTimeout(() => setMenuEnableTransition(true), 80);
      }
    } catch (e) {
      // ignore
    }
  };

  const handleMenuClose = () => {
    try {
      if (restoredOverflow && typeof document !== 'undefined') {
        document.documentElement.style.overflow = '';
        setRestoredOverflow(false);
      }
    } catch (err) {
      // ignore
    }
    setOpen(false);
    setMenuEnableTransition(false);
    setHighlightedIndex(null);
  };

  // Render helper for the placeholder text when no values are selected
  const renderPlaceholder = () => (
    <span className="form-field__placeholder">{placeholder}</span>
  );

  // Handler for "Select All" checkbox click - toggles selection of all options
  const handleSelectAllClick = (allSelected: boolean) => (e: React.MouseEvent) => {
    e.stopPropagation();
    const opts = options ?? [];
    if (allSelected) {
      onChange?.([]);
    } else {
      onChange?.([...opts]);
    }
  };

  // Handler for individual option checkbox click - toggles selection of a specific option
  const handleOptionCheckboxClick = (opt: string) => (e: React.MouseEvent) => {
    e.stopPropagation();
    const isSelected = selectedValues.indexOf(opt) > -1;
    if (isSelected) {
      onChange?.(selectedValues.filter((v) => v !== opt));
    } else {
      onChange?.([...selectedValues, opt]);
    }
  };

  // Render helper for the "Select All" menu item, including checkbox state and close button
  const renderSelectAllItem = () => {
    const total = options?.length ?? 0;
    const allSelected = total > 0 && (options || []).every((opt) => selectedValues.indexOf(opt) > -1);
    return (
      <>
        <MenuItem
          key="__select_all__"
          value="__select_all__"
          className="form-field__select-all-item"
          data-highlight-index={-1}
          aria-selected={highlightedIndex === -1}
          sx={{
            backgroundColor: highlightedIndex === -1 && lastInteraction === 'keyboard' ? '#f5f5f5 !important' : '#fff',
            display: 'flex',
            alignItems: 'center',
            '&:hover': {
              backgroundColor: !isXHovered ? '#F2F2F01' : '#fff',
            },
          }}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
        >
          <CustomCheckbox
            checked={allSelected}
            sx={{ mr: '12px' }}
            onClick={handleSelectAllClick(allSelected)}
          />
          <ListItemText
            primary="Select All"
            slotProps={{
              primary: {
                fontFamily: `'Inter18pt-Regular', 'Inter 18pt', sans-serif`,
                fontWeight: 600,
                fontStyle: 'normal',
                fontSize: '12px',
              },
            }}
            sx={{ color: '#5F6368' }}
          />
          <CustomTooltip title="Close" placement="bottom">
            <Box
              id="select-all-close-icon"
              data-testid="cancel-button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                setIsXHovered(false);
              }}
              onMouseEnter={() => setIsXHovered(true)}
              onMouseLeave={() => setIsXHovered(false)}
              onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                borderRadius: '4px',
                width: 24,
                height: 24,
                transition: 'background 0.2s',
                ml: 'auto',
                background: isXHovered ? '#F2F2F0' : 'transparent',
              }}
            >
              <Close size={18} />
            </Box>
          </CustomTooltip>
        </MenuItem>
        <Box key="divider" className="form-field__divider" />
      </>
    );
  };

  // Render helper for the menu options, including individual option items and "Select All" item
  const renderMenuOptions = () => {
    if (optionCount > 0) {
      return [
        renderSelectAllItem(),
        ...(options ?? []).map((opt, idx) => (
          <MenuItem
            key={opt}
            value={opt}
            className="form-field__multiselect-menu-item"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onMouseEnter={() => { setLastInteraction('mouse'); setHighlightedIndex(idx); }}
            onFocus={() => { if (lastInteraction === 'keyboard') { setHighlightedIndex(idx); } }}
            data-highlight-index={idx}
            tabIndex={-1}
            sx={{
              backgroundColor: highlightedIndex === idx && lastInteraction === 'keyboard' ? '#f5f5f5 !important' : 'transparent',
              '&:hover': { backgroundColor: '#f5f5f5 !important' },
            }}
          >
            <CustomCheckbox
              checked={selectedValues.indexOf(opt) > -1}
              sx={{ mr: '12px' }}
              onClick={handleOptionCheckboxClick(opt)}
            />
            <ListItemText
              primary={opt}
              slotProps={{ primary: { fontFamily: `'Inter18pt-Regular', 'Inter 18pt', sans-serif`, fontWeight: 400, fontStyle: 'normal', fontSize: '12px' } }}
            />
          </MenuItem>
        )),
      ];
    }
    return (
      <MenuItem key="no-options" value="__no_options__" disabled className="form-field__multiselect-menu-item">
        <ListItemText
          primary={noOptionsMessage}
          slotProps={{ primary: { fontFamily: `'Inter18pt-Regular', 'Inter 18pt', sans-serif`, fontWeight: 400, fontStyle: 'normal', fontSize: '12px' } }}
          sx={{ color: '#5F6368' }}
        />
      </MenuItem>
    );
  };

  // Render helper for individual chips representing selected values, including truncation and tooltip for long text
  const renderChip = (item: string) => {
    const isTruncated = item.length > 24;
    const displayText = isTruncated ? `${item.substring(0, 24)}...` : item;
    const chipCommonProps = {
      onDelete: () => handleChipDelete(item),
      deleteIcon: <CustomDeleteIcon onDelete={() => handleChipDelete(item)} />,
      size: 'small' as const,
      sx: {
        position: 'relative',
        backgroundColor: '#FFFFFF',
        border: '1px dashed #E0E0E0',
        borderRadius: '6px',
        color: '#333',
        height: '18px',
        display: 'inline-flex',
        alignItems: 'center',
        px: 0.5,
        cursor: 'text',
        maxWidth: '100%',
      },
    };

    // If the text is truncated, wrap the chip label in a tooltip to show the full text on hover
    if (isTruncated) {
      return (
        <Chip
          key={item}
          label={
            <CustomTooltip title={item} placement="bottom">
              <Box sx={{ boxSizing: 'border-box', fontFamily: `'InterTight-Regular', 'Inter Tight', sans-serif`, fontWeight: 400, fontStyle: 'normal', fontSize: '10px', color: '#5F6368', textAlign: 'left', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>{displayText}</Box>
            </CustomTooltip>
          }
          {...chipCommonProps}
        />
      );
    }
// For non-truncated text, render the chip label directly without a tooltip
    return (
      <Chip
        key={item}
        label={<Box sx={{ boxSizing: 'border-box', fontFamily: `'InterTight-Regular', 'Inter Tight', sans-serif`, fontWeight: 400, fontStyle: 'normal', fontSize: '10px', color: '#5F6368', textAlign: 'left', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>{displayText}</Box>}
        {...chipCommonProps}
      />
    );
  };

  // Ensure the highlighted menu item is visible inside the menu when navigating by keyboard
  useEffect(() => {
    if (!open) return;
    const menuNode = menuScrollRef.current;
    if (!menuNode) return;
    try {
      if (highlightedIndex === null) return;
      const el = menuNode.querySelector(`[data-highlight-index="${highlightedIndex}"]`);
      if (el) {
        el.scrollIntoView({ block: 'nearest' });
      }
    } catch (e) {
      // ignore
    }
  }, [highlightedIndex, open]);

  // Reset highlight and interaction state when menu opens
  useEffect(() => {
    if (open) {
      setHighlightedIndex(null); // Reset the highlighted index to ensure no item is pre-selected when the menu opens
      setLastInteraction('unknown');
    }
  }, [open]);

  // Main render of the MultiSelectField component, including label, FormControl with Select and custom menu, error message, and chips container
  return (
    <Box
      // Container for the MultiSelectField component with styling and accessibility features
      sx={{ width, position: 'relative' }}
      className={required ? 'form-field form-field--required' : 'form-field'}
      onKeyDown={(e: React.KeyboardEvent) => {
        // Handles keyboard events for accessibility and interaction
        handleKeyDown(e);
      }}
      tabIndex={0} // Makes the container focusable for keyboard navigation
    >
      {/* Render the label for the field */}
      <label className="form-field__label">{label}</label>

      <FormControl 
        variant="outlined" 
        fullWidth={fullWidth} 
        size={size} 
        disabled={disabled}
        error={finalError}
        sx={{
          position: 'relative',
          '& .MuiSelect-icon': {
            display: 'none', // Hide default MUI dropdown icon
          },
        }}
        // Attach ref so we can compute the input's position for menu placement
        ref={formControlRef}
      >
        {/* Render the dropdown menu and chips container */}
        <Select<string[]>
          multiple
          value={selectedValues}
          onChange={() => {
            // Disabled default onChange behavior - selections now handled by direct checkbox clicks
            // This prevents unintended selections when clicking on text areas of menu items
          }}
          onOpen={handleMenuOpen}// Custom handler to compute menu dimensions and enable transition after opening 
          onClose={handleMenuClose}// Custom handler to reset state and restore overflow when menu closes
          open={open}
          displayEmpty
          className="form-field__multiselect"
          renderValue={() => !open ? renderPlaceholder() : ''}// Custom renderValue to show placeholder when closed, empty when open (since we show chips below)
          MenuProps={{
            // PaperProps uses a class toggle so we can selectively enable
           
            PaperProps: {
              className: 'form-field__menu-paper', // Assigns a specific class for styling the dropdown menu
              'data-interaction': lastInteraction || 'keyboard', // Tracks the last interaction type (keyboard/mouse) for conditional styling
              ref: (node: HTMLDivElement | null) => {
                menuScrollRef.current = node;
              },
              onKeyDown: (e: React.KeyboardEvent) => {
                handleKeyDown(e);// Ensure keyboard navigation works within the menu
              },
              sx: {
                mt: 0.5,
                opacity: menuEnableTransition ? 1 : 0,
                transform: menuEnableTransition ? 'translateY(0px)' : 'translateY(-4px)',
                maxHeight: menuMaxHeight ?? menuHeightPx,
                overflowY: 'auto',
                color: '#5F6368',
                fontWeight: 400,
                zIndex: 30000,
                width: menuWidth ? `${menuWidth}px` : 'auto',
                minWidth: menuWidth ? `${menuWidth}px` : 'auto',
                boxSizing: 'border-box',
                '&::-webkit-scrollbar': {
                  width: '6px',
                },
                '&::-webkit-scrollbar-track': {
                  background: '#f1f1f1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb': {
                  background: '#c1c1c1',
                  borderRadius: '3px',
                },
                '&::-webkit-scrollbar-thumb:hover': {
                  background: '#a8a8a8',
                },
              },
            },
            // Fix cursor pointer persisting across screen: ensure backdrop uses default cursor
            BackdropProps: {
              sx: {
                cursor: 'default',
              },
            },
            MenuListProps: {
              autoFocus: false,
              autoFocusItem: false,
            },
            // Spread common menu configuration
            ...COMMON_MENU_PROPS,
            // Override specific props after spreading
            anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
            transformOrigin: { vertical: 'top', horizontal: 'left' },
            disableAutoFocusItem: true,
          }}
        >
          {renderMenuOptions()}
        </Select>
        {/* Custom dropdown icon - positioned relative to FormControl */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            right: '8px',
            transform: `translateY(-50%) ${open ? 'rotate(180deg)' : 'rotate(0deg)'}`,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '16px',
            height: '16px',
            transition: 'transform 0.2s ease',
            zIndex: 1,
          }}
        >
          <ChevronDown size={16} style={{ color: '#666' }} />
        </Box>
      </FormControl>

      {finalError && finalErrorMessage && (
        <Box className="form-field__error-message">
          {finalErrorMessage}
        </Box>
      )}

      {/* Chips container for selected values */}
      <Box 
        ref={chipsContainerRef}
        className="form-field__chips-container"
        sx={{
          overflowY: showScrollbar ? 'auto' : 'hidden',
          height: rowHeight > 0 ? `${rowHeight * 2}px` : '44px', // Exactly 2 rows, fallback to 44px
          minHeight: '44px', // Ensure minimum height
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#f1f1f1',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#c1c1c1',
            borderRadius: '3px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: '#a8a8a8',
          },
        }}
      >
        {/* Render chips */}
        {selectedValues.filter(item => item && item.trim() !== '' && item !== '[]').map((item) => {
          // Filter out invalid or empty selected values, then map each valid value to render a chip
          return (
            <Box
              key={item}
              className="form-field__chip-row"
              sx={{ display: 'inline-flex', alignItems: 'center' }}
            >
              {renderChip(item)}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default MultiSelectField;
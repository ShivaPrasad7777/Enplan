import React, { useState, useRef } from 'react';
import { Box, FormControl, Select, MenuItem, SelectChangeEvent, ListItemText, Tooltip } from '@mui/material';
import { ChevronDown } from '@carbon/icons-react';
import './styles.scss';
import COMMON_MENU_PROPS from './menuConfig';
import runValidation, { ValidationRule } from './validation';

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  error?: boolean;
  errorMessage?: string;
  width?: string | number;
  validationRules?: ValidationRule[];
  onOpen?: () => void;
  onClose?: () => void;
    // Optional placeholder shown when no value is selected
  customIcon?: React.ReactNode;
  iconTooltip?: string;
  onIconClick?: (e: React.MouseEvent) => void;
  onFieldClick?: (e: React.MouseEvent) => void;
}

const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  onChange,
  options = [],
  placeholder = '',
  disabled = false,
  readOnly = false,
  validationRules,
  required = false,
  fullWidth = true,
  size = 'small',
  error = false,
  errorMessage,
  width = '100%',
  onOpen,
  onClose,
 // Optional placeholder shown when no value is selected
  customIcon,
  iconTooltip,
  onIconClick,
  onFieldClick,
}) => {
  // State to manage the open/close status of the dropdown menu
  const [open, setOpen] = useState(false);

  // Tracks whether we previously modified `document.documentElement.style.overflow`
  const [restoredOverflow, setRestoredOverflow] = useState(false);

  // Validation result and error message computation
  const validationResult = runValidation(value, validationRules);
  const computedError = validationResult.error;
  const computedErrorMessage = validationResult.message;
  // Compute the final error state
  const finalError = !(disabled || readOnly) && (error || computedError);

  // Extracted helper: compute the final error message
  const computeFinalErrorMessage = (): string | undefined => {
    if (disabled || readOnly) return undefined;
    if (error && errorMessage) return errorMessage;
    if (computedError) return computedErrorMessage;
    return errorMessage;
  };

  const finalErrorMessage = computeFinalErrorMessage();

  // Ref for managing the FormControl DOM node
  const formControlRef = useRef<HTMLDivElement | null>(null);

  // Approximate menu item height (px). Adjust slightly for `size` to keep
  // the visible area to ~5 items and enable scrolling for the rest.
  const MENU_ITEM_HEIGHT = size === 'small' ? 40 : 48;
  // Ref for the menu paper element to manage dynamic styles and attributes based on interaction type
  const menuPaperRef = useRef<HTMLDivElement | null>(null);

  // State for menu appearance and interaction
  const [menuEnableTransition, setMenuEnableTransition] = useState(false);
  const [menuMaxHeight, setMenuMaxHeight] = useState<number | undefined>(undefined);
  const [menuWidth, setMenuWidth] = useState<number | undefined>(undefined);
  const [lastInteraction, setLastInteraction] = useState<'keyboard' | 'mouse' | null>(null);

  // Helper function to determine if the menu should render inside a portal
  const disablePortalForMenu = (): boolean => {
    try {
      const el = formControlRef.current as HTMLElement | null;
      const panel = el?.closest?.('.panel, .reusable-panel-wrapper') as HTMLElement | null;
      if (!panel) return false; // not inside a panel → keep portal enabled
      const ariaHidden = panel?.getAttribute?.('aria-hidden'); // Replaced with optional chaining
      if (ariaHidden === 'true') {
        // Panel is hidden from AT — render menu in portal (do not disable portal)
        return false;
      }
      // Otherwise render inside the panel to avoid flicker
      return true;
    } catch (e) {
      return false;
    }
  };

  // Update data-interaction attribute reactively when lastInteraction changes
  React.useEffect(() => {
    if (menuPaperRef.current) {
      menuPaperRef.current.setAttribute('data-interaction', lastInteraction ?? 'keyboard');
      // DEBUG: trace interaction changes and where the menu is rendered
      try {
        // eslint-disable-next-line no-console
        console.debug('SelectField: menuPaperRef update', {
          menuPaper: menuPaperRef.current,
          lastInteraction,
          insidePanel: !!formControlRef.current?.closest?.('.panel, .reusable-panel-wrapper'),
        });
      } catch (e) {
        // ignore
      }
    }
  }, [lastInteraction]);

  // (Removed unused `handleOpen` helper — logic is handled inline in the Select `onOpen`.)

  // Extracted helper: handle closing the menu and restoring state
  const handleClose = (): void => {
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
    if (onClose) onClose();
  };

  // Extracted helper: render the selected value or placeholder
  const renderValueFn = (selected: unknown) => {
    if ((!selected || (selected as string) === '') && !open) {
      return <span className="form-field__placeholder">{placeholder}</span>;
    }
    return (selected as string) || '';
  };

  return (
    <Box sx={{ width, position: 'relative' }} className={required ? 'form-field form-field--required' : 'form-field'}>
      {/* Render the label for the field */}
      <label className="form-field__label">{label}</label>

      <FormControl
        variant="outlined"
        fullWidth={fullWidth}
        size={size}
        disabled={disabled}
        error={finalError}
        required={required}
        sx={{
          position: 'relative',
          '& .MuiSelect-icon': {
            display: 'none', // Hide default MUI dropdown icon
          },
          // Prevent flex stretch from affecting FormControl height in flex layouts
          // This ensures icon positioning works correctly in all contexts
          alignSelf: 'flex-start',
        }}
        // Attach ref so we can compute the input's position for menu placement
        ref={formControlRef}
        // If `onFieldClick` is provided, we want to trigger it when the user clicks anywhere on the field 
        onClick={(e) => {
          if (onFieldClick) {
            e.preventDefault();
            e.stopPropagation();
            onFieldClick(e);
          }
        }}
      >
        <Select
          value={value ?? ''}// Ensure value is never undefined to avoid uncontrolled component issues
          style={{ color: '#5F6368', fontWeight: 400 }}
          onChange={(e: SelectChangeEvent<string>) => onChange(e.target.value)}
          // If `onFieldClick` is provided, we control the open state externally and disable the default open behavior of the Select component. This allows the parent component to handle opening (e.g. show a custom picker) when the field is clicked.
          open={onFieldClick ? false : undefined}
          onKeyDown={(e: React.KeyboardEvent) => {
            // Immediately switch to keyboard mode when arrow keys are pressed
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
              setLastInteraction('keyboard');
            }
          }}
          onOpen={() => {
            // onOpen: prepare menu sizing and temporarily disable transitions
            setOpen(true);
            setMenuEnableTransition(false);
            // Initialize to keyboard mode to ensure keyboard navigation works immediately
            setLastInteraction('keyboard');
            if (onOpen) onOpen();
           // Compute available space and set menu max height to avoid overflow
            try {
              const el = formControlRef.current;
              if (el) {
                const rect = el.getBoundingClientRect();
                // Available space below the input (viewport)
                const availBelow = Math.max(48, Math.floor(window.innerHeight - rect.bottom - 16));
                // Show at most 5 items' worth of height; remaining items scroll.
                const visibleItems = 5;
                const finalMax = Math.min(availBelow, MENU_ITEM_HEIGHT * visibleItems);
                setMenuMaxHeight(finalMax);
                // Set menu width to match input width so options don't expand beyond the field
                setMenuWidth(Math.floor(rect.width));
                // If very limited space, temporarily disable document scrolling
                if (availBelow < 150 && typeof document !== 'undefined') {
                  document.documentElement.style.overflow = 'hidden';
                  setRestoredOverflow(true);
                }
                // enable CSS transitions after Popper has placed the menu
                setTimeout(() => setMenuEnableTransition(true), 80);
              }
            } catch (e) {
            console.error('Error computing menu placement:', e); 
            }
          }}
          // Restore any temporary document overflow changes and clear the open flag
          onClose={handleClose}// Use extracted helper to handle menu close and state cleanup
          className={required ? 'required-select form-field__select' : 'form-field__select'}
          displayEmpty
          renderValue={renderValueFn}
          required={required}
          MenuProps={{
            autoFocus: true,
            // intentionally stable to make DOM lookups reliable across builds.
            PaperProps: {
              // Toggle CSS class to selectively allow transitions after placement
              className: `form-field__menu-paper ${menuEnableTransition ? 'form-field__menu-paper--with-transition' : 'form-field__menu-paper--no-transition'}`,
              'data-interaction': lastInteraction ?? 'keyboard',
              ref: menuPaperRef,
              // Track user interaction type (mouse or keyboard) for conditional styling or behavior
              // Use onMouseMove instead of onMouseEnter to detect actual mouse movement,
              // not just the menu opening under a stationary cursor
              onMouseMove: () => setLastInteraction('mouse'),
              onMouseLeave: () => setLastInteraction('keyboard'),
              onKeyDown: (e: React.KeyboardEvent) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                  setLastInteraction('keyboard');
                }
              },
              sx: {
                // When transitions are enabled we animate opacity/translate
                mt: 1,
                opacity: menuEnableTransition ? 1 : 0,
                transform: menuEnableTransition ? 'translateY(0px)' : 'translateY(-4px)',
                // Default to showing up to 5 items if menuMaxHeight not yet computed
                maxHeight: menuMaxHeight ?? MENU_ITEM_HEIGHT * 5,
                overflowY: 'auto',
                color: '#5F6368',
                fontWeight: 400,
                zIndex: 30000,
                // Set menu width to match input width so options don't expand beyond the field
                width: menuWidth ? `${menuWidth}px` : 'auto',
                minWidth: menuWidth ? `${menuWidth}px` : 'auto',
                boxSizing: 'border-box',
              },
              style: {
                // ensure box-sizing so maxHeight is respected
                boxSizing: 'border-box',
              },
            },
            // Fix cursor pointer persisting across screen: ensure backdrop uses default cursor
            BackdropProps: {
              sx: {
                cursor: 'default',
              },
            },
            // Keep portal rendering so the menu is not clipped by ancestors.
            // Use shared Popper/Menu configuration to avoid duplication.
            disablePortal: disablePortalForMenu(),
            // Prevent the menu from being rendered in a separate DOM node (portal)
            disableScrollLock: true,
            // Allow the page to scroll even when the menu is open
            ...COMMON_MENU_PROPS,
          }}
        >
          {options.map((option) => (
            <MenuItem 
              key={option} 
              value={option} 
              className="form-field__menu-item"
              onMouseMove={() => {
                // Only switch to mouse mode on actual mouse movement
                setLastInteraction('mouse');
              }}
              onFocus={(e) => {
                // Detect keyboard focus using :focus-visible matching
                try {
                  const target = e.target as HTMLElement;
                  const isFocusVisible = target?.matches?.(':focus-visible') ?? false;
                  // DEBUG: log focus events on menu items
                  // eslint-disable-next-line no-console
                  console.debug('SelectField: MenuItem onFocus', { option, isFocusVisible, lastInteraction });
                  if (isFocusVisible) {
                    setLastInteraction('keyboard');
                  }
                } catch (err) {
                  // ignore
                }
              }}
              onKeyDown={(e) => {
                // Detect keyboard navigation on menu items
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
                  setLastInteraction('keyboard');
                }
              }}
            >
              <ListItemText
                primary={option}
                slotProps={{
                  primary: {
                    fontFamily: `'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'`,
                    fontWeight: 400,
                    color: '#5F6368',// Ensure menu item text matches the design spec
                    fontStyle: 'normal',
                    fontSize: '12px',
                  },
                }}
              />
            </MenuItem>
          ))}
        </Select>

        {/* Custom dropdown icon */}
        <Box
          className="form-field__dropdown-icon"
          data-open={open}
          onClick={onIconClick}
          sx={{
            position: 'absolute',
            top: '50%',
            right: '8px',
            // Rotate the chevron when open (unless a custom icon is provided)
            transform: `translateY(-50%) ${open && !customIcon ? 'rotate(180deg)' : 'rotate(0deg)'}`,
            pointerEvents: onIconClick ? 'auto' : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '16px',
            height: '16px',
            transition: 'transform 0.2s ease',
            zIndex: 1,
            // Show pointer cursor only when icon is clickable
            cursor: onIconClick ? 'pointer' : 'default',
          }}
        >
          {/* If an `iconTooltip` is provided, wrap the icon with a Tooltip component */}
          {iconTooltip ? (
            <Tooltip title={iconTooltip} arrow placement="top">
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {customIcon || <ChevronDown size={16} style={{ color: '#666' }} />}
              </Box>
            </Tooltip>
          ) : (
            customIcon || <ChevronDown size={16} style={{ color: '#666' }} />
          )}
        </Box>

        {/* Display error message if validation fails */}
        {finalError && finalErrorMessage && <Box className="form-field__error-message">{finalErrorMessage}</Box>}
      </FormControl>
    </Box>
  );
};

export default SelectField;

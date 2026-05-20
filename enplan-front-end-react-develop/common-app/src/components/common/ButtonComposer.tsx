import React from 'react';
import { Box } from '@mui/material';
import ActionButton from '../form-fields/ActionButton';
import CustomTooltip from './CustomTooltip';

type ButtonVariant = 'icon-only' | 'icon-text' | 'text-only';

export type ComposerButton = {
  id?: string | number;
  icon?: React.ReactNode;
  text?: React.ReactNode;
  variant?: ButtonVariant;
  onClick?: (e?: React.MouseEvent) => void;
  disabled?: boolean;
  // If provided, controls whether a vertical divider is rendered after this button
  dividerAfter?: boolean;
  // allows passing ActionButton variant values through for text-only ActionButton usage
  actionVariant?: 'validate' | 'setup' | 'prototype';
  sx?: any;
  // Per-button overrides
  textColor?: string;
  iconColor?: string;
  bgColor?: string;
  hoverBg?: string;
  width?: string | number;
  height?: string | number;
  padding?: string | number;
  contentSx?: any;
  textSx?: any;
  iconSx?: any;
  // Disable Material ripple effect on Button when true
  disableRipple?: boolean;
  // Optional tooltip text to show on hover. If provided the button will be
  // wrapped with the common `CustomTooltip` and positioned centered below
  // the button. This works for icon-only and icon+text variants.
  tooltip?: string;
  tooltipPlacement?: 'bottom' | 'top' | 'left' | 'right';
  tooltipArrow?: boolean;
  tooltipFollowCursor?: boolean;
  // Optional controlled tooltip props passed through to CustomTooltip
  tooltipOpen?: boolean;
  tooltipDisableHover?: boolean;
  tooltipDisableFocus?: boolean;
  // Optional DOM event handlers forwarded to the underlying button
  onMouseEnter?: (e: React.MouseEvent) => void;
  onMouseLeave?: (e: React.MouseEvent) => void;
};

export interface ButtonComposerProps {
  buttons: ComposerButton[];
  showDividers?: boolean; // vertical dividers between buttons
  // Optional override for the divider style (scoped to caller)
  dividerSx?: any;
  // Layout direction for the composer. Defaults to horizontal row to preserve
  // existing behavior. Use 'column' for vertical stacking (e.g. menus).
  direction?: 'row' | 'column';
  // Optional override for the main container's sx (e.g., to customize gap)
  containerSx?: any;
}

// Small vertical divider used between icon-only buttons.
// Use explicit horizontal margins and center alignment so it sits consistently
// between the icon buttons (matches the manual VerticalDivider placement).
const smallVerticalDividerSx = {
  width: '1px',
  minWidth: '1px',
  maxWidth: '1px',
  boxSizing: 'content-box',
  height: '16px',
  backgroundColor: '#e0e0e0',
  marginLeft: '6px',
  marginRight: '6px',
  alignSelf: 'center',
};

// Styles for icon-only action buttons (matches getButtonStyles)
const iconOnlyButtonSx = {
  width: '33px',
  height: '22px',
  padding: 0,
  minWidth: 0,
  borderRadius: '4px',
  border: 'none',
  backgroundColor: 'transparent',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '&:hover': {
    backgroundColor: 'rgba(242,242,240,1)'
  }
};

// Styles matching Form Header action button (icon + text)
const formHeaderActionSx = {
  position: 'relative' as const,
  width: '132px',
  height: '26px',
  background: 'inherit',
  backgroundColor: 'transparent',
  border: 'none',
  borderRadius: '5px',
  boxShadow: 'none',
  textTransform: 'none' as const,
  px: 1.5,
  transition: 'background-color 0.2s ease',
  '&:hover': {
    backgroundColor: 'rgba(0, 81, 171, 1)',
    boxShadow: 'none'
  }
};

const formHeaderTextSx = {
  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontStyle: 'normal' as const,
  fontSize: '12px',
  fontWeight: 400,
  color: '#D0F0FF',
  lineHeight: '20px'
};

/**
 * ButtonComposer
 * Renders one or more buttons according to a composer configuration.
 * Supports icon-only, icon+text (form header style) and text-only (login style via ActionButton).
 * Each button accepts per-button overrides which only affect that button.
 */
const ButtonComposer = React.forwardRef<HTMLDivElement, ButtonComposerProps>(({ buttons, showDividers = false, dividerSx, direction = 'row', containerSx }, ref) => {
  if (!buttons || buttons.length === 0) return null;

  return (
    <Box
      ref={ref}
      sx={{
        display: 'flex',
        flexDirection: (direction ?? 'row') as any,
        alignItems: direction === 'column' ? 'stretch' : 'center',
        gap: 0,
        ...(containerSx ?? {})
      }}
    >
      {buttons.map((btn, idx) => {
        const key = btn.id ?? idx;
        let variant: ButtonVariant;
        if (btn.variant != null) {
          variant = btn.variant;
        } else if (btn.icon && !btn.text) {
          variant = 'icon-only';
        } else if (btn.text && !btn.icon) {
          variant = 'text-only';
        } else {
          variant = 'icon-text';
        }

        // Respect per-button `dividerAfter` when provided; default behavior
        // preserves existing behavior (render divider after each button except last).
        const renderDivider = showDividers && (btn.dividerAfter ?? true) && idx < buttons.length - 1;

        // Build per-button sx merging defaults with explicit overrides
        const mergeDimensionSx = (base: any) => ({
          ...base,
          ...(btn.width ? { width: btn.width } : {}),
          ...(btn.height ? { height: btn.height } : {}),
          ...(btn.padding ? { padding: btn.padding } : {}),
          ...(btn.bgColor ? { backgroundColor: btn.bgColor } : {}),
          '&:hover': {
            ...(base['&:hover'] ?? {}),
            ...(btn.hoverBg ? { backgroundColor: btn.hoverBg } : {})
          }
        });

        // Render an icon and merge any requested `iconColor` into its style.
        // Preserves original icon props when possible and supports non-element icons.
        const renderIconWithColor = (icon?: React.ReactNode) => {
          if (!icon) return icon;
          if (React.isValidElement(icon)) {
            const existingStyle = (icon.props as any).style ?? {};
            const mergedStyle = { ...(existingStyle ?? {}), ...(btn.iconColor ? { color: btn.iconColor } : {}) };
            return React.cloneElement(icon, { style: mergedStyle, ...icon.props });
          }
          // If it's not an element (e.g., string) just return as-is
          return icon;
        };

        // Optionally wrap a button element with a tooltip. Supports controlled
        // tooltip flags (open/disable listeners) so callers can force visibility
        // (used for the copy -> "Copied" behaviour).
        const wrapWithTooltip = (el: React.ReactElement) => (
          btn.tooltip ? (
            <CustomTooltip
              title={btn.tooltip}
              placement={btn.tooltipPlacement ?? 'bottom'}
              arrow={btn.tooltipArrow ?? true}
              followCursor={btn.tooltipFollowCursor ?? false}
              open={btn.tooltipOpen}
              disableHoverListener={btn.tooltipDisableHover}
              disableFocusListener={btn.tooltipDisableFocus}
            >
              {el}
            </CustomTooltip>
          ) : el
        );

        // Helper to build the ActionButton with shared handlers
        const buildActionButton = (variantType: ButtonVariant) => {
          const commonProps: any = {
            icon: renderIconWithColor(btn.icon),
            onClick: (e: React.MouseEvent<HTMLButtonElement>) => btn.onClick && btn.onClick(e),
            onMouseEnter: (e: React.MouseEvent) => btn.onMouseEnter && btn.onMouseEnter(e),
            onMouseLeave: (e: React.MouseEvent) => btn.onMouseLeave && btn.onMouseLeave(e),
            disabled: btn.disabled,
            sx: mergeDimensionSx({ ...(variantType === 'icon-only' ? iconOnlyButtonSx : {}), ...(btn.sx ?? {}) }),
            textColor: btn.textColor,
            contentSx: btn.contentSx,
            disableRipple: btn.disableRipple,
          };

          // Icon + text variant: merge form-header styles and apply text-specific props
          if (variantType === 'icon-text') {
            return (
              <ActionButton
                {...commonProps}
                text={btn.text}
                sx={mergeDimensionSx({ ...formHeaderActionSx, ...(btn.sx ?? {}) })}
                contentSx={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', ...(btn.contentSx ?? {}) }}
                textSx={{ ...formHeaderTextSx, ...(btn.textColor ? { color: btn.textColor } : {}), ...(btn.textSx ?? {}) }}
              />
            );
          }

          // Text-only variant: pass through variant prop and text styling
          if (variantType === 'text-only') {
            return (
              <ActionButton
                {...commonProps}
                text={btn.text}
                variant={btn.actionVariant ?? 'prototype'}
                sx={mergeDimensionSx(btn.sx ?? {})}
                textSx={btn.textSx}
              />
            );
          }

          // default: icon-only
          return (
            <ActionButton
              {...commonProps}
              sx={mergeDimensionSx({ ...iconOnlyButtonSx, ...(btn.sx ?? {}) })}
            />
          );
        };

        return (
          <React.Fragment key={key}>
            {variant === 'icon-only' && (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {wrapWithTooltip(buildActionButton('icon-only'))}
              </Box>
            )}

            {variant === 'icon-text' && (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {wrapWithTooltip(buildActionButton('icon-text'))}
              </Box>
            )}

            {variant === 'text-only' && (
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {wrapWithTooltip(buildActionButton('text-only'))}
              </Box>
            )}

            {renderDivider && <Box sx={dividerSx ?? smallVerticalDividerSx} />}
          </React.Fragment>
        );
      })}
    </Box>
  );
});

export default ButtonComposer;

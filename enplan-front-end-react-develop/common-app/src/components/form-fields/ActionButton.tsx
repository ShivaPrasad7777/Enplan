import React from 'react';
import { Button } from '@mui/material';

export interface ActionButtonProps {
  icon?: React.ReactNode;
  text?: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  variant?: 'validate' | 'setup' | 'prototype';
  height?: string | number;
  textColor?: string;
  sx?: any;
  // Optional style overrides for the inner content container (controls gap between icon and text)
  contentSx?: any;
  // Optional explicit gap between icon and text (overrides default 8px)
  iconTextGap?: string | number;
  // Optional style overrides for the button text element
  textSx?: any;
  disableRipple?: boolean;
  // Optional props to spread directly to the underlying button element (aria-*, id, etc.)
  buttonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
}

const ActionButton = React.forwardRef<HTMLButtonElement, ActionButtonProps>(({
  icon,
  text,
  onClick,
  disabled = false,
  className,
  variant = 'validate',
  height,
  textColor,
  sx,
  contentSx,
  textSx,
  iconTextGap,
  disableRipple = false,
  buttonProps,
}, ref) => {
  const getBaseButtonStyles = () => ({
    borderWidth: '0px',
    background: 'transparent',
    border: 'none',
    boxShadow: 'none',
    textTransform: 'none' as const,
    py: 0,
    transition: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: height ?? 'auto',
    padding: 0,
  });

  const getContentStyles = () => {
    const defaultGap = '8px';
    let gap: string | number = 0;
    if (icon && text) {
      gap = iconTextGap ?? defaultGap;
    }
    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      gap,
      height: '100%',
    };
  };

  const enabledColor = '#5f6368';
  // Use 'inherit' for disabled color so parent component's disabled color (from sx) can apply.
  // This allows components like the Next button to control the disabled text color via sx '&:disabled'.
  const disabledColor = 'inherit';

  const getTextStyles = () => {
    const effectiveTextColor = textColor ?? enabledColor;
    const color = disabled ? disabledColor : effectiveTextColor;
    return {
    fontFamily: "Inter Tight, -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif !important",
    fontWeight: 500,
    fontStyle: 'normal' as const,
    fontSize: '12px',
    letterSpacing: 'normal',
    color,
    verticalAlign: 'none',
    textAlign: 'center' as const,
    lineHeight: 'normal',
    textTransform: 'none' as const,
    whiteSpace: 'nowrap' as const,
    };

  };

  const getIconContainerStyles = () => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    // Icons should inherit color from this container (use currentColor in SVGs)
    // Let the icon inherit color when disabled so parent styles (e.g. '&:disabled') take effect.
    color: disabled ? disabledColor : (textColor ?? enabledColor),
  });

  return (
    <Button
      ref={ref}
      className={className}
      color="inherit"
      sx={{ ...getBaseButtonStyles(), ...(sx || {}) }}
      onClick={onClick}
      disabled={disabled}
      disableRipple={disableRipple}
      {...(buttonProps || {})}
    >
      <span style={{ ...getContentStyles(), ...(contentSx || {}) }}>
        {icon && (
          <span style={getIconContainerStyles()}>
            {icon}
          </span>
        )}
        <span className="action-button-text" style={{ ...getTextStyles(), ...(textSx || {}) }}>
          {text}
        </span>
      </span>
    </Button>
  );
});

export default ActionButton;

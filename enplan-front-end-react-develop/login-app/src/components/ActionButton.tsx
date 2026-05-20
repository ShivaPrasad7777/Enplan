import React from 'react';
import { Box, Button } from '@mui/material';

export interface ActionButtonProps {
  icon?: React.ReactNode;
  text: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'validate' | 'setup' | 'prototype';
  height?: string | number;
  textColor?: string;
  sx?: any;
  // Optional style overrides for the button text element
  textSx?: any;
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  text,
  onClick,
  disabled = false,
  variant = 'validate',
  height,
  textColor,
  sx,
  textSx,
}) => {
  const getBaseButtonStyles = () => {
    const baseStyles: any = {
      borderWidth: '0px',
      background: 'inherit',
      border: 'none',
      boxShadow: 'none',
      textTransform: 'none' as const,
      py: 0,
      transition: 'none',
      cursor: disabled ? 'not-allowed' : 'pointer',
      '&:disabled': {
        backgroundColor: 'rgba(120, 172, 244, 1)',
        cursor: 'not-allowed',
      },
    };

    if (variant === 'prototype') {
      // Position the prototype button in normal document flow so it appears below fields
      // Make width responsive (fill parent) and match the text field height
      baseStyles.position = 'relative';
      baseStyles.display = 'block';
      baseStyles.margin = 0;
      baseStyles.width = '100%';
      baseStyles.height = height ?? '36px';
      baseStyles.backgroundColor = disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)';
      baseStyles.borderRadius = '8px';
      baseStyles.filter = 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))';
      baseStyles.px = 0;
      baseStyles['&:hover'] = {
        backgroundColor: disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)'
      };
    } else if (variant === 'validate') {
      baseStyles.position = 'relative';
      baseStyles.width = '92px';
      baseStyles.px = 1.5;
      baseStyles.height = height ?? '22px';
      baseStyles.borderRadius = '4px';
      baseStyles.backgroundColor = disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)';
    } else {
      baseStyles.position = 'relative';
      baseStyles.width = '105px';
      baseStyles.px = 2;
    }

    return baseStyles;
  };

  const getContentStyles = () => {
    let gap: string;
    if (variant === 'validate') gap = '8px';
    else if (variant === 'prototype') gap = '10px';
    else gap = '6px';

    const contentColor = variant === 'prototype' ? '#FFFFFF' : '#333333';

    return {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      gap,
      color: contentColor,
    };
  };

  const getTextStyles = () => {
    const resolvedTextColor = textColor ?? (variant === 'prototype' ? '#FFFFFF' : '#333333');

    return {
      fontFamily: 'ArialMT, Arial, sans-serif',
      fontWeight: 400,
      fontStyle: 'normal' as const,
      fontSize: '12px',
      letterSpacing: 'normal',
      color: resolvedTextColor,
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
  });

  return (
    <Button sx={{ ...getBaseButtonStyles(), ...(sx || {}) }} onClick={onClick} disabled={disabled}>
      <Box sx={getContentStyles()}>
        {icon && (
          <Box component="span" sx={getIconContainerStyles()}>
            {icon}
          </Box>
        )}
        <Box component="span" sx={{ ...getTextStyles(), ...(textSx || {}) }}>
          {text}
        </Box>
      </Box>
    </Button>
  );
};

export default ActionButton;

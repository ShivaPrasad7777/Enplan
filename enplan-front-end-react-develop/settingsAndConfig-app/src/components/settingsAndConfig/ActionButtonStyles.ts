export const getBaseButtonStyles = (disabled: boolean, variant: 'validate' | 'setup' = 'validate') => {
  const baseStyles: any = {
    borderWidth: '0px',
    height: '22px',
    background: 'inherit',
    backgroundColor: disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
    border: 'none',
    borderRadius: '4px',
    boxShadow: 'none',
    textTransform: 'none' as const,
    py: 0,
    transition: 'background-color 0.2s ease',
    cursor: disabled ? 'not-allowed' : 'pointer',
    '&:hover': {
      backgroundColor: disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)',
      boxShadow: 'none',
    },
    '&:disabled': {
      backgroundColor: 'rgba(120, 172, 244, 1)',
      cursor: 'not-allowed',
    },
  };

  if (variant === 'validate') {
    baseStyles.position = 'relative';
    baseStyles.width = '92px';
    baseStyles.px = 1.5;
  } else {
    baseStyles.position = 'relative';
    baseStyles.width = '105px';
    baseStyles.px = 2;
  }

  return baseStyles;
};

export const getContentStyles = (variant: 'validate' | 'setup' = 'validate') => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
  gap: variant === 'validate' ? '8px' : '6px',
});

export const getTextStyles = () => ({
  fontFamily: "'Inter18pt-Medium', 'Inter 18pt Medium', 'Inter 18pt', sans-serif",
  fontWeight: 500,
  fontStyle: 'normal' as const,
  fontSize: '12px',
  color: '#D0F0FF',
  lineHeight: '20px',
  whiteSpace: 'nowrap' as const,
});

export const getIconContainerStyles = () => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
});

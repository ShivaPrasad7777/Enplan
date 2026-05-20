import React from 'react';
import { Box } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';

type Props = {
  text: string;
  onClick: () => Promise<void> | void;
  disabled?: boolean;
  height?: number;
  textColor?: string;
  variant?: string;
};

const PasswordActionButton: React.FC<Props> = ({
  text,
  onClick,
  disabled = false,
  height = 36,
  textColor,
  variant = 'prototype',
}) => {
  return (
    <Box sx={{ width: 'min(360px, 100%)', mt: 2 }}>
      <ActionButton
        text={text}
        onClick={onClick}
        variant={variant}
        height={height}
        disabled={disabled}
        sx={{
          display: 'block',
          margin: 0,
          width: 'min(360px, 100%)',
          height: height,
          backgroundColor: disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
          borderRadius: '8px',
          filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
          px: 0,
          '&:hover': { backgroundColor: disabled ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)' },
        }}
        textSx={{ fontSize: '14px', fontWeight: 400, lineHeight: '20px', color: textColor ?? '#FFFFFF' }}
        contentSx={{ height: '100%' }}
      />
    </Box>
  );
};

export default PasswordActionButton;

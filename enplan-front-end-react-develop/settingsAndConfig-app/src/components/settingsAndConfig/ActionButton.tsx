import React from 'react';
import { Box, Button } from '@mui/material';
import { getBaseButtonStyles, getContentStyles, getTextStyles, getIconContainerStyles } from './ActionButtonStyles';

export interface ActionButtonProps {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'validate' | 'setup'; // Different variants for different button styles
}

const ActionButton: React.FC<ActionButtonProps> = ({ 
  icon, 
  text, 
  onClick, 
  disabled = false,
  variant = 'validate'
}) => {
  // Use shared style helpers

  return (
    <Button
      sx={getBaseButtonStyles(Boolean(disabled), variant)}
      onClick={onClick}
      disabled={disabled}
    >
      <Box sx={getContentStyles(variant)}>
        <Box sx={getIconContainerStyles()}>
          {icon}
        </Box>
        <Box component="span" sx={getTextStyles()}>
          {text}
        </Box>
      </Box>
    </Button>
  );
};

export default ActionButton;


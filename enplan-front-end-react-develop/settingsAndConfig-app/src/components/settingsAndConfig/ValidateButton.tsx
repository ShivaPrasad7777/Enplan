import React from 'react';
import { Button, Box } from '@mui/material';
import { Security } from '@carbon/icons-react';
import { getActionButtonStyles, getButtonContentStyles, getButtonTextStyles } from '../../pages/settingsAndConfig/setupHelpers';

type StyleOptions = { width?: string; minWidth?: string; height?: string };

type Props = {
  disabled?: boolean;
  onClick?: () => void;
  text?: string;
  icon?: React.ReactNode;
  styleOptions?: StyleOptions;
};

const ValidateButton: React.FC<Props> = ({ disabled = false, onClick, text = 'Validate', icon, styleOptions }) => (
  <Button sx={getActionButtonStyles(styleOptions)} onClick={onClick} disabled={disabled}>
    <Box sx={getButtonContentStyles()}>
      {icon ?? <Security size={18} style={{ color: '#D0F0FF' }} />}
      <Box component="span" sx={getButtonTextStyles()}>{text}</Box>
    </Box>
  </Button>
);

export default ValidateButton;

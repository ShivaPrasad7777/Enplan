import React from 'react';
import { Box } from '@mui/material';
import FieldWithHelpIcon from './FieldWithHelpIcon';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';

interface Props {
  tooltipText?: string;
  children?: React.ReactNode;
  sx?: any;
}

const FormFieldWrapper: React.FC<Props> = ({ tooltipText = '', children, sx }) => {
  return (
    <Box sx={sx ?? ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText={tooltipText}>{children}</FieldWithHelpIcon>
    </Box>
  );
};

export default FormFieldWrapper;

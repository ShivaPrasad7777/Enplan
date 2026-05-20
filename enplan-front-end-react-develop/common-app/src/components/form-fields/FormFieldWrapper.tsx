import React from 'react';
import { Box } from '@mui/material';

const FormFieldWrapper = (props) => {
  const { label, required = false, width = '100%', error = false, errorMessage, children } = props || {};
  return (
    <Box sx={{ width }} className={required ? 'form-field form-field--required' : 'form-field'}>
      <label className="form-field__label">{label}</label>
      {children}
      {error && errorMessage && <Box className="form-field__error-message">{errorMessage}</Box>}
    </Box>
  );
};

export default FormFieldWrapper;

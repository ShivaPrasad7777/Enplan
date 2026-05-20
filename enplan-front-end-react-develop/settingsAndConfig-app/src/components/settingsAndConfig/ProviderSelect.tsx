import React from 'react';
import { Box } from '@mui/material';
import FieldWithHelpIcon from './FieldWithHelpIcon';

const SelectField = React.lazy(() => import('commonApp/SelectField'));

interface ProviderSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  readOnly?: boolean;
  tooltipText?: string;
}

const ProviderSelect: React.FC<ProviderSelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
  error,
  errorMessage,
  disabled,
  readOnly,
  tooltipText,
}) => {
  return (
    <Box>
      <FieldWithHelpIcon tooltipText={tooltipText ?? ''}>
        <React.Suspense fallback={<div />}> 
          <SelectField
            label={label}
            value={value}
            onChange={onChange}
            options={options}
            placeholder={placeholder}
            required={required}
            error={error}
            errorMessage={errorMessage}
            disabled={disabled}
            readOnly={readOnly}
          />
        </React.Suspense>
      </FieldWithHelpIcon>
    </Box>
  );
};

export default ProviderSelect;

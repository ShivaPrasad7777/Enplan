import React from 'react';
import { Box, Typography } from '@mui/material';

interface ProcessGroupBoxRadioGroupProps {
  name: string;
  value: 'Yes' | 'No';
  onChange: (value: 'Yes' | 'No') => void;
  disabled?: boolean;
  yesId: string;
  noId: string;
}

/**
 * Reusable radio button group for Yes/No selection
 * Eliminates duplication between Add Property and Edit Parameter panels
 */
export const ProcessGroupBoxRadioGroup: React.FC<ProcessGroupBoxRadioGroupProps> = ({
  name,
  value,
  onChange,
  disabled = false,
  yesId,
  noId,
}) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '24px', marginTop: '8px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input
          type="radio"
          id={yesId}
          name={name}
          value="Yes"
          checked={value === 'Yes'}
          onChange={(e) => onChange(e.target.value as 'Yes' | 'No')}
          disabled={disabled}
          style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
        />
        <Typography
          sx={{
            fontSize: '12px',
            color: '#4A4E52',
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
          }}
          onClick={() => !disabled && onChange('Yes')}
        >
          Yes
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <input
          type="radio"
          id={noId}
          name={name}
          value="No"
          checked={value === 'No'}
          onChange={(e) => onChange(e.target.value as 'Yes' | 'No')}
          disabled={disabled}
          style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
        />
        <Typography
          sx={{
            fontSize: '12px',
            color: '#4A4E52',
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
          }}
          onClick={() => !disabled && onChange('No')}
        >
          No
        </Typography>
      </Box>
    </Box>
  );
};


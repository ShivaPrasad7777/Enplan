import React from 'react';
import { Box } from '@mui/material';
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));
import { InformationFilled } from '@carbon/icons-react';
import { LABEL_STYLE } from './processGroupConfigUtils';

interface FormFieldWithTooltipProps {
  htmlFor: string;
  label: string;
  tooltipTitle: string;
  children: React.ReactNode;
}

const FormFieldWithTooltip: React.FC<FormFieldWithTooltipProps> = ({
  htmlFor,
  label,
  tooltipTitle,
  children
}) => {
  return (
    <Box sx={{ marginBottom: '24px' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '8px' }}>
        <label htmlFor={htmlFor} style={LABEL_STYLE}>
          {label}
        </label>
        <React.Suspense fallback={<div /> }>
          <IconWithTooltip title={tooltipTitle} placement="top" icon={(
            <Box
              component="button"
              type="button"
              sx={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                justifyContent: 'center',
                marginLeft: '2px',
                background: 'none',
                border: 'none',
                padding: 0,
                pointerEvents: 'auto',
                '&:hover svg': {
                  color: '#87ceeb !important',
                  transition: 'color 0.1s ease'
                },
                '& svg': {
                  color: '#6c757d',
                  transition: 'color 0.1s ease',
                  pointerEvents: 'none'
                }
              }}
            >
              <InformationFilled size={14} />
            </Box>
          )} />
        </React.Suspense>
      </Box>
      {children}
    </Box>
  );
};

export default FormFieldWithTooltip;


import React from 'react';
import { Box, Typography, RadioGroup, FormControlLabel } from '@mui/material';
import CustomRadio from 'commonApp/CustomRadio';

// Horizontal divider styles
export const getHorizontalDividerStyles = () => ({
  width: '100%',
  height: '1px',
  background: 'repeating-linear-gradient(to right, transparent, transparent 4px, #e0e0e0 4px, #e0e0e0 8px)',
  margin: '18px 0',
  flexShrink: 0,
});

// Reusable RadioButtonGroup component for Authentication Protocol
export const AuthenticationProtocolRadioButtons: React.FC<{
  value: 'SAML 2.0' | 'OAuth 2.0';
  onChange?: (value: 'SAML 2.0' | 'OAuth 2.0') => void;
  disabled?: boolean;
  error?: boolean;
  errorMessage?: string;
}> = ({
  value,
  onChange,
  disabled = false,
  error = false,
  errorMessage = ''
}) => {
  return (
    <Box sx={{ 
      display: 'flex',
      flexDirection: 'column',
      width: '100%',
      justifyContent: 'flex-start'
    }}>
      <Typography sx={{
        fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        fontWeight: 500,
        fontStyle: 'normal',
        fontSize: '12px',
        color: '#5F6368',
        marginBottom: '8px',
        display: 'block'
      }}>
        Authentication Protocol
        {error && errorMessage && (
          <Typography component="span" sx={{
            color: '#d32f2f',
            fontSize: '12px',
            marginLeft: '8px'
          }}>
            {errorMessage}
          </Typography>
        )}
      </Typography>
      <Box sx={{ 
        display: 'flex',
        alignItems: 'center',
        height: '30px',
        marginTop: 0,
        width: '100%',
        position: 'relative'
      }}>
        <RadioGroup
          row
          value={value}
          onChange={onChange ? (e) => onChange(e.target.value as 'SAML 2.0' | 'OAuth 2.0') : undefined}
          sx={{
            display: 'flex',
            flexDirection: 'row',
            margin: 0,
            width: '100%',
            position: 'relative'
          }}
        >
          <FormControlLabel
            value="SAML 2.0"
            control={<CustomRadio />}
            label="SAML 2.0"
            disabled={disabled}
            sx={{
              margin: 0,
              marginRight: 0,
              position: 'absolute',
              left: 0,
              '& .MuiFormControlLabel-label': {
                fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                fontWeight: 400,
                fontSize: '12px',
                color: '#5F6368',
                marginLeft: '8px'
              }
            }}
          />
          <FormControlLabel
            value="OAuth 2.0"
            control={<CustomRadio />}
            label="OAuth 2.0"
            disabled={disabled}
            sx={{
              margin: 0,
              marginRight: 0,
              position: 'absolute',
              left: '50%',
              '& .MuiFormControlLabel-label': {
                fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                fontWeight: 400,
                fontSize: '12px',
                color: '#5F6368',
                marginLeft: '8px'
              }
            }}
          />
        </RadioGroup>
      </Box>
    </Box>
  );
};



import React from 'react';
import { Box, Typography } from '@mui/material';
import { Checkmark, Close } from '@carbon/icons-react';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

interface VerificationResultProps {
  state: ProcessGroupBoxState;
}

/**
 * Shared Verification Result component
 * Extracted to reduce duplication in ProcessGroupBoxConfigurationContent
 */
export const VerificationResult: React.FC<VerificationResultProps> = ({ state }) => {
  if (state.isVerifying) {
    return (
      <Box sx={{ 
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '120px',
        maxHeight: '400px',
        textAlign: 'center'
      }}>
        <Typography sx={{ fontSize: '12px', color: '#4A4E52', lineHeight: '1.5' }}>
          Verifying...
        </Typography>
      </Box>
    );
  }
  
  if (!state.verificationResult) {
    return (
      <Box sx={{ 
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '120px',
        maxHeight: '400px',
        textAlign: 'center'
      }}>
        <Typography sx={{ fontSize: '12px', color: '#4A4E52', lineHeight: '1.5' }}>
          Click the above{' '}
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '20px',
              height: '20px',
              backgroundColor: '#1976d2',
              borderRadius: '4px',
              margin: '0 4px',
              verticalAlign: 'middle',
            }}
          >
            <Checkmark size={12} style={{ color: '#ffffff' }} />
          </Box>
          {' '}button to verify this component.
        </Typography>
      </Box>
    );
  }

  if (state.verificationResult.error) {
    return (
      <Box sx={{ padding: '16px', textAlign: 'center' }}>
        <Typography sx={{ fontSize: '12px', color: '#d32f2f', lineHeight: '1.5' }}>
          Error: {state.verificationResult.error}
        </Typography>
      </Box>
    );
  }
  // Support NiFi API 'results' structure (array of { outcome, verificationStepName, explanation })
  const results = state.verificationResult.results ?? state.verificationResult.request?.results ?? null;
  if (Array.isArray(results) && results.length > 0) {
    // Determine if any failures exist
    const failures = results.filter((r: any) => (String(r.outcome || r.status || '').toUpperCase()) === 'FAILED');

    if (failures.length > 0) {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {failures.map((item: any, index: number) => (
            <Box
              key={`verification-result-${index}-${String(item.verificationStepName ?? item.step ?? index)}`}
              sx={{
                  display: 'flex',
                  gap: '12px',
                alignItems: 'flex-start',
                  paddingBottom: index < failures.length - 1 ? '12px' : 0,
                  borderBottom: index < failures.length - 1 ? '1px solid #E0E0E0' : 'none',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', minWidth: '24px', marginTop: '2px' }}>
                <Close size={16} style={{ color: '#d32f2f' }} />
              </Box>
              <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <Typography sx={{ fontSize: '14.58px', color: '#3C4043', fontWeight: 600, lineHeight: '1.4' }}>
                  {item.verificationStepName ?? 'Perform Validation'}
                </Typography>
                <Typography sx={{ fontSize: '12px', color: '#4A4E52', lineHeight: '1.5' }}>
                  {item.explanation ?? item.message ?? JSON.stringify(item)}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      );
    }

    // No failures -> show success with green checkmark on the left
    return (
      <Box sx={{ padding: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Checkmark size={20} style={{ color: '#2e7d32' }} />
        <Typography sx={{ fontSize: '12px', color: '#2e7d32', lineHeight: '1.5', fontWeight: 600 }}>
          Component Validation passed
        </Typography>
      </Box>
    );
  }

  // Backwards-compatible: old 'explanations' array style
  if (state.verificationResult.explanations && state.verificationResult.explanations.length > 0) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {state.verificationResult.explanations.map((explanation: string, index: number) => (
          <Box
            key={`explanation-${explanation.substring(0, 10)}-${index}`}
            sx={{
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
              paddingBottom: index < state.verificationResult.explanations.length - 1 ? '16px' : 0,
              borderBottom: index < state.verificationResult.explanations.length - 1 ? '1px solid #E0E0E0' : 'none',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', minWidth: '24px', marginTop: '2px' }}>
              <Close size={16} style={{ color: '#d32f2f' }} />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <Typography sx={{ fontSize: '14.58px', color: '#3C4043', fontWeight: 600, lineHeight: '1.4' }}>
                Perform Validation
              </Typography>
              <Typography sx={{ fontSize: '12px', color: '#4A4E52', lineHeight: '1.5' }}>
                {explanation}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box sx={{ padding: '12px 16px', textAlign: 'center' }}>
      <Typography sx={{ fontSize: '12px', color: '#2e7d32', lineHeight: '1.5', fontWeight: 600 }}>
        Verification completed successfully
      </Typography>
      <Typography sx={{ fontSize: '12px', color: '#4A4E52', lineHeight: '1.5', marginTop: '8px' }}>
        No validation errors found
      </Typography>
    </Box>
  );
};


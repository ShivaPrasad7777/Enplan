// Reusable form field components to eliminate duplication in ProcessGroupBox.tsx
// These components provide consistent styling and copy-to-clipboard UX.
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Box, TextField as MuiTextField, InputAdornment, IconButton } from '@mui/material';
import CustomTooltip from 'commonApp/CustomTooltip';
import { Copy } from '@carbon/icons-react';
import FormFieldLabel from './FormFieldLabel';
import StandardTextField from './StandardTextField';

/**
 * Read-only TextField with consistent styling
 * This eliminates duplication of the same sx prop pattern used for Id, Type, Bundle fields
 */
/**
 * ReadOnlyTextField
 * - Presents a read-only text field styled to match design system
 * - Optionally exposes a small copy button that shows a controlled tooltip
 *   which displays "Copied" for a short duration after activation.
 */
export const ReadOnlyTextField: React.FC<{
  id: string;
  label: string;
  value: string;
  onCopy?: (value: string) => void;
  copied?: boolean;
}> = ({ id, label, value, onCopy, copied = false }) => {
  const [tooltipText, setTooltipText] = useState<'Copy ID' | 'Copied'>('Copy ID');
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Centralized styling for the read-only field to keep visual consistency
  // across multiple form sections (Id, Type, Bundle, etc.). Using a
  // single sx object avoids repeating these rules in multiple places.
  const readOnlyTextFieldSx = {
    '& .MuiInputBase-root': {
      backgroundColor: '#f5f5f5 !important',
      border: '1px solid #e0e0e0 !important',
      borderRadius: '8px !important',
      '& .MuiOutlinedInput-notchedOutline': {
        border: 'none !important',
      },
      '&:hover': {
        border: '1px solid #e0e0e0 !important',
        '& .MuiOutlinedInput-notchedOutline': {
          border: 'none !important',
        },
      },
      '&.Mui-focused': {
        border: '1px solid #e0e0e0 !important',
        '& .MuiOutlinedInput-notchedOutline': {
          border: 'none !important',
        },
      },
    },
    '& .MuiInputBase-input': {
      color: '#9E9E9E !important',
      cursor: 'default !important',
      userSelect: 'text',
      WebkitTextFillColor: '#9E9E9E !important',
      opacity: '1 !important',
      fontSize: '12px',
      fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    },
  };

  const handleCopyClick = useCallback(() => {
    if (onCopy) {
      onCopy(value);
      
      // Clear any existing timeout
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // Change tooltip to "Copied" and keep it visible for 3 seconds
      setTooltipText('Copied');

      // Set timeout to revert back to "Copy ID" after 3 seconds
      timeoutRef.current = setTimeout(() => {
        setTooltipText('Copy ID');
        timeoutRef.current = null;
      }, 500);
    }
  }, [onCopy, value]);

  const handleMouseEnter = useCallback(() => {
    // If we're in "Copied" state, revert to "Copy ID" on hover
    if (tooltipText === 'Copied') {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      setTooltipText('Copy ID');
    }
  }, [tooltipText]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <Box sx={{ marginBottom: '24px' }}>
      <FormFieldLabel htmlFor={id}>{label}</FormFieldLabel>
      <MuiTextField
        id={id}
        fullWidth
        value={value}
        variant="outlined"
        size="small"
        slotProps={{
          input: {
            readOnly: true,
            ...(onCopy && {
              endAdornment: (
                <InputAdornment position="end">
                  <CustomTooltip 
                    title={tooltipText /* Tooltip label: shows "Copy ID" or "Copied" */} 
                    placement={"top" /* Position tooltip above the icon */}
                    open={tooltipText === 'Copied' ? true : undefined /* Force-open while showing "Copied" */}
                    disableHoverListener={tooltipText === 'Copied' /* Ignore hover while in "Copied" state */}
                    disableFocusListener={tooltipText === 'Copied' /* Ignore focus while in "Copied" state */}
                  >
                    {/* IconButton: triggers copy and resets tooltip behavior on hover */}
                    <IconButton
                      onClick={handleCopyClick /* Trigger copy action */}
                      onMouseEnter={handleMouseEnter /* Revert tooltip to "Copy ID" on hover */}
                      size="small"
                      sx={{
                        padding: '4px',
                        '&:hover': {
                          backgroundColor: 'transparent',
                        },
                      }}
                      aria-label="Copy ID"
                    >
                      <Copy size={16} style={{ color: '#6c757d' }} />
                    </IconButton>
                  </CustomTooltip>
                </InputAdornment>
              ),
            }),
          },
        }}
        sx={readOnlyTextFieldSx}
      />
    </Box>
  );
};

/**
 * Name field component - used in both processor and process group settings
 */
export const ConfigNameField: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => {
  return (
    <Box sx={{ marginBottom: '24px' }}>
      <FormFieldLabel htmlFor="config-name">Name</FormFieldLabel>
      <StandardTextField
        id="config-name"
        value={value}
        onChange={onChange}
        placeholder="Name"
        required={true}
      />
    </Box>
  );
};

/**
 * Comments field component - used in both processor and process group comments tabs
 */
export const CommentsField: React.FC<{
  value: string;
  onChange: (value: string) => void;
}> = ({ value, onChange }) => {
  const { TEXT_FIELD_SX } = require('./processGroupConfigUtils');
  
  return (
    <Box>
      <FormFieldLabel htmlFor="comments-textfield">Comments</FormFieldLabel>
      <MuiTextField
        id="comments-textfield"
        fullWidth
        multiline
        rows={10}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter comments"
        variant="outlined"
        size="small"
        sx={TEXT_FIELD_SX}
      />
    </Box>
  );
};


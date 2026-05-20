import React, { useEffect, useRef, useState } from 'react';
import { TextField, InputAdornment, IconButton, Box, Fade } from '@mui/material';
import { Search, Close } from '@carbon/icons-react';
import CustomTooltip from '../common/CustomTooltip';
import ActionButton from '../form-fields/ActionButton';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  customStyle?: any;
  triggerOnEnterOnly?: boolean;
  inputRef?: React.RefObject<HTMLInputElement>;
  stylePreset?: 'toolbar' | 'default';
  isActive?: boolean;
}

// Default styles used by the standalone SearchField
export const defaultSearchFieldStyle = {
  height: '30px',
  paddingLeft: '12px',
  mb: 2,
  width: '226px',
  '& .MuiOutlinedInput-root': {
    height: '30px',
    background: 'inherit',
    backgroundColor: 'rgba(255, 255, 255, 1)',
    boxSizing: 'border-box',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: 'rgba(208, 213, 221, 1)',
    borderRadius: '4px',
    paddingLeft: '14px',
    '& fieldset': {
      border: 'none',
    },
    '&.Mui-focused': {
      borderColor: 'rgba(0, 111, 230, 1)',
    },
    '& input': {
      padding: '0 8px',
      fontSize: '12px',
      fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
      color: '#5F6368',
      '&::placeholder': {
        color: 'rgb(180, 183, 186)',
        opacity: 1,
      },
    },
  },
} as const;

// Toolbar preset (previously inline in ListToolbar)
export const toolbarSearchFieldStyle = {
  width: '150px',
  height: '22px',
  '& .MuiOutlinedInput-root': {
    height: '22px',
    padding: '2px 10px 2px 10px',
    fontSize: '12px',
    fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
    backgroundColor: '#ffffff',
    borderRadius: '4px',
    '& fieldset': {
      border: '1px solid #e3f2fd',
    },
    '&.Mui-focused fieldset': {
      border: '1px solid #2196f3',
    },
    '& input': {
      padding: '0',
      fontSize: '12px',
      fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
      color: '#666666',
      '&::placeholder': {
        color: '#999999',
        opacity: 1,
      },
    },
  },
} as const;

// Default placeholder value that consumers can reuse
export const defaultSearchFieldPlaceholder = 'Search';

const SearchField: React.FC<SearchFieldProps> = ({ value, onChange, placeholder, customStyle, triggerOnEnterOnly = false, inputRef: externalInputRef, stylePreset = 'default', isActive }) => {
  const [inputValue, setInputValue] = useState<string>(value || "");

  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  const localRef = useRef<HTMLInputElement | null>(null);
  const inputRef = externalInputRef ?? localRef;

  const handleClearSearch = () => {
    setInputValue("");
    onChange('');
    // Return focus to the input after clearing
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      onChange(inputValue);
    }
  };

  const textFieldValue = triggerOnEnterOnly ? inputValue : value;

  // Determine which style to apply: explicit customStyle > preset > default
  const appliedStyle = customStyle ?? (stylePreset === 'toolbar' ? toolbarSearchFieldStyle : defaultSearchFieldStyle);

  // Render the core TextField
  const coreField = (
    <TextField
      size="small"
      placeholder={placeholder}
      value={textFieldValue}
      onChange={(e) => (triggerOnEnterOnly ? setInputValue(e.target.value) : onChange(e.target.value))}
      onKeyDown={triggerOnEnterOnly ? handleKeyDown : undefined}
      sx={appliedStyle}
      inputRef={inputRef}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search
                size={14}
                style={{
                  color: '#5F6368',
                  marginLeft: '-1px',
                }}
              />
            </InputAdornment>
          ),
          endAdornment: (triggerOnEnterOnly ? inputValue : value) && (
            <InputAdornment position="end">
              <CustomTooltip title="Clear" placement="bottom">
                <IconButton
                  size="small"
                  onClick={handleClearSearch}
                  sx={{
                    padding: '2px',
                    width: '18px',
                    height: '18px',
                    '&:hover': {
                      backgroundColor: 'rgba(242, 242, 240, 1)',
                      borderRadius: '4px',
                    },
                  }}
                >
                  <Close size={12} style={{ color: '#5F6368' }} />
                </IconButton>
              </CustomTooltip>
            </InputAdornment>
          ),
        },
      }}
    />
  );

  // If toolbar preset is requested, wrap the field in the same Fade+Box used previously in ListToolbar
  if (stylePreset === 'toolbar') {
    return (
      <Fade in={!!(typeof isActive !== 'undefined' ? isActive : true)} timeout={400}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            width: isActive ? 'auto' : 0,
            overflow: 'hidden',
            transition: "all 0.3s cubic-bezier(.4,0,.2,1) 400ms",
            opacity: isActive ? 1 : 0,
            transform: isActive ? 'translateX(0)' : 'translateX(-20px)',
          }}
        >
          {coreField}
          <Box
            sx={{
              width: '1px',
              height: '16px',
              backgroundColor: 'rgba(242, 242, 240, 1)',
              margin: 0,
            }}
          />
        </Box>
      </Fade>
    );
  }

  return coreField;
};

export default SearchField;

// Export a small Search icon component so other components can reuse the exact icon
export const SearchFieldIcon: React.FC<{ size?: number; color?: string; style?: React.CSSProperties }> = ({ size = 14, color = '#5F6368', style }) => (
  <Search
    size={size}
    style={{
      color,
      marginLeft: '-1px',
      ...style,
    }}
  />
);

export const ToolbarSearchToggle: React.FC<{ isActive?: boolean; onToggle: () => void }> = ({ isActive = false, onToggle }) => (
  <CustomTooltip title="Search" placement="bottom">
    <span>
      <ActionButton
        text=""
        onClick={onToggle}
        icon={<SearchFieldIcon size={12.2} color={isActive ? "#D0F0FF" : undefined} style={{ width: 14, height: 16, transform: 'translateY(-1px)' }} />}
        sx={{
          padding: '4px',
          width: '22px',
          height: '22px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 1,
          minWidth: '0px',
          backgroundColor: isActive ? 'rgba(0, 111, 230, 1)' : 'transparent',
          '&:hover': {
            backgroundColor: isActive ? 'rgba(0, 111, 230, 1)' : 'rgba(242, 242, 240, 1)',
            width: '22px',
            height: '22px',
            borderRadius: 1,
          },
          '&:active': {
            backgroundColor: 'rgba(0, 111, 230, 1)',
            borderRadius: 1,
          },
        }}
        textSx={{ display: 'none' }}
      />
    </span>
  </CustomTooltip>
);

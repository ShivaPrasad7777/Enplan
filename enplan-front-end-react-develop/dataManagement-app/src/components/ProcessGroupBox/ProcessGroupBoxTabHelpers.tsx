// Reusable tab helpers to eliminate duplication in ProcessGroupBox.tsx
// NOTE: This file is currently unused as MUI Tabs have been replaced with buttons
// Keeping for potential future use
import React from 'react';
import { Tab } from '@mui/material';

/**
 * Tab component with consistent onClick handler pattern
 * This eliminates duplication of the same onClick pattern for all tabs
 * Note: tabIndex should be 0 for accessibility compliance
 */
export const ConfigTab: React.FC<{
  label: string;
  value: number;
  handleConfigTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  logMessage?: string;
}> = ({ label, value, handleConfigTabChange, logMessage }) => {
  return (
    <Tab 
      label={label}
      value={value}
      onClick={(e) => {
        if (logMessage) {
          console.log(logMessage);
        }
        e.stopPropagation();
        handleConfigTabChange(e, value);
      }}
      className="process-group-config-tab"
      sx={{
        pointerEvents: 'auto',
        // Default unselected state - matching header tabs
        color: '#5B6061',
        fontWeight: 400,
        transition: 'color 0.3s ease-in-out',
        // Hover state - blue color matching header tabs (only for unselected)
        '&:hover:not(.Mui-selected)': {
          color: '#498eee',
          fontWeight: 400,
        },
        // Selected state - darker blue matching header tabs
        '&.Mui-selected': {
          color: '#1e88e5',
          fontWeight: 600,
        },
        // Selected + hover - keep darker blue
        '&.Mui-selected:hover': {
          color: '#1e88e5',
          fontWeight: 600,
        },
      }}
    />
  );
};


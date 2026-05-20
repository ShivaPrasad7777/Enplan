import React from 'react';
import { Box } from '@mui/material';

interface TabPanelProps {
  readonly children?: React.ReactNode;
  readonly index: number;
  readonly value: number;
  /** Base for the `id` attribute (e.g. `master-home-tabpanel`) */
  readonly idBase?: string;
  /** Base for the `aria-labelledby` attribute (e.g. `master-home-tab`) */
  readonly labelBase?: string;
}

const buildRootStyle = (isActive: boolean): React.CSSProperties => {
  const base: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  };

  if (!isActive) {
    return { ...base, display: 'none' };
  }

  return base;
};

const buildContentSx = (isActive: boolean) => ({
  display: isActive ? 'flex' : 'none',
  flexDirection: 'column',
  flex: 1,
  minHeight: 0,
  width: '100%',
  height: '100%',
  overflow: 'auto',
  pointerEvents: isActive ? 'auto' : 'none',
});

/**
 * Shared TabPanel component used by multiple apps.
 * Keeps children mounted while hiding via CSS for smooth UX.
 */
const TabPanel: React.FC<TabPanelProps> = ({
  children,
  value,
  index,
  idBase = 'tabpanel',
  labelBase = 'tab',
  ...other
}) => {
  const isActive = value === index;

  return (
    <div
      role="tabpanel"
      hidden={!isActive}
      id={`${idBase}-${index}`}
      aria-labelledby={`${labelBase}-${index}`}
      style={buildRootStyle(isActive)}
      {...other}
    >
      <Box sx={buildContentSx(isActive)}>
        {children}
      </Box>
    </div>
  );
};

export default TabPanel;

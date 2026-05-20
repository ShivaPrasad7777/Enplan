import React from 'react';
import { Box } from '@mui/material';

type Props = {
  header?: React.ReactNode;
  children?: React.ReactNode;
};

const SettingsPageShell: React.FC<Props> = ({ header, children }) => {
  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#FAFAF9' }}>
      {header}
      <Box sx={{ flex: 1, minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', width: '100%', p: { xs: 2, sm: 1.5 } }}>
        {children}
      </Box>
    </Box>
  );
};

export default SettingsPageShell;

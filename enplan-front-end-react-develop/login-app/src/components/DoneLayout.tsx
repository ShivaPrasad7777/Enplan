import React from 'react';
import { Box } from '@mui/material';
import {ENPLLogo} from 'commonApp/common';

type Props = {
  children: React.ReactNode;
  logoAriaLabel?: string;
};

const DoneLayout: React.FC<Props> = ({ children, logoAriaLabel = 'ENPL logo' }) => {
  return (
    <Box sx={{ width: '100vw', height: '100vh', position: 'relative', backgroundColor: 'white' }}>
      <Box sx={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center' }}>
        <ENPLLogo height={32} ariaLabel={logoAriaLabel} />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
        <Box sx={{ position: 'relative', width: 'min(520px, 90%)', textAlign: 'center', paddingTop: '40px' }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

export default DoneLayout;

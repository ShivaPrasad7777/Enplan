import React from 'react';
import { Box } from '@mui/material';

type Props = {
  children?: React.ReactNode;
};

const ProvidersContainer: React.FC<Props> = ({ children }) => (
  <Box sx={{
    p: 0,
    maxWidth: '100%',
    overflow: 'hidden',
  }}>
    <Box
      className="providers-scroll-container"
      sx={{
        mb: { xs: 2, sm: 1.5 },
        maxHeight: { xs: '60vh', sm: '70vh' },
        overflowY: 'auto',
        overflowX: 'hidden',
        border: '1px solid #e0e0e0',
        borderRadius: 2,
        backgroundColor: '#fff',
        p: { xs: 1, sm: 1.5 },
        width: '100%',
        marginLeft: 0,
        marginRight: 0,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </Box>
  </Box>
);

export default ProvidersContainer;

import React from 'react';
import { Box } from '@mui/material';

interface Props {
  margin?: string;
  height?: string;
}

const DashedDivider: React.FC<Props> = ({ margin = '14px 0', height = '1px' }) => (
  <Box
    sx={{
      height,
      background: 'repeating-linear-gradient(to right, transparent, transparent 4px, #E0E0E0 4px, #E0E0E0 8px)',
      margin,
      flexShrink: 0,
    }}
  />
);

export default DashedDivider;

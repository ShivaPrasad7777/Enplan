import React from 'react';
import { Box, Typography } from '@mui/material';

interface ConnectionBoxProps {
  sourcePosition: { x: number; y: number };
  targetPosition: { x: number; y: number };
  relationship: string;
  queued?: string;
}

const ConnectionBox: React.FC<ConnectionBoxProps> = ({
  sourcePosition,
  targetPosition,
  relationship,
  queued = '0 (0 bytes)'
}) => {
  // Calculate midpoint between source and target processors
  const midX = (sourcePosition.x + targetPosition.x) / 2;
  const midY = (sourcePosition.y + targetPosition.y) / 2;

  return (
    <Box
      sx={{
        position: 'absolute',
        left: `${midX}px`,
        top: `${midY}px`,
        transform: 'translate(-50%, -50%)',
        backgroundColor: '#ffffff',
        border: '1px solid #e0e0e0',
        borderRadius: '4px',
        padding: '8px 12px',
        minWidth: '120px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
        zIndex: 1000,
        pointerEvents: 'auto',
      }}
    >
      <Typography
        sx={{
          fontSize: '12px',
          color: '#262626',
          marginBottom: '4px',
          fontFamily: 'Roboto, Arial, sans-serif',
        }}
      >
        Name{' '}
        <span style={{ color: '#d97706' }}>
          {relationship}
        </span>
      </Typography>
      <Typography
        sx={{
          fontSize: '12px',
          color: '#262626',
          fontFamily: 'Roboto, Arial, sans-serif',
        }}
      >
        Queued{' '}
        <span style={{ color: '#d97706' }}>
          {queued}
        </span>
      </Typography>
    </Box>
  );
};

export default ConnectionBox;


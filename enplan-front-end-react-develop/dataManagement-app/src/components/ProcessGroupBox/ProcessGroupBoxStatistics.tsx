// Statistics component for ProcessGroupBox - extracted to reduce cognitive complexity
import React from 'react';
import { Box } from '@mui/material';
import { StatRow } from './ProcessGroupBoxUtils';

interface ProcessGroupBoxStatisticsProps {
  isProcessor: boolean;
  queued: string;
  input: string;
  read: string;
  written: string;
  output: string;
  taskTime: string;
}

export const ProcessGroupBoxStatistics: React.FC<ProcessGroupBoxStatisticsProps> = ({
  isProcessor,
  queued,
  input,
  read,
  written,
  output,
  taskTime,
}) => {
  return (
    <Box
      sx={{
        padding: '6px 12px',
        backgroundColor: '#ffffff',
        borderBottom: '1px solid rgba(242, 242, 240, 1)',
      }}
    >
      {isProcessor ? (
        <>
          <StatRow label="In:" value={input} />
          <StatRow label="Read/Write:" value={<>{read} / {written}</>} highlighted />
          <StatRow label="Out:" value={output} />
          <StatRow label="Task/Time:" value={taskTime} isLast highlighted />
        </>
      ) : (
        <>
          <StatRow label="Queued:" value={queued} />
          <StatRow label="In:" value={<>{input} → 0</>} />
          <StatRow label="Read/Write:" value={<>{read} / {written}</>} />
          <StatRow label="Out:" value={<>0 → {output}</>} isLast />
        </>
      )}
    </Box>
  );
};


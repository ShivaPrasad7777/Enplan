// Process Group Header component - extracted to reduce cognitive complexity
import React from 'react';
import { Box, Typography } from '@mui/material';
import { WatsonHealthCdArchive, Play, Stop, WarningAlt, FlashOff } from '@carbon/icons-react';
import ButtonComposer from 'commonApp/ButtonComposer';

interface ProcessGroupBoxProcessGroupHeaderProps {
  name: string;
  activeRemotePortCount: number;
  inactiveRemotePortCount: number;
  runningCount: number;
  stoppedCount: number;
  invalidCount: number;
  disabledCount: number;
  isBoxDisabled?: boolean;
}

export const ProcessGroupBoxProcessGroupHeader: React.FC<ProcessGroupBoxProcessGroupHeaderProps> = ({
  name,
  activeRemotePortCount,
  inactiveRemotePortCount,
  runningCount,
  stoppedCount,
  invalidCount,
  disabledCount,
  isBoxDisabled = false,
}) => {
  // The `isBoxDisabled` flag is threaded into each composed button so the
  // header's status icons display disabled appearance and suppress
  // interactions when the underlying process group is disabled.
  // This keeps the header consistent with the box/menu/toolbar gating rules.
  const baseSx = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginRight: '0px',
    paddingTop: '1px',
    paddingBottom: '1px',
    paddingLeft: '2px',
    paddingRight: '4px',
    borderRadius: '4px',
    cursor: 'default',
    width: 'auto',
    minWidth: 0,
    minHeight: 0,
    '&:hover': { backgroundColor: '#f0f0f0' },
  } as const;

  const baseContentSx = { gap: '6px', width: 'auto' } as const;
  const baseTextSx = { fontSize: '11px', color: '#5a5a5a' } as const;

  const makeButton = (icon: React.ReactNode, text: number | string, tooltip: string, extra: any = {}) => ({
    icon,
    text: String(text),
    tooltip,
    variant: 'icon-text',
    sx: { ...baseSx, ...(extra.sx || {}) },
    contentSx: { ...baseContentSx, ...(extra.contentSx || {}) },
    textSx: { ...baseTextSx, ...(extra.textSx || {}) },
    ...extra,
  });

  return (
    <>
      {/* Header with Name */}
      <Box
        sx={{
          backgroundColor: '#ffffff',
          padding: '6px 12px',
          borderBottom: '1px solid rgba(242, 242, 240, 1)',
        }}
      >
        <Typography
          sx={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#262626',
            fontFamily: 'Roboto, Arial, sans-serif',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            textAlign: 'left',
          }}
        >
          {name}
        </Typography>
      </Box>

      {/* Status Icons Row */}
      <Box
        sx={{
          display: 'flex',
          gap: '4px',
          padding: '6px 12px',
          backgroundColor: 'rgba(250, 250, 249, 1)',
          borderBottom: '1px solid rgba(242, 242, 240, 1)',
          fontSize: '11px',
          color: '#5a5a5a',
          alignItems: 'center',
        }}
      >
        <ButtonComposer
          buttons={[
              makeButton(<WatsonHealthCdArchive size={18} style={{ color: '#5a5a5a' }} />, activeRemotePortCount, 'Active remote ports', { disabled: isBoxDisabled }),
            makeButton(
              // Use the original SVG asset but reference it with an absolute
              // path so it resolves correctly regardless of the current route.
              <img src="/icons/Name=cd--archive--disabled.svg" alt="Not Transmitting" style={{ width: '18px', height: '18px', opacity: 0.55 }} />,
              inactiveRemotePortCount,
              'Inactive remote ports',
              { disabled: isBoxDisabled }
            ),
              makeButton(<Play size={18} style={{ color: '#5a5a5a' }} />, runningCount, 'Running', { disabled: isBoxDisabled }),
              makeButton(<Stop size={18} style={{ color: '#5a5a5a' }} />, stoppedCount, 'Stopped', { disabled: isBoxDisabled }),
              makeButton(<WarningAlt size={18} style={{ color: '#5a5a5a' }} />, invalidCount, 'Invalid', { disabled: isBoxDisabled }),
              makeButton(<FlashOff size={18} style={{ color: '#5a5a5a' }} />, disabledCount, 'Disabled', { dividerAfter: false, disabled: isBoxDisabled }),
          ]}
          showDividers={true}
          containerSx={{ gap: '4px' }}
          dividerSx={{ width: '1px', minWidth: '1px', maxWidth: '1px', height: '16px', backgroundColor: '#e0e0e0', marginLeft: '6px', marginRight: '8px', alignSelf: 'center' }}
        />
      </Box>
    </>
  );
};


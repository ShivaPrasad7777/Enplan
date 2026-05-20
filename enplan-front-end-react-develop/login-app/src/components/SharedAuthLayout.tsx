import React from 'react';
import { Box, Typography, GlobalStyles } from '@mui/material';
import {ENPLLogo} from 'commonApp/common';

type Props = {
  icon: React.ReactNode;
  iconClassName?: string;
  title: string;
  titlePaddingX?: number;
  logoOffsetX?: number;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  rowGaps?: {
    r12?: number; // gap after row1
    r23?: number; // gap after row2
    r34?: number; // gap after row3
  };
  avoidSpaceBetween?: boolean;
};

const SharedAuthLayout: React.FC<Props> = ({ icon, iconClassName = 'enp-fingerprint-icon', title, titlePaddingX = 3, logoOffsetX = 0, subtitle, children, rowGaps, avoidSpaceBetween = false }) => {
  const childArray = React.Children.toArray(children);
  const action = childArray.length > 0 ? childArray[childArray.length - 1] : null;
  const inputs = childArray.length > 1 ? childArray.slice(0, childArray.length - 1) : [];

  return (
    <Box sx={{ width: '100vw', height: '100vh', backgroundColor: 'white', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: 4, alignItems: 'center', position: 'relative' }}>
      <GlobalStyles styles={{
        [`.${iconClassName} svg`]: {
          width: '32px !important',
          height: '32px !important',
          fill: '#D0F0FF !important',
        }
      }} />

      {/* Left column - logo at the top and centered horizontally within the first grid column */}

      <Box sx={{ display: 'flex', justifyContent: logoOffsetX ? 'flex-start' : 'center', alignItems: 'flex-start', paddingTop: 3, alignSelf: 'start' }}>
        <Box sx={{ ml: logoOffsetX || 0 }}>
          <ENPLLogo height={32} ariaLabel="ENPL logo" />
        </Box>
      </Box>

      {/* Middle column - center content */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
          <Box sx={{ position: 'relative', width: '100%', maxWidth: '520px', display: 'flex', flexDirection: 'column', alignItems: 'stretch', height: 424 }}>

          {/* Fixed area for icon (keeps icon position consistent). Default gap to title is 30px unless overridden via rowGaps.r12 */}
          <Box sx={{ position: 'relative', width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', height: 60, mb: rowGaps?.r12 ? `${rowGaps.r12}px` : '30px' }}>
            <Box
              sx={{
                borderWidth: '0px',
                width: '60px',
                height: '60px',
                backgroundColor: 'rgba(0, 111, 230, 1)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            />

            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                '& svg': {
                  width: '32px !important',
                  height: '32px !important',
                  color: '#D0F0FF',
                  '& path': { fill: '#D0F0FF' }
                }
              }}
            >
              {icon}
            </Box>
          </Box>

          {/* Title/subtitle area (stable) */}
          <Box sx={{ width: '100%', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingX: titlePaddingX}}>
            <Typography
              component="h1"
              sx={{
                fontFamily: '"Inter-Light", "Inter Light", "Inter", sans-serif',
                fontWeight: 200,
                fontStyle: 'normal',
                fontSize: '32px',
                color: '#373D3F',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                maxWidth: '100%',
                height: '42px',
                lineHeight: '40px',
                display: 'block',
              }}
            >
              {title}
            </Typography>

            {subtitle && (
              <Typography
                sx={{
                  marginTop: 1.5,
                  fontStyle: 'normal',
                  fontSize: '16px',
                  color: '#373D3F',
                  textAlign: 'center',
                  fontFamily: '"Inter-Regular", "Inter", sans-serif',
                  fontWeight: 400,
                  lineHeight: 1,
                  whiteSpace: 'pre-line',
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>

          {/* Main content area: inputs at top, action anchored at bottom to avoid layout shifts */}
          <Box
            sx={
              avoidSpaceBetween
                ? { width: '100%', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'flex-start', gap: '74px', paddingX: 3, paddingTop: '30px' }
                : { width: '100%', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', paddingX: 3, paddingTop: '30px' }
            }
          >
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
              {inputs}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              {action}
            </Box>
          </Box>

        </Box>
      </Box>

      {/* Right column - intentionally empty to preserve 3-column balance */}
      <Box />
    </Box>
  );
};

export default SharedAuthLayout;

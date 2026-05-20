import React, { Suspense } from 'react';
import { Box } from '@mui/material';
import { Add, Subtract, Reset } from '@carbon/icons-react';
import ActionButton from '../form-fields/ActionButton';
// Module Federation imports
const CustomTooltip = React.lazy(() => import('../common/CustomTooltip'));

interface ZoomControlsProps {
  zoomIndex: number;
  zoomSteps: readonly number[];
  onZoomIn: () => void;
  onZoomOut: () => void;
  onZoomReset: () => void;
}

const ZoomControls: React.FC<ZoomControlsProps> = ({
  zoomIndex,
  zoomSteps,
  onZoomIn,
  onZoomOut,
  onZoomReset,
}) => {
  return (
    <Box sx={{
      position: 'absolute',
      right: 30,
      bottom: 30,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      zIndex: 2,
      width: '31px',
      height: '110px',
      background: 'inherit',
      backgroundColor: 'rgba(242, 242, 240, 1)',
      boxSizing: 'border-box',
      borderWidth: '1px',
      borderStyle: 'solid',
      borderColor: 'rgba(240, 239, 239, 1)',
      borderRadius: '20.5px',
      padding: '8px 4px',
      justifyContent: 'space-between'
    }}>
      <Suspense fallback={<div></div>}>
        <CustomTooltip title="Zoom In" placement="bottom">
          <ActionButton
            icon={<Add size={24} />}
            text={""}
            onClick={onZoomIn}
            disabled={zoomIndex >= zoomSteps.length - 1}
            disableRipple={true}
            sx={{
              borderRadius: '8px',
              width: '28px',
              height: '28px',
              minWidth: '28px',
              minHeight: '28px',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.6)'
              },
              '&:disabled': {
                backgroundColor: 'rgba(240, 240, 240, 1)',
                color: 'rgba(176, 176, 176, 1)'
              }
            }}
            contentSx={{ padding: 0, width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            textSx={{ display: 'none' }}
            buttonProps={{ 'aria-label': 'Zoom In', type: 'button' }}
          />
        </CustomTooltip>
      </Suspense>
      
      <Suspense fallback={<div></div>}>
        <CustomTooltip title="Reset Zoom" placement="bottom">
          <ActionButton
            icon={<Box className="reset-icon" sx={{ display: 'none', alignItems: 'center', justifyContent: 'center' }}><Reset size={14} /></Box>}
            text={<Box className="zoom-text">{Math.round(zoomSteps[zoomIndex] * 100)}%</Box>}
            onClick={onZoomReset}
            disableRipple={true}
            sx={{
              backgroundColor: 'transparent',
              borderRadius: '4px',
              px: 0.5,
              py: 0.25,
              fontFamily: "Inter Tight, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              fontWeight: 500,
              fontStyle: 'normal',
              fontSize: '10px',
              letterSpacing: 'normal',
              color: '#333333',
              textAlign: 'center',
              margin: '2px 0',
              lineHeight: 1.2,
              cursor: 'pointer',
              minWidth: '28px',
              height: '28px',
              overflow: 'hidden',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.6)'
              },
              '&:hover .action-button-text': { display: 'none' },
              '&:hover .reset-icon': { display: 'flex' }
            }}
            contentSx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 'auto',
              gap: '0px',
              height: '100%',
              transition: 'all 0.2s ease'
            }}
            textSx={{ fontSize: '10px', lineHeight: 1.2 }}
            buttonProps={{ type: 'button', 'aria-label': 'Reset Zoom', style: { paddingRight: '2px' } }}
          />
        </CustomTooltip>
      </Suspense>
      
      <Suspense fallback={<div>Loading...</div>}>
        <CustomTooltip title="Zoom Out" placement="bottom">
          <ActionButton
            icon={<Subtract size={24} />}
            text={""}
            onClick={onZoomOut}
            disabled={zoomIndex <= 0}
            disableRipple={true}
            sx={{
              borderRadius: '8px',
              width: '28px',
              height: '28px',
              minWidth: '28px',
              minHeight: '28px',
              '&:hover': {
                backgroundColor: 'rgba(255, 255, 255, 0.6)'
              },
              '&:disabled': {
                backgroundColor: 'rgba(240, 240, 240, 1)',
                color: 'rgba(176, 176, 176, 1)'
              }
            }}
            contentSx={{ padding: 0, width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            textSx={{ display: 'none' }}
            buttonProps={{ 'aria-label': 'Zoom Out', type: 'button' }}
          />
        </CustomTooltip>
      </Suspense>
    </Box>
  );
};

export default ZoomControls;


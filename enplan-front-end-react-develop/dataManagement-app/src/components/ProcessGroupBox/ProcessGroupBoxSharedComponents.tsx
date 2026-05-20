// Shared components to reduce code duplication
import React, { useCallback, Suspense } from 'react';
import { Box } from '@mui/material';
import { InformationFilled } from '@carbon/icons-react';
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));

/**
 * Shared tooltip icon button styling
 */
export const TOOLTIP_ICON_BUTTON_SX = {
  display: 'flex',
  alignItems: 'center',
  cursor: 'pointer',
  justifyContent: 'center',
  marginLeft: '2px',
  background: 'none',
  border: 'none',
  padding: 0,
  pointerEvents: 'auto' as const,
  '&:hover svg': {
    color: '#87ceeb !important',
    transition: 'color 0.1s ease'
  },
  '& svg': {
    color: '#6c757d',
    transition: 'color 0.1s ease',
    pointerEvents: 'none' as const
  }
};

/**
 * Shared label style
 */
export const FIELD_LABEL_STYLE: React.CSSProperties = {
  fontSize: '12.084px',
  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  color: '#4A4E52',
  fontWeight: 600,
};

/**
 * Tooltip icon button component
 */
interface TooltipIconButtonProps {
  title: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
}

export const TooltipIconButton: React.FC<TooltipIconButtonProps> = ({ title, placement = 'top' }) => {
  return (
    <Suspense fallback={<span />}>
      <IconWithTooltip title={title} placement={placement} icon={(
        <Box component="button" type="button" sx={TOOLTIP_ICON_BUTTON_SX}>
          <InformationFilled size={14} />
        </Box>
      )} />
    </Suspense>
  );
};

/**
 * Field label with tooltip component
 */
interface FieldLabelWithTooltipProps {
  htmlFor: string;
  label: string;
  tooltipTitle: string;
}

export const FieldLabelWithTooltip: React.FC<FieldLabelWithTooltipProps> = ({ htmlFor, label, tooltipTitle }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '8px', fontSize: '12px' }}>
      <label htmlFor={htmlFor} style={FIELD_LABEL_STYLE}>
        {label}
      </label>
      <TooltipIconButton title={tooltipTitle} />
    </Box>
  );
};

/**
 * Hook to create wrapped setters that mark user as having edited
 */
export const useWrappedSetter = <T,>(
  componentId: string,
  setter: (value: T) => void,
  markUserHasEdited: (id: string) => void
): ((value: T) => void) => {
  return useCallback((value: T) => {
    markUserHasEdited(componentId);
    setter(value);
  }, [componentId, setter, markUserHasEdited]);
};

/**
 * Shared button styles for Cancel button
 */
export const SECONDARY_BUTTON_SX = {
  fontSize: '12px',
  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  color: '#0066ee',
  textTransform: 'none' as const,
  minWidth: 'auto',
  padding: '6px 16px',
  '&:hover': {
    backgroundColor: 'transparent',
  }
};

/**
 * Shared button styles for Primary/Ok button
 */
export const PRIMARY_BUTTON_SX = {
  fontSize: '12px',
  fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  backgroundColor: '#0066ee',
  textTransform: 'none' as const,
  minWidth: 'auto',
  padding: '6px 16px',
  '&:hover': {
    backgroundColor: '#0066ee',
  }
};

/**
 * Shared icon button styles for Add/Verification buttons
 */
export const ICON_BUTTON_SX = {
  width: '24px',
  height: '24px',
  border: 'none',
  backgroundColor: '#0066ee',
  cursor: 'pointer',
  borderRadius: '4px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 0,
  '&:hover': {
    backgroundColor: '#0066ee',
  },
};

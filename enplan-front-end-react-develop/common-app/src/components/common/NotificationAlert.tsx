import React, { useState, useEffect } from 'react';
import { Snackbar, Paper, Box, Typography, Backdrop, keyframes } from '@mui/material';
import ActionButton from '../form-fields/ActionButton';
import { CheckmarkFilled, WarningAltFilled } from '@carbon/icons-react';
import CloseIcon from './CloseIcon/CloseIcon';

// Shake animation keyframes
const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-8px); }
  20%, 40%, 60%, 80% { transform: translateX(8px); }
`;

// Highlight pulse animation keyframes
const highlightPulse = keyframes`
  0% { box-shadow: 0px 2px 8px rgba(0,0,0,0.08); }
  50% { box-shadow: 0px 0px 20px rgba(246, 165, 0, 0.6), 0px 2px 8px rgba(0,0,0,0.08); }
  100% { box-shadow: 0px 2px 8px rgba(0,0,0,0.08); }
`;

export type NotificationAction = {
  label: string;
  onClick: () => void;
  emphasis?: 'primary' | 'secondary';
};

type NotificationVariant = 'success' | 'warning' | 'error' | 'info';

interface NotificationAlertProps {
  open: boolean;
  variant: NotificationVariant;
  title?: string;
  message: string;
  onClose: () => void;
  actions?: NotificationAction[];
  /**
   * Auto-dismiss in ms. Defaults to 3000ms (3 seconds) for success, undefined for warnings with actions
   */
  autoHideDuration?: number;
  /**
   * Whether to show a backdrop that blocks interaction with the page.
   * Defaults to true when actions are present (e.g., warning dialogs)
   */
  showBackdrop?: boolean;
}

/**
 * A reusable notification component that can display:
 * - Success alerts (auto-dismissible)
 * - Warning dialogs (with action buttons)
 * - Error messages
 * - Info messages
 * 
 * Features:
 * - Top-right positioning
 * - Variant-specific styling (colors, icons)
 * - Action buttons for warnings
 * - Auto-dismiss for success alerts
 * - Manual close button
 */
const NotificationAlert: React.FC<NotificationAlertProps> = ({
  open,
  variant,
  title,
  message,
  onClose,
  actions = [],
  autoHideDuration,
  showBackdrop,
}) => {
  // State to trigger attention animation when user clicks outside
  const [triggerAttention, setTriggerAttention] = useState(false);

  // Reset animation state when dialog closes
  useEffect(() => {
    if (!open) {
      setTriggerAttention(false);
    }
  }, [open]);

  const paletteByVariant: Record<NotificationVariant, { 
    stripe: string; 
    bg: string; 
    icon: string; 
    defaultTitle: string;
    iconComponent: React.ReactNode;
  }> = {
    success: { 
      stripe: '#2E7D32', 
      bg: '#F3FFF5', 
      icon: '#2E7D32', 
      defaultTitle: 'Success',
      iconComponent: <CheckmarkFilled size={18} color="currentColor" />
    },
    warning: { 
      stripe: '#F6A500', 
      bg: '#FFFCF7', 
      icon: '#F6A500', 
      defaultTitle: 'Warning – Action Required',
      iconComponent: <WarningAltFilled size={18} color="currentColor" />
    },
    error: { 
      stripe: '#D32F2F', 
      bg: '#FFF5F5', 
      icon: '#D32F2F', 
      defaultTitle: 'Error',
      iconComponent: <WarningAltFilled size={18} color="currentColor" />
    },
    info: { 
      stripe: '#1976D2', 
      bg: '#F5F9FF', 
      icon: '#1976D2', 
      defaultTitle: 'Information',
      iconComponent: <WarningAltFilled size={18} color="currentColor" />
    },
  };

  const palette = paletteByVariant[variant];
  const resolvedTitle = title ?? palette.defaultTitle;
  
  // Auto-hide duration logic
  const getAutoHideDuration = () => {
    if (autoHideDuration !== undefined) return autoHideDuration;
    if (variant === 'success') return 3000; // Default 3 seconds for success
    if (actions.length > 0) return undefined; // No auto-hide for warnings with actions
    return 5000; // Default 5 seconds for other variants
  };

  // Determine if backdrop should be shown (default to true when actions are present)
  const shouldShowBackdrop = showBackdrop ?? actions.length > 0;

  // For warnings with actions, prevent closing by clicking outside or ESC
  const handleClose = (_event: React.SyntheticEvent<any> | Event, reason?: string) => {
    // If there are actions present, only allow programmatic close (via action buttons)
    if (actions.length > 0 && (reason === 'clickaway' || reason === 'escapeKeyDown')) {
      return;
    }
    onClose();
  };

  // Handle backdrop click to trigger attention animation
  const handleBackdropClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Trigger attention animation
    setTriggerAttention(true);
    
    // Reset after animation completes (600ms duration)
    setTimeout(() => {
      setTriggerAttention(false);
    }, 600);
  };

  return (
    <>
      {/* Transparent backdrop to block interaction without visual overlay */}
      {shouldShowBackdrop && (
        <Backdrop
          open={open}
          sx={{
            zIndex: 9998,
            backgroundColor: 'transparent', // No visual change
          }}
          onClick={handleBackdropClick}
        />
      )}
      <Snackbar
        open={open}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        onClose={handleClose}
        autoHideDuration={getAutoHideDuration()}
        // Ensure snackbar stays below the host/admin header + local header — use CSS var if available,
        // fallback to 84px (admin 42px + local 42px) so it doesn't overlap the header region
        // Ensure snackbar stays below the host/admin header + local header — use CSS vars if available.
        // `--app-header-total-height` falls back to 84px (admin 42px + local 42px).
        // `--app-notification-right-offset` allows micro-frontends to nudge the alert horizontally.
        sx={{
          zIndex: 9999,
          // Keep the notification below any host/local headers.
          // Fallback to 84px (admin 42px + local 42px).
          top: 'calc(var(--app-header-total-height, 76px) + 8px) !important',
          // Allow micro-frontends to nudge the alert horizontally.
          right: 'var(--app-notification-right-offset, 0px) !important',
          // Use fixed positioning so offset vars align to viewport.
          position: 'fixed',
          // Ensure layout sizing is predictable.
          boxSizing: 'border-box',
          // Keep styles minimal and overridable via CSS variables.
          // zIndex left intentionally high for visibility.
          // Avoid setting colors or typographic styles here.
          // Actions and visual styling applied in Paper child.
          // This block intentionally concise and stable.
          // End of sx block comments.
        }}
      >
      <Paper
        elevation={3}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          bgcolor: palette.bg,
          borderLeft: `4px solid ${palette.stripe}`,
          minWidth: 320,
          maxWidth: 420,
          px: 2,
          py: 1.5,
          boxShadow: '0px 2px 8px rgba(0,0,0,0.08)',
          // Apply attention animation when user clicks outside
          animation: triggerAttention ? `${shake} 0.4s ease-in-out, ${highlightPulse} 0.6s ease-in-out` : 'none',
        }}
      >
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <Box sx={{ mt: '2px', color: palette.icon, lineHeight: 0 }}>
            {palette.iconComponent}
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#3C4043', fontSize: '12.5px', flex: 1 }}>
            {resolvedTitle}
          </Typography>
          <CloseIcon
            onClick={onClose}
            ariaLabel="Close"
            disableHover
          />
        </Box>

        {/* Body */}
        <Typography sx={{ color: '#5F6368', fontSize: '12px', mt: 0.5, mb: 1 }}>
          {message}
        </Typography>

        {/* Actions */}
        {actions.length > 0 && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            {actions.map((action, idx) => (
              <ActionButton
                key={`${action.label}-${idx}`}
                onClick={action.onClick}
                text={action.label}
                textColor={action.emphasis === 'primary' ? palette.icon : '#3C4043'}
                disableRipple={true}
                sx={{
                  p: 0,
                  minWidth: 0,
                  backgroundColor: 'transparent',
                  '&:hover': { backgroundColor: 'transparent' },
                  '&:hover .action-button-text': { textDecoration: 'underline' },
                }}
                textSx={{ fontSize: '12px', fontWeight: action.emphasis === 'primary' ? 700 : 500, textTransform: 'none' }}
              />
            ))}
          </Box>
        )}
      </Paper>
    </Snackbar>
    </>
  );
};

export default NotificationAlert;

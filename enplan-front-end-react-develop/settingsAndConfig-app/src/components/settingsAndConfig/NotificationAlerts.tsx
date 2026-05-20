import React from 'react';

// Lazy load the NotificationAlert component
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));


interface ConfirmationNotificationProps {
  open: boolean;
  message?: string;
  onConfirmNo: () => void;
  onConfirmYes: () => void;
}

interface ValidationNotificationProps {
  open: boolean;
  variant: 'success' | 'error' | 'warning' | 'info';
  message?: string;
  onClose: () => void;
  autoHideDuration?: number;
}

interface NotificationAlertsProps {
  confirmation?: ConfirmationNotificationProps;
  validation?: ValidationNotificationProps;
}

/**
 * Common notification alerts component that handles both confirmation dialogs
 * and validation/success notifications to eliminate code duplication.
 */
const NotificationAlerts: React.FC<NotificationAlertsProps> = ({
  confirmation,
  validation,
}) => {
  return (
    <>
      {/* Confirmation dialog for Reset/Cancel */}
      {confirmation && (
        <React.Suspense fallback={null}>
          <NotificationAlert
            open={confirmation.open}
            variant="warning"
            title="Warning – Action Required"
            message={confirmation.message}
            onClose={confirmation.onConfirmNo}
            actions={[
              { label: 'No', onClick: confirmation.onConfirmNo, emphasis: 'secondary' },
              { label: 'Yes', onClick: confirmation.onConfirmYes, emphasis: 'primary' },
            ]}
          />
        </React.Suspense>
      )}

      {/* Validation / Success notification */}
      {validation && (
        <React.Suspense fallback={null}>
          <NotificationAlert
            open={validation.open}
            variant={validation.variant === 'success' ? 'success' : 'error'}
            title={validation.variant === 'success' ? 'Success Notification' : 'Failure'}
            message={validation.message}
            onClose={validation.onClose}
            autoHideDuration={validation.autoHideDuration}
          />
        </React.Suspense>
      )}
    </>
  );
};

export default NotificationAlerts;
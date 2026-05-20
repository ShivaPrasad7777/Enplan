import React from 'react';
import { Box } from '@mui/material';
import GridStyles from '../../components/grid/GridStyles';
import NotificationAlerts from './NotificationAlerts';
const FormHeader = React.lazy(() => import('commonApp/FormHeader'));
import { settingsAndConfigStyles } from '../../constants/settingsAndConfigConstants';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';

interface ValidationNotification {
  open: boolean;
  variant: 'success' | 'error' | 'info' | 'warning';
  message?: string;
}

interface Props {
  title: string;
  isInAdminApp?: boolean;
  isFormModified: boolean;
  isSaveLoading?: boolean;
  isNextDisabled?: boolean;
  onBack: () => void;
  onReset: () => void;
  onCancel: () => void;
  onSave?: () => void;
  onNext?: () => void;
  confirmOpen: boolean;
  confirmMessage?: string;
  handleConfirmYes: () => void;
  handleConfirmNo: () => void;
  validationNotification: ValidationNotification;
  closeValidationNotification: () => void;
  children: React.ReactNode;
}

const ConfigFormShell: React.FC<Props> = ({
  title,
  isInAdminApp = false,
  isFormModified,
  isSaveLoading = false,
  isNextDisabled = false,
  onBack,
  onReset,
  onCancel,
  onSave,
  onNext,
  confirmOpen,
  confirmMessage,
  handleConfirmYes,
  handleConfirmNo,
  validationNotification,
  closeValidationNotification,
  children,
}) => {
  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        backgroundColor: '#FAFAF9',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        ...(isInAdminApp && {
          height: '100%',
          maxHeight: '100%',
          position: 'relative',
        }),
      }}
    >
      <Box
        onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1000,
          backgroundColor: '#fff',
          boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
          width: '100%',
          height: '40px',
          minHeight: '40px',
          flexShrink: 0,
          borderBottom: '1px solid #e0e0e0',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          MozUserSelect: 'none',
          msUserSelect: 'none',
          ...(isInAdminApp && {
            position: 'sticky',
            top: 0,
            zIndex: 1001,
          }),
        }}
      >
        <React.Suspense fallback={<div></div>}>
          <FormHeader
            title={title}
            onBack={onBack}
            onReset={onReset}
            onCancel={onCancel}
            onSave={onSave}
            onNext={onNext}
            showBackButton={true}
            showResetButton={true}
            showCancelButton={true}
            showSaveButton={true}
            showNextButton={true}
            useSubmitIcon={true}
            submitButtonText="Submit"
            isFormModified={isFormModified}
            isSaveDisabled={true}
            isSaveLoading={isSaveLoading}
            isNextDisabled={isNextDisabled}
          />
        </React.Suspense>
      </Box>

      <GridStyles />

      <Box sx={{
        ...settingsAndConfigStyles.gridContainer,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
      }}>
        <div style={{
          ...settingsAndConfigStyles.gridWrapper,
          height: '100%',
          overflow: 'hidden',
          flex: '1 1 auto',
          minHeight: 0,
        }}>
          <Box sx={{ maxWidth: '100%', width: '100%', p: '14px' }}>
            <Box sx={{
              ...ssoConfigurationStyles.entityFormContainer,
              backgroundColor: '#fff',
              borderRadius: 2,
              border: '1px solid #e0e0e0',
            }}>
              {children}
            </Box>
          </Box>
        </div>
      </Box>

      {/* Notification alerts */}
      <NotificationAlerts
        confirmation={{
          open: confirmOpen,
          message: confirmMessage,
          onConfirmNo: handleConfirmNo,
          onConfirmYes: handleConfirmYes,
        }}
        validation={{
          open: validationNotification.open,
          variant: validationNotification.variant,
          message: validationNotification.message,
          onClose: closeValidationNotification,
          autoHideDuration: validationNotification.variant === 'success' ? 5000 : undefined,
        }}
      />
    </Box>
  );
};

export default ConfigFormShell;

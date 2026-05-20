import React, { Suspense } from 'react';
import { Box, Container } from '@mui/material';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';

const FormHeader = React.lazy(() => import('commonApp/FormHeader'));
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));

interface FormPageLayoutProps {
  title: string;
  children: React.ReactNode;
  onBack?: () => void;
  onReset?: () => void;
  onCancel?: () => void;
  onSave?: () => void;
  onNext?: () => void;
  isSaveLoading?: boolean;
  isSaveDisabled?: boolean;
  isNextDisabled?: boolean;
  isFormModified?: boolean;
  useSubmitIcon?: boolean;
  submitButtonText?: string;
}

const FormPageLayout: React.FC<FormPageLayoutProps> = ({
  title,
  children,
  onBack,
  onReset,
  onCancel,
  onSave,
  onNext,
  isSaveLoading,
  isSaveDisabled,
  isNextDisabled,
  isFormModified,
  useSubmitIcon,
  submitButtonText,
}) => {
  const isInAdminApp = window.location.pathname.includes('/admin/settings-and-config');

  return (
    <Box
      className="form-page-layout"
      sx={{
        ...ssoConfigurationStyles.container,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        height: '100%',
        width: '100%',
        ...(isInAdminApp && {
          height: '100%',
          maxHeight: '100%',
          position: 'relative',
        }),
      }}
    >
      <Box sx={{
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
        ...(isInAdminApp && {
          position: 'sticky',
          top: 0,
          zIndex: 1001,
        }),
      }}>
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
          isFormModified={!!isFormModified}
          isSaveLoading={isSaveLoading}
          isSaveDisabled={isSaveDisabled}
          isNextDisabled={isNextDisabled}
          useSubmitIcon={useSubmitIcon}
          submitButtonText={submitButtonText}
        />
      </Box>

      <Box
        className={isInAdminApp ? 'form-page-scrollable' : ''}
        sx={{
          ...ssoConfigurationStyles.scrollableContent,
          flex: '1 1 auto',
          overflowY: 'auto',
          overflowX: 'hidden',
          height: 'calc(100% - 40px)',
          ...(isInAdminApp && {
            height: 'calc(100% - 40px)',
            overflowY: 'auto',
            overflowX: 'hidden',
          }),
        }}
      >
        <Container maxWidth="xl" sx={{ py: 0, px: 0, maxWidth: '100%', width: '100%' }}>
          {children}
        </Container>
      </Box>

      <Suspense fallback={null}>
        <NotificationAlert open={false} variant="success" title="" message="" onClose={() => {}} />
      </Suspense>
    </Box>
  );
};

export default FormPageLayout;

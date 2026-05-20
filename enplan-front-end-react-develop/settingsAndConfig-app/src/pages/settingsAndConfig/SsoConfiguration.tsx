import React, { Suspense, useState } from 'react';
import { useDispatch } from 'react-redux';
import FormPageLayout from '../../components/layout/FormPageLayout';

// Module Federation imports
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));
import { useSsoForm } from '../../hooks/useSsoForm';
import SsoFormFields from '../../components/settingsAndConfig/SsoFormFields';
import { setHasConfigs } from '../../store/Reducers/ssoConfigSlice';
import { fetchSsoProviders } from '../../store/Reducers/ssoProviderSlice';
import useValidationNotification from '../../hooks/useValidationNotification';

const SsoConfiguration: React.FC = () => {
  const dispatch = useDispatch();
  

  const { validationNotification, showSuccess, showError, close } = useValidationNotification();

  // Track validation success state for Submit button
  const [isValidationSuccessful, setIsValidationSuccessful] = useState<boolean>(false);

  // Use the custom hook for form logic
  const {
    formData,
    validationErrors,
    loading,
    confirmOpen,
    confirmMessage,
    handleInputChange: originalHandleInputChange,
    handleReset: originalHandleReset,
    handleCancel,
    handleBack,
    handleSave,
    handleConfirmYes,
    handleConfirmNo,
    isResetEnabled,
    setValidationErrors,
    providerOptions,
    isEditMode,
  } = useSsoForm();

  // Wrap handleInputChange to reset validation state
  const handleInputChange = (field: string, value: any) => {
    originalHandleInputChange(field, value);
    setIsValidationSuccessful(false);
  };

  // Wrap handleReset to reset validation state
  const handleReset = () => {
    originalHandleReset();
    setIsValidationSuccessful(false);
  };

  // Validation helper function
  const validateForm = (): boolean => {
    const errors: any = {};
    
    // Add validation logic here for SSO fields
    // Example:
    // if (!formData.provider_id?.trim()) {
    //   errors.provider_id = 'Provider ID is required';
    // }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Enhanced save handler that validates before saving
  const handleSaveWithValidation = async () => {
    if (!validateForm()) {
      return;
    }
    try {
      await handleSave();
      // No notification alert - save happens silently
    } catch (error: any) {
      // Don't show error notification - errors will be handled by the calling component
      console.error('Error saving SSO configuration:', error);
      // Re-throw error so it can be handled upstream if needed
      throw error;
    }
  };

  // Submit handler - saves configuration and updates Redux state
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    try {
      await handleSave();
      // Update Redux state to change Configure button to View
      dispatch(setHasConfigs(true));
      // Refresh SSO providers to update hasActiveProvider state
      // @ts-ignore
      dispatch(fetchSsoProviders());
      // Navigate back after successful submit (no notification alert)
      handleBack();
    } catch (error: any) {
      // Don't show error notification - errors will be handled by the calling component
      console.error('Error saving SSO configuration:', error);
      // Re-throw error so it can be handled upstream if needed
      throw error;
    }
  };

  // Handle validation success
  const handleValidationSuccess = (message: string) => {
    showSuccess(message);
    // Enable Submit button after successful validation
    setIsValidationSuccessful(true);
  };

  // Handle validation error
  const handleValidationError = (messageOrFieldErrors?: string | Record<string, string>) => {
    // If we received a map of field errors, surface them inline on the form
    if (messageOrFieldErrors && typeof messageOrFieldErrors === 'object') {
      setValidationErrors((prev: any) => ({ ...prev, ...messageOrFieldErrors }));
      // Ensure Submit remains disabled
      setIsValidationSuccessful(false);
      return;
    }

    // For string or unspecified validation failure show a standard message
    showError(typeof messageOrFieldErrors === 'string' && messageOrFieldErrors.length > 0 ? messageOrFieldErrors : 'Validation Failed');
  };

  // Close validation notification
  const handleCloseValidationNotification = () => {
    close();
  };

  return (
    <FormPageLayout
      title="Setup Single Sign-On"
      onBack={handleBack}
      onReset={handleReset}
      onCancel={handleCancel}
      onSave={() => { void handleSaveWithValidation(); }}
      onNext={handleSubmit}
      useSubmitIcon={true}
      submitButtonText="Submit"
      isSaveLoading={loading}
      isSaveDisabled={true}
      isNextDisabled={loading || !isValidationSuccessful}
      isFormModified={isResetEnabled()}
    >
      {/* SSO Form Fields */}
      <SsoFormFields
        formData={formData}
        validationErrors={validationErrors}
        providerOptions={providerOptions}
        onInputChange={handleInputChange}
        onValidationSuccess={handleValidationSuccess}
        onValidationError={handleValidationError}
        isEditMode={isEditMode}
        isFormModified={isResetEnabled()}
      />

      {/* Top-right confirmation for Reset/Cancel */}
      <Suspense fallback={null}>
        <NotificationAlert
          open={confirmOpen}
          variant="warning"
          title="Warning – Action Required"
          message={confirmMessage}
          onClose={handleConfirmNo}
          actions={[
            { label: 'No', onClick: handleConfirmNo, emphasis: 'secondary' },
            { label: 'Yes', onClick: handleConfirmYes, emphasis: 'primary' },
          ]}
        />
      </Suspense>

      {/* Validation notification */}
      <Suspense fallback={null}>
        <NotificationAlert
          open={validationNotification.open}
          variant={validationNotification.variant}
          title={validationNotification.variant === 'success' ? 'Success Notification' : 'Failure'}
          message={validationNotification.message}
          onClose={handleCloseValidationNotification}
          autoHideDuration={validationNotification.variant === 'success' ? 5000 : undefined}
        />
      </Suspense>
    </FormPageLayout>
  );
};

export default SsoConfiguration;


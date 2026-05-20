import { useState } from 'react';
import useConfirmDialog from '../../hooks/useConfirmDialog';
import useValidationNotification from '../../hooks/useValidationNotification';
import { getBasePathFromPathname } from './setupHelpers';
import { useLocation } from 'react-router-dom';

export const hasAllFields = (fields: Array<string | undefined | null>) =>
  fields.every(f => !!f && f.toString().trim() !== '');

export const computeIsValidateEnabled = (fieldsFilled: boolean, isEditMode: boolean, isFormModified: boolean) =>
  isEditMode ? (fieldsFilled && isFormModified) : fieldsFilled;

export const computeIsSubmitEnabled = (
  fieldsFilled: boolean,
  isEditMode: boolean,
  isFormModified: boolean,
  isValidationSuccessful: boolean
) => {
  if (!isValidationSuccessful) return false;
  if (isEditMode) {
    return isFormModified && fieldsFilled;
  }
  return fieldsFilled;
};

// Common form state hook
export const useFormState = () => {
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [isFormModified, setIsFormModified] = useState<boolean>(false);
  const [isValidationSuccessful, setIsValidationSuccessful] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const { confirmOpen, confirmMessage, openConfirm, handleConfirmYes, handleConfirmNo } = useConfirmDialog();
  const { validationNotification, showSuccess, showError, close } = useValidationNotification();
  const location = useLocation();

  // Helper function to get base path
  const getBasePath = () => getBasePathFromPathname(location?.pathname ?? '');

  return {
    validationErrors,
    setValidationErrors,
    isFormModified,
    setIsFormModified,
    isValidationSuccessful,
    setIsValidationSuccessful,
    loading,
    setLoading,
    confirmOpen,
    confirmMessage,
    openConfirm,
    handleConfirmYes,
    handleConfirmNo,
    validationNotification,
    showSuccess,
    showError,
    close,
    getBasePath,
  };
};

// Common validation response handler
export const createValidationResponseHandler = (
  handleValidationSuccess: (message: string) => void,
  handleValidationError: (message: string) => void,
  successMessage: string,
  failureMessage: string,
  logPrefix: string
) => {
  return async (validationPromise: Promise<any>) => {
    try {
      const response = await validationPromise;
      console.log(`${logPrefix} validation API response:`, response);

      if (response?.success) {
        handleValidationSuccess(successMessage);
      } else {
        handleValidationError(failureMessage);
      }
    } catch (error: any) {
      console.error(`${logPrefix} validation API error:`, error);
      handleValidationError(failureMessage);
    }
  };
};

// Common disabled save handler
export const createDisabledSaveHandler = () => {
  return () => {
    // Save is disabled per requirements
  };
};

// Common mobile notification field configurations
export const getMobileNotificationFields = (formData: any, validationErrors: any, handleInputChange: (key: string, value: string) => void) => {
  return [
    { 
      key: 'accountSid', 
      label: 'Account SID', 
      value: formData.accountSid, 
      onChange: (v: string) => handleInputChange('accountSid', v), 
      placeholder: 'Enter Account SIDs', 
      tooltip: 'Enter the Account SID used to authenticate API requests.', 
      required: true, 
      error: !!validationErrors?.accountSid, 
      errorMessage: validationErrors?.accountSid 
    },
    { 
      key: 'authToken', 
      label: 'Auth Token', 
      value: formData.authToken, 
      onChange: (v: string) => handleInputChange('authToken', v), 
      placeholder: 'Enter Auth Token', 
      tooltip: 'Enter the authentication token provided by your service provider.', 
      required: true, 
      error: !!validationErrors?.authToken, 
      errorMessage: validationErrors?.authToken, 
      type: 'password', 
      allowCopyPaste: true, 
      inputName: 'mobile-auth-token', 
      inputId: 'mobile-auth-token' 
    },
    { 
      key: 'phoneNumber', 
      label: 'Phone Number', 
      value: formData.phoneNumber, 
      onChange: (v: string) => handleInputChange('phoneNumber', v), 
      placeholder: 'Enter Phone Number', 
      tooltip: 'Enter the registered business phone number to send notifications.', 
      required: true, 
      error: !!validationErrors?.phoneNumber, 
      errorMessage: validationErrors?.phoneNumber 
    },
  ];
};

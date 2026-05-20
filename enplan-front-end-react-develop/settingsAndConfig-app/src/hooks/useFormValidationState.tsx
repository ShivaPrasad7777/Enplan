import useConfirmDialog from './useConfirmDialog';
import useValidationNotification from './useValidationNotification';
import React from 'react';

export interface FormValidationState {
  validationErrors: Record<string, string>;
  setValidationErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  isFormModified: boolean;
  setIsFormModified: React.Dispatch<React.SetStateAction<boolean>>;
  isValidationSuccessful: boolean;
  setIsValidationSuccessful: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  confirmHooks: ReturnType<typeof useConfirmDialog>;
  validationNotificationHooks: ReturnType<typeof useValidationNotification>;
}

export default function useFormValidationState(): FormValidationState {
  const [validationErrors, setValidationErrors] = React.useState<Record<string, string>>({});
  const [isFormModified, setIsFormModified] = React.useState<boolean>(false);
  const [isValidationSuccessful, setIsValidationSuccessful] = React.useState<boolean>(false);
  const [loading, setLoading] = React.useState<boolean>(false);

  const confirmHooks = useConfirmDialog();
  const validationNotificationHooks = useValidationNotification();

  return {
    validationErrors,
    setValidationErrors,
    isFormModified,
    setIsFormModified,
    isValidationSuccessful,
    setIsValidationSuccessful,
    loading,
    setLoading,
    confirmHooks,
    validationNotificationHooks,
  };
}

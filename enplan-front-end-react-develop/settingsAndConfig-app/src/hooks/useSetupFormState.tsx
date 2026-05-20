// no React hooks required here other than those provided by imported helpers
import { useLocation } from 'react-router-dom';
import useFormValidationState from './useFormValidationState';
import { getBasePathFromPathname } from '../pages/settingsAndConfig/setupHelpers';

export interface SetupFormStateHooks {
  validationErrors: Record<string, string>;
  setValidationErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  isFormModified: boolean;
  setIsFormModified: React.Dispatch<React.SetStateAction<boolean>>;
  isValidationSuccessful: boolean;
  setIsValidationSuccessful: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  confirmOpen: boolean;
  confirmMessage: string;
  confirmType: string;
  openConfirm: (type: string, message: string, yesCb: () => void) => void;
  handleConfirmYes: () => void;
  handleConfirmNo: () => void;
  validationNotification: any;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  close: () => void;
  getBasePath: () => string;
}

/**
 * Common hook for setup form state and validation
 * Eliminates duplication across SetupSMTP, SetupChannelIntegration, etc.
 */
export default function useSetupFormState(): SetupFormStateHooks {
  const location = useLocation();
  
  const {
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
  } = useFormValidationState();

  const { confirmOpen, confirmMessage, confirmType, openConfirm, handleConfirmYes, handleConfirmNo } = confirmHooks;
  const { validationNotification, showSuccess, showError, close } = validationNotificationHooks;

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
    confirmType,
    openConfirm,
    handleConfirmYes,
    handleConfirmNo,
    validationNotification,
    showSuccess,
    showError,
    close,
    getBasePath,
  };
}

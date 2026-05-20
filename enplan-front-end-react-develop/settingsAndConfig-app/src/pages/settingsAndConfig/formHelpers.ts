import { Location, NavigateFunction } from 'react-router-dom';

type OpenConfirmFn = (mode: 'cancel' | 'reset', message: string, onYes: () => void) => void;

export function createNavigationHandlers<T extends Record<string, any>>(opts: {
  navigate: NavigateFunction;
  location: Location;
  getBasePath: () => string;
  isFormModified: boolean;
  isEditMode: boolean;
  originalFormData?: T | null;
  setFormData: (fn: T | ((prev: T) => T)) => void;
  setValidationErrors: (v: Record<string, any> | ((prev: Record<string, any>) => Record<string, any>)) => void;
  setIsFormModified: (v: boolean) => void;
  setIsValidationSuccessful: (v: boolean) => void;
  openConfirm: OpenConfirmFn;
}) {
  const {
    navigate,
    location,
    getBasePath,
    isFormModified,
    isEditMode,
    originalFormData,
    setFormData,
    setValidationErrors,
    setIsFormModified,
    setIsValidationSuccessful,
    openConfirm,
  } = opts;

  const handleBack = () => {
    const basePath = getBasePath();
    const returnPath = location?.state?.returnPath;
    if (returnPath) {
      navigate(returnPath, { replace: true });
    } else if (window.history && window.history.length > 1) {
      // navigate back one entry in history
      navigate(-1);
    } else {
      navigate(`${basePath}/notification`, { replace: true });
    }
  };

  // Small helper to clear a form object to sensible empty defaults
  const clearFormToDefaults = (prev: any) => {
    const next: any = { ...prev };
    Object.keys(next).forEach((k) => {
      const v = next[k];
      if (Array.isArray(v)) next[k] = [];
      else if (typeof v === 'boolean') next[k] = false;
      else if (typeof v === 'number') next[k] = 0;
      else next[k] = '';
    });
    return next as T;
  };

  const cancelWithConfirm = () => openConfirm('cancel', 'Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?', () => handleBack());
  const cancelDirect = () => handleBack();
  const handleCancel = () => {
    if (isFormModified) return cancelWithConfirm();
    return cancelDirect();
  };

  const resetWithConfirm = () => {
    openConfirm('reset', 'Once clicked, it will revert all entered data. Do you want to continue?', () => {
      if (isEditMode && originalFormData) {
        setFormData(() => originalFormData);
      } else {
        // Clear all fields when not in edit mode (create/new record)
        setFormData((prev: any) => clearFormToDefaults(prev));
      }
      setValidationErrors({});
      setIsFormModified(false);
      setIsValidationSuccessful(false);
    });
  };

  const resetDirect = () => {
    if (isEditMode && originalFormData) {
      setFormData(() => originalFormData);
    } else {
      setFormData((prev: any) => clearFormToDefaults(prev));
    }
    setValidationErrors({});
    setIsFormModified(false);
    setIsValidationSuccessful(false);
  };

  const handleReset = () => {
    if (isFormModified) return resetWithConfirm();
    return resetDirect();
  };

  return {
    handleBack,
    // explicit variants
    cancelWithConfirm,
    cancelDirect,
    resetWithConfirm,
    resetDirect,
    // compatibility wrappers
    handleCancel,
    handleReset,
  };
}

export function createInputChangeHandler<T extends Record<string, any>>(opts: {
  setFormData: (updater: (prev: T) => T) => void;
  originalFormData?: T | null;
  setIsFormModified: (v: boolean) => void;
  setIsValidationSuccessful: (v: boolean) => void;
  validationErrors: Partial<Record<keyof T, string>> | Record<string, string>;
  setValidationErrors: (v: Record<string, any> | ((prev: Record<string, any>) => Record<string, any>)) => void;
}) {
  const { setFormData, originalFormData, setIsFormModified, setIsValidationSuccessful, validationErrors, setValidationErrors } = opts;

  return (field: keyof T, value: string) => {
    setFormData(prev => {
      const next = { ...prev, [field]: value } as T;
      if (originalFormData) {
        setIsFormModified(JSON.stringify(next) !== JSON.stringify(originalFormData));
      } else {
        setIsFormModified(true);
      }
      return next;
    });
    setIsValidationSuccessful(false);
    const fieldKey = String(field);
    if ((validationErrors as Record<string, string>)[fieldKey]) {
      setValidationErrors((prev: Record<string, string>) => {
        const next = { ...prev } as Record<string, string>;
        delete next[fieldKey];
        return next;
      });
    }
  };
}

export function createValidationNotificationHandlers(opts: {
  showSuccess: (m: string) => void;
  showError: (m: string) => void;
  close: () => void;
  setIsValidationSuccessful?: (v: boolean) => void;
}) {
  const { showSuccess, showError, close, setIsValidationSuccessful } = opts;
  const handleValidationSuccess = (message: string) => {
    showSuccess(message);
    if (typeof setIsValidationSuccessful === 'function') {
      setIsValidationSuccessful(true);
    }
  };
  const handleValidationError = (message: string) => {
    showError(message);
    if (typeof setIsValidationSuccessful === 'function') {
      setIsValidationSuccessful(false);
    }
  };
  const handleCloseValidationNotification = () => close();
  return { handleValidationSuccess, handleValidationError, handleCloseValidationNotification };
}

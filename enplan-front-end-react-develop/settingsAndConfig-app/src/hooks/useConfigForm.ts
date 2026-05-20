import { useCallback, Dispatch, SetStateAction } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import useConfirmDialog from './useConfirmDialog';

interface UseConfigFormArgs<T> {
  isFormModified: boolean;
  setFormData: Dispatch<SetStateAction<T>>;
  originalFormData?: T | null;
  resetToDefault: () => void;
}

export default function useConfigForm<T>({ isFormModified, setFormData, originalFormData, resetToDefault }: UseConfigFormArgs<T>) {
  const navigate = useNavigate();
  const location = useLocation();
  const { confirmOpen, confirmMessage, openConfirm, handleConfirmYes, handleConfirmNo } = useConfirmDialog();

  const getBasePath = useCallback(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    const idx = parts.findIndex(p => p === 'notification');
    if (idx === -1) return '';
    return '/' + parts.slice(0, idx).join('/');
  }, [location.pathname]);

  const handleBack = useCallback(() => {
    const basePath = getBasePath();
    const locationState = location.state as { returnPath?: string } | null;
    const returnPath = locationState?.returnPath;
    if (returnPath) {
      navigate(returnPath, { replace: true });
    } else if (window.history && (window.history.length > 1)) {
      navigate(-1);
    } else {
      navigate(`${basePath}/notification`, { replace: true });
    }
  }, [getBasePath, navigate, location.state]);

  const cancelWithConfirm = useCallback(() => {
    openConfirm('cancel', 'Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?', () => handleBack());
  }, [openConfirm, handleBack]);

  const cancelDirect = useCallback(() => {
    handleBack();
  }, [handleBack]);

  const cancelIfModified = useCallback(() => {
    // Deprecated: choose explicit variant instead of relying on internal boolean.
    // Keep previous behaviour for now by forwarding to confirm when modified.
    if (isFormModified) {
      cancelWithConfirm();
      return;
    }
    cancelDirect();
  }, [isFormModified, cancelWithConfirm, cancelDirect]);

  const cancelAlwaysConfirm = useCallback(() => {
    cancelWithConfirm();
  }, [cancelWithConfirm]);

  const resetWithConfirm = useCallback(() => {
    openConfirm('reset', 'Once clicked, it will revert all entered data. Do you want to continue?', () => {
      if (originalFormData) {
        setFormData(() => originalFormData as T);
      } else {
        resetToDefault();
      }
    });
  }, [openConfirm, originalFormData, resetToDefault, setFormData]);

  const resetDirect = useCallback(() => {
    if (originalFormData) {
      setFormData(() => originalFormData as T);
      return;
    }
    resetToDefault();
  }, [originalFormData, resetToDefault, setFormData]);

  const resetIfModified = useCallback(() => {
    // Deprecated: choose explicit variant instead of relying on internal boolean.
    // Keep previous behaviour for now by forwarding to confirm when modified.
    if (isFormModified) {
      resetWithConfirm();
      return;
    }
    resetDirect();
  }, [isFormModified, resetWithConfirm, resetDirect]);

  const resetAlwaysConfirm = useCallback(() => {
    resetWithConfirm();
  }, [resetWithConfirm]);

  const handleInputChange = useCallback((setIsValidationSuccessful: (v: boolean) => void, setIsFormModified: (v: boolean) => void, validationErrors: Partial<Record<keyof T, string>> | Record<string, string>, field: keyof T, value: any) => {
    setFormData(prev => {
      const prevRec = prev as unknown as Record<string, unknown>;
      const next = { ...prevRec, [String(field)]: value } as T;
      if (originalFormData) {
        setIsFormModified(JSON.stringify(next) !== JSON.stringify(originalFormData));
      } else {
        setIsFormModified(true);
      }
      return next;
    });
    setIsValidationSuccessful(false);
    const fieldKey = String(field);
    if (validationErrors && (validationErrors as Record<string, string>)[fieldKey]) {
      // caller should clear specific error
    }
  }, [originalFormData, setFormData]);

  return {
    confirmOpen,
    confirmMessage,
    openConfirm,
    handleConfirmYes,
    handleConfirmNo,
    getBasePath,
    handleBack,
    // explicit variants
    cancelWithConfirm,
    cancelDirect,
    cancelIfModified,
    cancelAlwaysConfirm,
    resetWithConfirm,
    resetDirect,
    resetIfModified,
    resetAlwaysConfirm,
    // compatibility wrappers intentionally omitted; prefer explicit methods
    handleInputChange,
  };
}

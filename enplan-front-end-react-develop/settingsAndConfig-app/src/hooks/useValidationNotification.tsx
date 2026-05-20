import { useState, useCallback } from 'react';

type Variant = 'success' | 'error';

export const useValidationNotification = () => {
  const [validationNotification, setValidationNotification] = useState<{ open: boolean; variant: Variant; message: string }>({ open: false, variant: 'success', message: '' });

  const showSuccess = useCallback((message: string) => {
    setValidationNotification({ open: true, variant: 'success', message });
  }, []);

  const showError = useCallback((message: string) => {
    setValidationNotification({ open: true, variant: 'error', message });
  }, []);

  const close = useCallback(() => {
    setValidationNotification(prev => ({ ...prev, open: false }));
  }, []);

  return { validationNotification, showSuccess, showError, close, setValidationNotification };
};

export default useValidationNotification;

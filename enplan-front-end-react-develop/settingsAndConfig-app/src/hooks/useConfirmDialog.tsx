import { useState, useRef, useCallback } from 'react';

type ConfirmType = 'reset' | 'cancel' | null;

export const useConfirmDialog = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [confirmType, setConfirmType] = useState<ConfirmType>(null);
  const onYesRef = useRef<(() => void) | null>(null);

  const openConfirm = useCallback((type: ConfirmType, message: string, onYes?: () => void) => {
    setConfirmType(type);
    setConfirmMessage(message);
    onYesRef.current = onYes ?? null;
    setConfirmOpen(true);
  }, []);

  const handleConfirmYes = useCallback(() => {
    try {
      if (onYesRef.current) onYesRef.current();
    } finally {
      onYesRef.current = null;
      setConfirmOpen(false);
      setConfirmType(null);
      setConfirmMessage('');
    }
  }, []);

  const handleConfirmNo = useCallback(() => {
    onYesRef.current = null;
    setConfirmOpen(false);
    setConfirmType(null);
    setConfirmMessage('');
  }, []);

  return {
    confirmOpen,
    confirmMessage,
    confirmType,
    openConfirm,
    handleConfirmYes,
    handleConfirmNo,
  };
};

export default useConfirmDialog;

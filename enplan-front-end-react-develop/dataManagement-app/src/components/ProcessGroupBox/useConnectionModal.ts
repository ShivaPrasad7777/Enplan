import { useState, useCallback } from 'react';

interface PendingConnection {
  sourceId: string;
  targetId: string;
}

interface UseConnectionModalReturn {
  connectionModalOpen: boolean;
  pendingConnection: PendingConnection | null;
  openConnectionModal: (sourceId: string, targetId: string) => void;
  closeConnectionModal: () => void;
}

/**
 * Hook to manage connection modal state
 * This hook handles opening and closing the connection modal
 * when a connection is created via drag and drop
 */
export const useConnectionModal = (): UseConnectionModalReturn => {
  const [connectionModalOpen, setConnectionModalOpen] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<PendingConnection | null>(null);

  const openConnectionModal = useCallback((sourceId: string, targetId: string) => {
    console.log('[useConnectionModal] Opening connection modal:', { sourceId, targetId });
    setPendingConnection({
      sourceId,
      targetId,
    });
    setConnectionModalOpen(true);
  }, []);

  const closeConnectionModal = useCallback(() => {
    console.log('[useConnectionModal] Closing connection modal');
    setConnectionModalOpen(false);
    setPendingConnection(null);
  }, []);

  return {
    connectionModalOpen,
    pendingConnection,
    openConnectionModal,
    closeConnectionModal,
  };
};


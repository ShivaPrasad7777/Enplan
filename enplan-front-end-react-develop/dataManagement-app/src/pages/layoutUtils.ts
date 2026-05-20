// layoutUtils.ts - Helper functions for layout.tsx to reduce cognitive complexity

/**
 * Check if source processor already has a connection
 */
export const checkSourceAlreadyConnected = (
  sourceId: string,
  connections: Array<{ sourceId: string }>
): boolean => {
  return connections.some(c => c.sourceId === sourceId);
};

/**
 * Handle connection cleanup when modal is not opening
 */
export const cleanupConnectionState = (
  setDraggingConnection: (value: null) => void,
  setHighlightedProcessorId: (value: null) => void,
  connectionModalOpen: boolean,
  pendingConnection: { sourceId: string; targetId: string } | null
): void => {
  if (!connectionModalOpen && !pendingConnection) {
    setDraggingConnection(null);
    setHighlightedProcessorId(null);
  }
};

/**
 * Update highlighted processor based on element under mouse
 */
export const updateHighlightedProcessor = (
  elementUnderMouse: Element | null,
  sourceId: string,
  setHighlightedProcessorId: (id: string | null) => void
): void => {
  if (!elementUnderMouse) {
    setHighlightedProcessorId(null);
    return;
  }

  const processorBox = elementUnderMouse.closest('[data-processor-id]');
  if (processorBox) {
    const targetId = processorBox.getAttribute('data-processor-id');
    if (targetId && targetId !== sourceId) {
      setHighlightedProcessorId(targetId);
    } else {
      setHighlightedProcessorId(null);
    }
  } else {
    setHighlightedProcessorId(null);
  }
};


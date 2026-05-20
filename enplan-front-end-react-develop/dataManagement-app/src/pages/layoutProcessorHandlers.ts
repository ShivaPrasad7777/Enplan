// Helper functions to handle processor connection logic - extracted to reduce cognitive complexity

/**
 * Creates connection end handler for processors - extracted to reduce cognitive complexity
 */
export const createConnectionEndHandler = (
  draggingConnection: { sourceId: string } | null,
  connections: Array<{ sourceId: string }>,
  setDraggingConnection: (connection: { sourceId: string; sourcePosition: { x: number; y: number }; currentPosition: { x: number; y: number } } | null) => void,
  setHighlightedProcessorId: (id: string | null) => void,
  setPendingConnection: (connection: { sourceId: string; targetId: string } | null) => void,
  setConnectionModalOpen: (open: boolean) => void
) => {
  return (targetProcessorId: string) => {
    if (!draggingConnection || !targetProcessorId) {
      setDraggingConnection(null);
      setHighlightedProcessorId(null);
      return;
    }

    // Allow multiple connections between the same processors
    // No need to check for existing connections
    
    setPendingConnection({
      sourceId: draggingConnection.sourceId,
      targetId: targetProcessorId
    });
    setConnectionModalOpen(true);
    setDraggingConnection(null);
    setHighlightedProcessorId(null);
  };
};


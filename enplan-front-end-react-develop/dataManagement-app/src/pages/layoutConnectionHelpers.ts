// Helper functions for Layout connection dragging logic
import { updateHighlightedProcessor } from './layoutUtils';

/**
 * Creates mouse move handler for connection dragging
 */
export const createConnectionMouseMoveHandler = (
  draggingConnection: any,
  setDraggingConnection: (connection: any) => void,
  setHighlightedProcessorId: (id: string | null) => void
) => {
  return (e: MouseEvent) => {
    const container = document.querySelector('.processor-container');
    if (container) {
      const rect = container.getBoundingClientRect();
      setDraggingConnection({
        ...draggingConnection,
        currentPosition: {
          x: e.clientX - rect.left - 15,
          y: e.clientY - rect.top - 15
        }
      });
      
      const elementUnderMouse = document.elementFromPoint(e.clientX, e.clientY);
      updateHighlightedProcessor(elementUnderMouse, draggingConnection.sourceId, setHighlightedProcessorId);
    }
  };
};

/**
 * Connection dragging state setters
 */
export interface ConnectionDraggingSetters {
  setDraggingConnection: (connection: any) => void;
  setHighlightedProcessorId: (id: string | null) => void;
  setPendingConnection: (connection: any) => void;
  setConnectionModalOpen: (open: boolean) => void;
}

/**
 * Connection dragging state
 */
export interface ConnectionDraggingState {
  draggingConnection: any;
  connections: any[];
  connectionModalOpen: boolean;
  pendingConnection: any;
}

/**
 * Creates connection dragging effect setup
 */
export const setupConnectionDraggingEffect = (
  state: ConnectionDraggingState,
  setters: ConnectionDraggingSetters
): (() => void) | undefined => {
  if (!state.draggingConnection) {
    return undefined;
  }

  const handleMouseMove = createConnectionMouseMoveHandler(
    state.draggingConnection,
    setters.setDraggingConnection,
    setters.setHighlightedProcessorId
  );

  const { createConnectionMouseUpHandler } = require('./layoutHelpers');
  const handleMouseUp = createConnectionMouseUpHandler(
    state.draggingConnection,
    state.connections,
    state.connectionModalOpen,
    state.pendingConnection,
    setters
  );

  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);

  return () => {
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };
};


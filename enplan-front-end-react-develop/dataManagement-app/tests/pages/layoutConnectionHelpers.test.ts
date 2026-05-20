import {
  createConnectionMouseMoveHandler,
  setupConnectionDraggingEffect,
  ConnectionDraggingState,
  ConnectionDraggingSetters,
} from '../../src/pages/layoutConnectionHelpers';

jest.mock('../../src/pages/layoutUtils', () => ({
  updateHighlightedProcessor: jest.fn(),
}));

jest.mock('../../src/pages/layoutHelpers', () => ({
  createConnectionMouseUpHandler: jest.fn().mockReturnValue(jest.fn()),
}));

describe('layoutConnectionHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    document.querySelector = jest.fn();
  });

  describe('createConnectionMouseMoveHandler', () => {
    it('should update dragging connection position when container exists', () => {
      const mockContainer = {
        getBoundingClientRect: jest.fn().mockReturnValue({
          left: 100,
          top: 200,
        }),
      };
      (document.querySelector as jest.Mock).mockReturnValue(mockContainer);
      
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const draggingConnection = { sourceId: 'source-id' };
      
      const handler = createConnectionMouseMoveHandler(
        draggingConnection,
        setDraggingConnection,
        setHighlightedProcessorId
      );
      
      const mockEvent = {
        clientX: 250,
        clientY: 350,
      } as MouseEvent;
      
      handler(mockEvent);
      
      expect(setDraggingConnection).toHaveBeenCalledWith({
        sourceId: 'source-id',
        currentPosition: {
          x: 135,
          y: 135,
        },
      });
    });

    it('should not update when container does not exist', () => {
      (document.querySelector as jest.Mock).mockReturnValue(null);
      
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const draggingConnection = { sourceId: 'source-id' };
      
      const handler = createConnectionMouseMoveHandler(
        draggingConnection,
        setDraggingConnection,
        setHighlightedProcessorId
      );
      
      handler({ clientX: 250, clientY: 350 } as MouseEvent);
      
      expect(setDraggingConnection).not.toHaveBeenCalled();
    });
  });

  describe('setupConnectionDraggingEffect', () => {
    it('should return undefined when no dragging connection', () => {
      const state: ConnectionDraggingState = {
        draggingConnection: null,
        connections: [],
        connectionModalOpen: false,
        pendingConnection: null,
      };
      
      const setters: ConnectionDraggingSetters = {
        setDraggingConnection: jest.fn(),
        setHighlightedProcessorId: jest.fn(),
        setPendingConnection: jest.fn(),
        setConnectionModalOpen: jest.fn(),
      };
      
      const result = setupConnectionDraggingEffect(state, setters);
      
      expect(result).toBeUndefined();
    });

    it('should setup event listeners and return cleanup function', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      
      const mockContainer = {
        getBoundingClientRect: jest.fn().mockReturnValue({
          left: 0,
          top: 0,
        }),
      };
      (document.querySelector as jest.Mock).mockReturnValue(mockContainer);
      
      const state: ConnectionDraggingState = {
        draggingConnection: { sourceId: 'source-id' },
        connections: [],
        connectionModalOpen: false,
        pendingConnection: null,
      };
      
      const setters: ConnectionDraggingSetters = {
        setDraggingConnection: jest.fn(),
        setHighlightedProcessorId: jest.fn(),
        setPendingConnection: jest.fn(),
        setConnectionModalOpen: jest.fn(),
      };
      
      const cleanup = setupConnectionDraggingEffect(state, setters);
      
      expect(addEventListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(addEventListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
      expect(cleanup).toBeDefined();
      
      if (cleanup) {
        cleanup();
        expect(removeEventListenerSpy).toHaveBeenCalled();
      }
      
      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });
  });
});


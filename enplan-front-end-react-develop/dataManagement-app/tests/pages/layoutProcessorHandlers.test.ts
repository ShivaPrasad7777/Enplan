import {
  createConnectionEndHandler,
} from '../../src/pages/layoutProcessorHandlers';

describe('layoutProcessorHandlers', () => {
  describe('createConnectionEndHandler', () => {
    it('should open connection modal when valid connection', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const setPendingConnection = jest.fn();
      const setConnectionModalOpen = jest.fn();
      const draggingConnection = { sourceId: 'source-id' };
      const connections: Array<{ sourceId: string }> = [];

      const handler = createConnectionEndHandler(
        draggingConnection,
        connections,
        setDraggingConnection,
        setHighlightedProcessorId,
        setPendingConnection,
        setConnectionModalOpen
      );

      handler('target-id');

      expect(setPendingConnection).toHaveBeenCalledWith({
        sourceId: 'source-id',
        targetId: 'target-id',
      });
      expect(setConnectionModalOpen).toHaveBeenCalledWith(true);
      expect(setDraggingConnection).toHaveBeenCalledWith(null);
      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);

      consoleWarnSpy.mockRestore();
    });

    it('should not open modal when no dragging connection', () => {
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const setPendingConnection = jest.fn();
      const setConnectionModalOpen = jest.fn();
      const connections: Array<{ sourceId: string }> = [];

      const handler = createConnectionEndHandler(
        null,
        connections,
        setDraggingConnection,
        setHighlightedProcessorId,
        setPendingConnection,
        setConnectionModalOpen
      );

      handler('target-id');

      expect(setPendingConnection).not.toHaveBeenCalled();
      expect(setConnectionModalOpen).not.toHaveBeenCalled();
      expect(setDraggingConnection).toHaveBeenCalledWith(null);
      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);
    });

    it('should not open modal when no target processor id', () => {
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const setPendingConnection = jest.fn();
      const setConnectionModalOpen = jest.fn();
      const draggingConnection = { sourceId: 'source-id' };
      const connections: Array<{ sourceId: string }> = [];

      const handler = createConnectionEndHandler(
        draggingConnection,
        connections,
        setDraggingConnection,
        setHighlightedProcessorId,
        setPendingConnection,
        setConnectionModalOpen
      );

      handler('');

      expect(setPendingConnection).not.toHaveBeenCalled();
      expect(setConnectionModalOpen).not.toHaveBeenCalled();
      expect(setDraggingConnection).toHaveBeenCalledWith(null);
    });

    it('should warn when source already connected', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const setPendingConnection = jest.fn();
      const setConnectionModalOpen = jest.fn();
      const draggingConnection = { sourceId: 'source-id' };
      const connections: Array<{ sourceId: string }> = [{ sourceId: 'source-id' }];

      const handler = createConnectionEndHandler(
        draggingConnection,
        connections,
        setDraggingConnection,
        setHighlightedProcessorId,
        setPendingConnection,
        setConnectionModalOpen
      );

      handler('target-id');

      expect(consoleWarnSpy).toHaveBeenCalledWith('Processor already has a connection. Cannot connect to multiple processors.');
      expect(setPendingConnection).not.toHaveBeenCalled();
      expect(setConnectionModalOpen).not.toHaveBeenCalled();
      expect(setDraggingConnection).toHaveBeenCalledWith(null);

      consoleWarnSpy.mockRestore();
    });
  });
});


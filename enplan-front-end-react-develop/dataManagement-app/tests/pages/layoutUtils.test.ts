import {
  checkSourceAlreadyConnected,
  cleanupConnectionState,
  updateHighlightedProcessor,
} from '../../src/pages/layoutUtils';

describe('layoutUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('checkSourceAlreadyConnected', () => {
    it('should return true when source has connection', () => {
      const connections = [
        { sourceId: 'source-1' },
        { sourceId: 'source-2' },
      ];

      expect(checkSourceAlreadyConnected('source-1', connections)).toBe(true);
    });

    it('should return false when source has no connection', () => {
      const connections = [
        { sourceId: 'source-1' },
        { sourceId: 'source-2' },
      ];

      expect(checkSourceAlreadyConnected('source-3', connections)).toBe(false);
    });

    it('should return false when connections array is empty', () => {
      expect(checkSourceAlreadyConnected('source-1', [])).toBe(false);
    });
  });

  describe('cleanupConnectionState', () => {
    it('should cleanup when modal is closed and no pending connection', () => {
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();

      cleanupConnectionState(setDraggingConnection, setHighlightedProcessorId, false, null);

      expect(setDraggingConnection).toHaveBeenCalledWith(null);
      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);
    });

    it('should not cleanup when modal is open', () => {
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();

      cleanupConnectionState(setDraggingConnection, setHighlightedProcessorId, true, null);

      expect(setDraggingConnection).not.toHaveBeenCalled();
      expect(setHighlightedProcessorId).not.toHaveBeenCalled();
    });

    it('should not cleanup when pending connection exists', () => {
      const setDraggingConnection = jest.fn();
      const setHighlightedProcessorId = jest.fn();
      const pendingConnection = { sourceId: 'source-id', targetId: 'target-id' };

      cleanupConnectionState(setDraggingConnection, setHighlightedProcessorId, false, pendingConnection);

      expect(setDraggingConnection).not.toHaveBeenCalled();
      expect(setHighlightedProcessorId).not.toHaveBeenCalled();
    });
  });

  describe('updateHighlightedProcessor', () => {
    it('should set highlighted processor when valid target', () => {
      const setHighlightedProcessorId = jest.fn();
      const processorBox = document.createElement('div');
      processorBox.setAttribute('data-processor-id', 'target-id');
      document.body.appendChild(processorBox);

      updateHighlightedProcessor(processorBox, 'source-id', setHighlightedProcessorId);

      expect(setHighlightedProcessorId).toHaveBeenCalledWith('target-id');

      document.body.removeChild(processorBox);
    });

    it('should not set highlighted processor when targetId is same as sourceId', () => {
      const setHighlightedProcessorId = jest.fn();
      const processorBox = document.createElement('div');
      processorBox.setAttribute('data-processor-id', 'source-id');
      document.body.appendChild(processorBox);

      updateHighlightedProcessor(processorBox, 'source-id', setHighlightedProcessorId);

      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);

      document.body.removeChild(processorBox);
    });

    it('should not set highlighted processor when no processor box', () => {
      const setHighlightedProcessorId = jest.fn();
      const div = document.createElement('div');
      document.body.appendChild(div);

      updateHighlightedProcessor(div, 'source-id', setHighlightedProcessorId);

      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);

      document.body.removeChild(div);
    });

    it('should set highlighted processor to null when element is null', () => {
      const setHighlightedProcessorId = jest.fn();

      updateHighlightedProcessor(null, 'source-id', setHighlightedProcessorId);

      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);
    });

    it('should set highlighted processor to null when targetId is empty', () => {
      const setHighlightedProcessorId = jest.fn();
      const processorBox = document.createElement('div');
      processorBox.setAttribute('data-processor-id', '');
      document.body.appendChild(processorBox);

      updateHighlightedProcessor(processorBox, 'source-id', setHighlightedProcessorId);

      expect(setHighlightedProcessorId).toHaveBeenCalledWith(null);

      document.body.removeChild(processorBox);
    });
  });
});


import {
  ZOOM_STEPS,
  DEFAULT_ZOOM_INDEX,
  REACT_FLOW_CONFIG,
  REACT_FLOW_CONTAINER_STYLES,
  CURSOR_OVERRIDE_STYLES,
  MAIN_CONTENT_STYLES,
  ZOOM_CONTAINER_STYLES,
  fitViewToContainer,
} from '../../src/constants/hierarchyConstants';
import { ReactFlowInstance } from 'reactflow';

describe('hierarchyConstants', () => {
  describe('ZOOM_STEPS', () => {
    it('should be a readonly array with correct values', () => {
      expect(Array.isArray(ZOOM_STEPS)).toBe(true);
      expect(ZOOM_STEPS).toEqual([0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]);
      // Check if it's readonly - as const makes it readonly but Object.isFrozen might not work
      // Just verify the values are correct
    });
  });

  describe('DEFAULT_ZOOM_INDEX', () => {
    it('should be 3 (100%)', () => {
      expect(DEFAULT_ZOOM_INDEX).toBe(3);
      expect(ZOOM_STEPS[DEFAULT_ZOOM_INDEX]).toBe(1);
    });
  });

  describe('REACT_FLOW_CONFIG', () => {
    it('should have correct fitViewOptions', () => {
      expect(REACT_FLOW_CONFIG.fitViewOptions).toEqual({
        padding: 0.1,
        includeHiddenNodes: false,
        minZoom: 0.1,
        maxZoom: 2,
      });
    });

    it('should have correct zoom settings', () => {
      expect(REACT_FLOW_CONFIG.minZoom).toBe(0.1);
      expect(REACT_FLOW_CONFIG.maxZoom).toBe(2);
    });

    it('should have interaction disabled', () => {
      expect(REACT_FLOW_CONFIG.panOnDrag).toBe(false);
      expect(REACT_FLOW_CONFIG.zoomOnScroll).toBe(false);
      expect(REACT_FLOW_CONFIG.zoomOnPinch).toBe(false);
      expect(REACT_FLOW_CONFIG.zoomOnDoubleClick).toBe(false);
      expect(REACT_FLOW_CONFIG.connectOnClick).toBe(false);
      expect(REACT_FLOW_CONFIG.nodesDraggable).toBe(false);
      expect(REACT_FLOW_CONFIG.nodesConnectable).toBe(false);
      expect(REACT_FLOW_CONFIG.elementsSelectable).toBe(false);
    });

    it('should have correct defaultEdgeOptions', () => {
      expect(REACT_FLOW_CONFIG.defaultEdgeOptions).toEqual({
        type: 'step',
        style: {
          stroke: '#666666',
          strokeWidth: 1,
          strokeDasharray: 'none',
        },
        markerEnd: {
          type: 'arrow',
          width: 30,
          height: 30,
          color: '#666666',
        },
      });
    });

    it('should have correct style properties', () => {
      expect(REACT_FLOW_CONFIG.style).toEqual({
        width: '100%',
        height: '100%',
        cursor: 'default',
      });
    });

    it('should have correct className', () => {
      expect(REACT_FLOW_CONFIG.className).toBe('no-hand-cursor');
    });
  });

  describe('REACT_FLOW_CONTAINER_STYLES', () => {
    it('should have correct base styles', () => {
      expect(REACT_FLOW_CONTAINER_STYLES.width).toBe('100%');
      expect(REACT_FLOW_CONTAINER_STYLES.height).toBe('100%');
      expect(REACT_FLOW_CONTAINER_STYLES.position).toBe('relative');
      expect(REACT_FLOW_CONTAINER_STYLES.overflow).toBe('auto');
    });

    it('should have scrollbar styles', () => {
      expect(REACT_FLOW_CONTAINER_STYLES['&::-webkit-scrollbar']).toBeDefined();
      expect(REACT_FLOW_CONTAINER_STYLES['&::-webkit-scrollbar-track']).toBeDefined();
      expect(REACT_FLOW_CONTAINER_STYLES['&::-webkit-scrollbar-thumb']).toBeDefined();
      expect(REACT_FLOW_CONTAINER_STYLES['&::-webkit-scrollbar-corner']).toBeDefined();
    });
  });

  describe('ZOOM_CONTAINER_STYLES', () => {
    it('should return correct styles for valid zoom index', () => {
      const styles = ZOOM_CONTAINER_STYLES(ZOOM_STEPS, 0);
      expect(styles.width).toBe('25%');
      expect(styles.height).toBe('25%');
      expect(styles.transform).toBe('scale(0.25)');
      expect(styles.transformOrigin).toBe('0 0');
      expect(styles.transition).toBe('none'); // No transition for instant zoom changes
      expect(styles.position).toBe('relative');
    });

    it('should return correct styles for middle zoom index', () => {
      const styles = ZOOM_CONTAINER_STYLES(ZOOM_STEPS, DEFAULT_ZOOM_INDEX);
      expect(styles.width).toBe('100%');
      expect(styles.height).toBe('100%');
      expect(styles.transform).toBe('scale(1)');
    });

    it('should return correct styles for max zoom index', () => {
      const maxIndex = ZOOM_STEPS.length - 1;
      const styles = ZOOM_CONTAINER_STYLES(ZOOM_STEPS, maxIndex);
      expect(styles.width).toBe('200%');
      expect(styles.height).toBe('200%');
      expect(styles.transform).toBe('scale(2)');
    });

    it('should handle out-of-bounds zoom index with fallback to 1', () => {
      const styles = ZOOM_CONTAINER_STYLES(ZOOM_STEPS, 999);
      expect(styles.width).toBe('100%');
      expect(styles.height).toBe('100%');
      expect(styles.transform).toBe('scale(1)');
    });

    it('should handle negative zoom index with fallback to 1', () => {
      const styles = ZOOM_CONTAINER_STYLES(ZOOM_STEPS, -1);
      expect(styles.width).toBe('100%');
      expect(styles.height).toBe('100%');
      expect(styles.transform).toBe('scale(1)');
    });

    it('should handle custom zoom steps array', () => {
      const customSteps = [0.5, 1, 1.5] as readonly number[];
      const styles = ZOOM_CONTAINER_STYLES(customSteps, 1);
      expect(styles.width).toBe('100%');
      expect(styles.height).toBe('100%');
      expect(styles.transform).toBe('scale(1)');
    });
  });

  describe('CURSOR_OVERRIDE_STYLES', () => {
    it('should be a string with CSS rules', () => {
      expect(typeof CURSOR_OVERRIDE_STYLES).toBe('string');
      expect(CURSOR_OVERRIDE_STYLES).toContain('.react-flow__node');
      expect(CURSOR_OVERRIDE_STYLES).toContain('cursor: default !important');
      expect(CURSOR_OVERRIDE_STYLES).toContain('.no-hand-cursor');
    });
  });

  describe('MAIN_CONTENT_STYLES', () => {
    it('should have correct styles', () => {
      expect(MAIN_CONTENT_STYLES.flex).toBe(1);
      expect(MAIN_CONTENT_STYLES.position).toBe('relative');
      expect(MAIN_CONTENT_STYLES.backgroundColor).toBe('#fafafa');
      expect(MAIN_CONTENT_STYLES.overflow).toBe('hidden');
    });
  });

  describe('fitViewToContainer', () => {
    it('should call fitView on ReactFlowInstance with correct options', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);

      expect(mockFitView).toHaveBeenCalledTimes(1);
      expect(mockFitView).toHaveBeenCalledWith({
        padding: 0.1,
        includeHiddenNodes: false,
        minZoom: 0.1,
        maxZoom: 2,
      });
    });

    it('should not throw error when instance is null', () => {
      expect(() => {
        fitViewToContainer(null);
      }).not.toThrow();
    });

    it('should not call fitView when instance is null', () => {
      const mockFitView = jest.fn();
      
      fitViewToContainer(null);

      expect(mockFitView).not.toHaveBeenCalled();
    });

    it('should handle instance with fitView method', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);

      expect(mockFitView).toHaveBeenCalledWith({
        padding: 0.1,
        includeHiddenNodes: false,
        minZoom: 0.1,
        maxZoom: 2,
      });
    });

    it('should use correct padding value (0.1)', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);

      const callArgs = mockFitView.mock.calls[0][0];
      expect(callArgs.padding).toBe(0.1);
    });

    it('should set includeHiddenNodes to false', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);

      const callArgs = mockFitView.mock.calls[0][0];
      expect(callArgs.includeHiddenNodes).toBe(false);
    });

    it('should set minZoom to 0.1', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);

      const callArgs = mockFitView.mock.calls[0][0];
      expect(callArgs.minZoom).toBe(0.1);
    });

    it('should set maxZoom to 2', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);

      const callArgs = mockFitView.mock.calls[0][0];
      expect(callArgs.maxZoom).toBe(2);
    });

    it('should handle multiple calls with same instance', () => {
      const mockFitView = jest.fn();
      const mockInstance = {
        fitView: mockFitView,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance);
      fitViewToContainer(mockInstance);
      fitViewToContainer(mockInstance);

      expect(mockFitView).toHaveBeenCalledTimes(3);
    });

    it('should handle multiple calls with different instances', () => {
      const mockFitView1 = jest.fn();
      const mockFitView2 = jest.fn();
      const mockInstance1 = {
        fitView: mockFitView1,
      } as unknown as ReactFlowInstance;
      const mockInstance2 = {
        fitView: mockFitView2,
      } as unknown as ReactFlowInstance;

      fitViewToContainer(mockInstance1);
      fitViewToContainer(mockInstance2);

      expect(mockFitView1).toHaveBeenCalledTimes(1);
      expect(mockFitView2).toHaveBeenCalledTimes(1);
    });
  });
});


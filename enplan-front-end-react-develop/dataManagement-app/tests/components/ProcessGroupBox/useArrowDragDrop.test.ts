import { renderHook, act } from '@testing-library/react';
import { useArrowDragDrop } from '../../../src/components/ProcessGroupBox/useArrowDragDrop';

describe('useArrowDragDrop', () => {
  const mockOnConnectionStart = jest.fn();
  const mockOnConnectionEnd = jest.fn();
  const mockOnMouseLeaveForConnection = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock document.elementFromPoint
    document.elementFromPoint = jest.fn();
    // Mock getBoundingClientRect
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      right: 100,
      top: 50,
      height: 40,
      width: 100,
      left: 0,
      bottom: 90,
      x: 0,
      y: 50,
      toJSON: jest.fn(),
    }));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Initial state', () => {
    it('should initialize with isDraggingArrow as false', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
          onConnectionEnd: mockOnConnectionEnd,
        })
      );

      expect(result.current.isDraggingArrow).toBe(false);
      expect(result.current.arrowDragPosition).toBeNull();
    });

    it('should initialize arrowBoxRef', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
        })
      );

      expect(result.current.arrowBoxRef).toBeDefined();
      expect(result.current.arrowBoxRef.current).toBeNull();
    });
  });

  describe('handleArrowMouseDown', () => {
    it('should not start dragging if isProcessor is false', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: false,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      expect(result.current.isDraggingArrow).toBe(false);
      expect(mockOnConnectionStart).not.toHaveBeenCalled();
    });

    it('should not start dragging if onConnectionStart is not provided', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      expect(result.current.isDraggingArrow).toBe(false);
    });

    it('should start dragging and call onConnectionStart with position when position is provided', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          position: { x: 100, y: 200 },
          onConnectionStart: mockOnConnectionStart,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(mockEvent.preventDefault).toHaveBeenCalled();
      expect(result.current.isDraggingArrow).toBe(true);
      expect(result.current.arrowDragPosition).toEqual({ x: 50, y: 70 });
      expect(mockOnConnectionStart).toHaveBeenCalledWith('processor-1', {
        x: 460, // 100 + 360
        y: 240, // 200 + 40
      });
    });

    it('should start dragging and call onConnectionStart with fallback position when position is not provided', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      expect(result.current.isDraggingArrow).toBe(true);
      expect(mockOnConnectionStart).toHaveBeenCalledWith('processor-1', {
        x: 100, // rect.right
        y: 70, // rect.top + rect.height / 2
      });
    });
  });

  describe('Mouse move and mouse up events', () => {
    it('should update arrowDragPosition on mouse move when dragging', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      expect(result.current.isDraggingArrow).toBe(true);

      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 150,
        clientY: 250,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseMoveEvent);
      });

      expect(result.current.arrowDragPosition).toEqual({ x: 150, y: 250 });
    });

    it('should not update position when not dragging', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
        })
      );

      expect(result.current.isDraggingArrow).toBe(false);

      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 150,
        clientY: 250,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseMoveEvent);
      });

      expect(result.current.arrowDragPosition).toBeNull();
    });

    it('should call onConnectionEnd when mouse up over a different processor', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
          onConnectionEnd: mockOnConnectionEnd,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      // Mock elementFromPoint to return a processor element
      const mockProcessorElement = document.createElement('div');
      mockProcessorElement.setAttribute('data-processor-id', 'processor-2');
      const mockClosest = jest.fn(() => mockProcessorElement);
      mockProcessorElement.closest = mockClosest;

      (document.elementFromPoint as jest.Mock).mockReturnValue(mockProcessorElement);

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(mockOnConnectionEnd).toHaveBeenCalledWith('processor-2');
      expect(result.current.isDraggingArrow).toBe(false);
      expect(result.current.arrowDragPosition).toBeNull();
    });

    it('should not call onConnectionEnd when mouse up over the same processor', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
          onConnectionEnd: mockOnConnectionEnd,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      // Mock elementFromPoint to return the same processor element
      const mockProcessorElement = document.createElement('div');
      mockProcessorElement.setAttribute('data-processor-id', 'processor-1');
      const mockClosest = jest.fn(() => mockProcessorElement);
      mockProcessorElement.closest = mockClosest;

      (document.elementFromPoint as jest.Mock).mockReturnValue(mockProcessorElement);

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(mockOnConnectionEnd).not.toHaveBeenCalled();
      expect(result.current.isDraggingArrow).toBe(false);
    });

    it('should not call onConnectionEnd when mouse up over a non-processor element', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
          onConnectionEnd: mockOnConnectionEnd,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      // Mock elementFromPoint to return a non-processor element
      const mockElement = document.createElement('div');
      const mockClosest = jest.fn(() => null);
      mockElement.closest = mockClosest;

      (document.elementFromPoint as jest.Mock).mockReturnValue(mockElement);

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(mockOnConnectionEnd).not.toHaveBeenCalled();
      expect(result.current.isDraggingArrow).toBe(false);
    });

    it('should call onMouseLeaveForConnection on mouse up', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
          onMouseLeaveForConnection: mockOnMouseLeaveForConnection,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(mockOnMouseLeaveForConnection).toHaveBeenCalled();
    });

    it('should handle mouse up when onConnectionEnd is not provided', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(result.current.isDraggingArrow).toBe(false);
      expect(result.current.arrowDragPosition).toBeNull();
    });

    it('should handle mouse up when elementFromPoint returns null', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
          onConnectionEnd: mockOnConnectionEnd,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      (document.elementFromPoint as jest.Mock).mockReturnValue(null);

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(mockOnConnectionEnd).not.toHaveBeenCalled();
      expect(result.current.isDraggingArrow).toBe(false);
    });
  });

  describe('Cleanup', () => {
    it('should reset arrowDragPosition when isDraggingArrow becomes false', () => {
      const { result } = renderHook(() =>
        useArrowDragDrop({
          isProcessor: true,
          processorId: 'processor-1',
          onConnectionStart: mockOnConnectionStart,
        })
      );

      const mockEvent = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: {
          getBoundingClientRect: () => ({
            right: 100,
            top: 50,
            height: 40,
            width: 100,
            left: 0,
            bottom: 90,
            x: 0,
            y: 50,
            toJSON: jest.fn(),
          }),
        },
        clientX: 50,
        clientY: 70,
      } as any;

      act(() => {
        result.current.handleArrowMouseDown(mockEvent);
      });

      expect(result.current.isDraggingArrow).toBe(true);
      expect(result.current.arrowDragPosition).toEqual({ x: 50, y: 70 });

      const mouseUpEvent = new MouseEvent('mouseup', {
        clientX: 200,
        clientY: 300,
        bubbles: true,
      });

      act(() => {
        document.dispatchEvent(mouseUpEvent);
      });

      expect(result.current.isDraggingArrow).toBe(false);
      expect(result.current.arrowDragPosition).toBeNull();
    });
  });
});


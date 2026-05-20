import {
    createGetBoxClassName,
    createHandleArrowMouseDown,
    createHandleClick,
    createHandleContextMenu,
    createHandleCopyId,
    createHandleDoubleClick,
    createHandleMenuClose,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxCommonHandlers';

describe('ProcessGroupBoxCommonHandlers', () => {
  describe('createHandleContextMenu', () => {
    it('prevents default, stops propagation and sets anchor element', () => {
      const setAnchorEl = jest.fn();
      const handler = createHandleContextMenu(setAnchorEl);

      const el = document.createElement('div');
      const event = {
        preventDefault: jest.fn(),
        stopPropagation: jest.fn(),
        currentTarget: el,
      } as unknown as React.MouseEvent;

      handler(event);

      expect(event.preventDefault).toHaveBeenCalled();
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(setAnchorEl).toHaveBeenCalledWith(el);
    });
  });

  describe('createHandleMenuClose', () => {
    it('calls setAnchorEl with null', () => {
      const setAnchorEl = jest.fn();
      const handler = createHandleMenuClose(setAnchorEl);
      handler();
      expect(setAnchorEl).toHaveBeenCalledWith(null);
    });
  });

  describe('createHandleClick', () => {
    it('stops propagation and calls onClick when provided', () => {
      const onClick = jest.fn();
      const handler = createHandleClick('id-1', 'name-1', onClick);

      const event = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;

      handler(event);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(onClick).toHaveBeenCalledWith('id-1', 'name-1');
    });

    it('does not throw when onClick is not provided', () => {
      const handler = createHandleClick('id-2', 'name-2');
      const event = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;
      expect(() => handler(event)).not.toThrow();
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('createHandleDoubleClick', () => {
    it('stops propagation and calls onDoubleClick when provided', () => {
      const onDoubleClick = jest.fn();
      const handler = createHandleDoubleClick(onDoubleClick);

      const event = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;

      handler(event);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(onDoubleClick).toHaveBeenCalledWith(event);
    });

    it('does not throw when onDoubleClick is not provided', () => {
      const handler = createHandleDoubleClick();
      const event = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;
      expect(() => handler(event)).not.toThrow();
      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('createGetBoxClassName', () => {
    it('returns base class when all flags false', () => {
      const getClass = createGetBoxClassName(false, false, false, false);
      expect(getClass()).toBe('process-group-box');
    });

    it('includes each class when flags are true', () => {
      const getClass = createGetBoxClassName(true, true, true, true);
      const result = getClass();
      expect(result).toContain('process-group-box');
      expect(result).toContain('selected');
      expect(result).toContain('dragging');
      expect(result).toContain('highlighted');
      expect(result).toContain('disabled');
    });

    it('works for mixed combinations', () => {
      const getClass = createGetBoxClassName(true, false, true, false);
      expect(getClass()).toBe('process-group-box selected highlighted');
    });
  });

  describe('createHandleArrowMouseDown', () => {
    it('stops and prevents event, sets dragging and calls onConnectionStart with center coords', () => {
      const setIsDraggingArrow = jest.fn();
      const onConnectionStart = jest.fn();
      const handler = createHandleArrowMouseDown('pg-1', setIsDraggingArrow, onConnectionStart);

      const el = document.createElement('div');
      // Provide a fake bounding client rect
      el.getBoundingClientRect = jest.fn(() => ({ left: 10, top: 20, width: 30, height: 40 })) as any;

      const event = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: el,
      } as unknown as React.MouseEvent;

      handler(event);

      expect(event.stopPropagation).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
      expect(setIsDraggingArrow).toHaveBeenCalledWith(true);
      const expected = { x: 10 + 30 / 2, y: 20 + 40 / 2 };
      expect(onConnectionStart).toHaveBeenCalledWith('pg-1', expected);
    });

    it('sets dragging when onConnectionStart is not provided', () => {
      const setIsDraggingArrow = jest.fn();
      const handler = createHandleArrowMouseDown('pg-2', setIsDraggingArrow);

      const el = document.createElement('div');
      const event = {
        stopPropagation: jest.fn(),
        preventDefault: jest.fn(),
        currentTarget: el,
      } as unknown as React.MouseEvent;

      handler(event);
      expect(event.stopPropagation).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
      expect(setIsDraggingArrow).toHaveBeenCalledWith(true);
    });
  });

  describe('createHandleCopyId', () => {
    let originalNavigator: any;
    beforeEach(() => {
      jest.useFakeTimers();
      originalNavigator = (global as any).navigator;
    });

    afterEach(() => {
      jest.useRealTimers();
      // restore original navigator to avoid interfering with other tests
      (global as any).navigator = originalNavigator;
    });

    it('writes id to clipboard and toggles copied state back after timeout', () => {
      const writeText = jest.fn().mockResolvedValue(undefined);
      // ensure navigator exists and set clipboard.writeText
      if (!(global as any).navigator) (global as any).navigator = {};
      (global as any).navigator.clipboard = { writeText };

      const setIdCopied = jest.fn();
      const handler = createHandleCopyId('copy-id-1', setIdCopied);

      handler();

      expect(writeText).toHaveBeenCalledWith('copy-id-1');
      expect(setIdCopied).toHaveBeenCalledWith(true);

      // Fast-forward the timer and ensure it resets
      jest.advanceTimersByTime(2000);
      expect(setIdCopied).toHaveBeenCalledWith(false);
    });
  });
});

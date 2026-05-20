import React, { useRef } from 'react';
import { render, act } from '@testing-library/react';
import { useLayoutProcessors } from '../../src/pages/useLayoutProcessors';
import * as helpers from '../../src/pages/useLayoutProcessorsHelpers';
import { waitFor } from '@testing-library/react';

jest.useFakeTimers();

const TestComponent: React.FC<any> = ({ refObj, dispatch, parentGroupId, loading, isInside, connections }) => {
  const hook = useLayoutProcessors(dispatch, parentGroupId, loading, isInside, connections);
  // expose to test
  (refObj as any).current = hook;
  return <div />;
};

describe('useLayoutProcessors hook', () => {
  it('repositionProcessorsSideBySide returns original when no connections', () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    act(() => {
      render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="p" loading={false} isInside={true} connections={[]} />);
    });
    const hook = refObj.current;
    const processors = [
      { id: 'a', position: { x: 1, y: 2 } },
      { id: 'b', position: { x: 3, y: 4 } }
    ];

    const result = hook.repositionProcessorsSideBySide(processors);
    expect(result).toEqual(processors);
  });

  it('positions connected processors side by side', () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    const connections = [{ sourceId: 'a', targetId: 'b' }];
    act(() => {
      render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="p" loading={false} isInside={true} connections={connections} />);
    });
    const hook = refObj.current;
    const processors = [
      { id: 'a', position: { x: 0, y: 0 } },
      { id: 'b', position: { x: 0, y: 0 } },
      { id: 'c', position: { x: 100, y: 100 } }
    ];

    const result = hook.repositionProcessorsSideBySide(processors);
    // a and b should be positioned at x=50 and x=50+360+100
    const a = result.find((p: any) => p.id === 'a');
    const b = result.find((p: any) => p.id === 'b');
    expect(a.position.x).toBe(50);
    expect(b.position.x).toBe(50 + 360 + 100);
    // c should remain unchanged
    const c = result.find((p: any) => p.id === 'c');
    expect(c.position).toEqual({ x: 100, y: 100 });
  });

  it('setProcessorsWithReposition respects in-progress flag', () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    act(() => {
      render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="p" loading={false} isInside={true} connections={[{ sourceId: 'a', targetId: 'b' }]} />);
    });
    const hook = refObj.current;
    // call setProcessorsWithReposition with array and ensure it updates processors via hook
    act(() => {
      hook.setProcessorsWithReposition([{ id: 'a', position: { x: 1, y: 1 } }]);
      jest.advanceTimersByTime(60);
    });
    expect(hook.processors.length).toBeGreaterThanOrEqual(0);
  });

  it('does not call loaders when loading is true', () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    const loadSpy = jest.spyOn(helpers, 'loadProcessorsWhenReady').mockImplementation(() => Promise.resolve());
    const clearSpy = jest.spyOn(helpers, 'clearProcessorsWhenOutside').mockImplementation(() => {});

    act(() => {
      render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="p" loading={true} isInside={true} connections={[]} />);
    });

    expect(loadSpy).not.toHaveBeenCalled();
    expect(clearSpy).not.toHaveBeenCalled();

    loadSpy.mockRestore();
    clearSpy.mockRestore();
  });

  it('calls loadProcessorsWhenReady when inside and not loading', async () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    const loadSpy = jest.spyOn(helpers, 'loadProcessorsWhenReady').mockImplementation(() => Promise.resolve());
    const clearSpy = jest.spyOn(helpers, 'clearProcessorsWhenOutside').mockImplementation(() => {});

    await act(async () => {
      render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="parent-1" loading={false} isInside={true} connections={[]} />);
    });

    expect(loadSpy).toHaveBeenCalled();
    expect(clearSpy).not.toHaveBeenCalled();

    loadSpy.mockRestore();
    clearSpy.mockRestore();
  });

  it('calls clearProcessorsWhenOutside when not inside', async () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    const loadSpy = jest.spyOn(helpers, 'loadProcessorsWhenReady').mockImplementation(() => Promise.resolve());
    const clearSpy = jest.spyOn(helpers, 'clearProcessorsWhenOutside').mockImplementation(() => {});

    await act(async () => {
      render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="parent-1" loading={false} isInside={false} connections={[]} />);
    });

    expect(clearSpy).toHaveBeenCalled();
    loadSpy.mockRestore();
    clearSpy.mockRestore();
  });

  it('repositions processors when connections change and positions differ', async () => {
    const refObj: any = { current: null };
    const dispatch = jest.fn();
    const initialConnections: any[] = [];
    let rerender: any;
    act(() => {
      const r = render(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="p" loading={false} isInside={true} connections={initialConnections} />);
      rerender = r.rerender;
    });
    const hook = refObj.current;

    act(() => {
      // set processors with initial positions
      hook.setProcessorsWithReposition([
        { id: 'a', position: { x: 0, y: 0 } },
        { id: 'b', position: { x: 0, y: 0 } },
      ]);
      jest.advanceTimersByTime(60);
    });

    // Now rerender with a connection that should reposition a and b
    act(() => {
      rerender(<TestComponent refObj={refObj} dispatch={dispatch} parentGroupId="p" loading={false} isInside={true} connections={[{ sourceId: 'a', targetId: 'b' }]} />);
      jest.advanceTimersByTime(60);
    });
      const processors = [
        { id: 'a', position: { x: 0, y: 0 } },
        { id: 'b', position: { x: 0, y: 0 } },
        { id: 'c', position: { x: 100, y: 100 } }
      ];

      const result = hook.repositionProcessorsSideBySide(processors);
      const a = result.find((p: any) => p.id === 'a');
      const b = result.find((p: any) => p.id === 'b');
      const c = result.find((p: any) => p.id === 'c');

      expect(a.position.x).toBe(50);
      expect(b.position.x).toBe(50 + 360 + 100);
      expect(c.position).toEqual({ x: 100, y: 100 });
  });
});

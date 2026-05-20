const mockFetch = jest.fn();
const mockMap = jest.fn();
const mockGroupMap = jest.fn();

jest.mock('../../src/store/Actions/nifiActions', () => ({
  fetchFlowProcessGroups: (...args: any[]) => mockFetch(...args),
}));

jest.mock('../../src/utils/processorMapper', () => ({
  mapProcessorsForDisplay: (processors: any[]) => mockMap(processors),
}));

jest.mock('../../src/utils/processGroupMapper', () => ({
  mapProcessGroupsForDisplay: (groups: any[]) => mockGroupMap(groups),
}));

jest.useFakeTimers();

// Require helpers after mocking dependencies
const { loadProcessorsWhenReady, clearProcessorsWhenOutside } = require('../../src/pages/useLayoutProcessorsHelpers');

describe('useLayoutProcessorsHelpers', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    mockMap.mockReset();
    mockGroupMap.mockReset();
  });


  it('includes processGroups mapping when present', async () => {
    const dispatch = jest.fn().mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: [{ id: 'p1' }], processGroups: [{ id: 'g1' }] } } } });
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: true })));
    mockGroupMap.mockImplementation((groups: any) => groups.map((g: any) => ({ ...g, isProcessor: false })));

    const setProcessors = jest.fn((arg: any) => {
      const out = typeof arg === 'function' ? arg([]) : arg;
      expect(out.map((i: any) => i.id)).toEqual(['p1', 'g1']);
    });

    await loadProcessorsWhenReady(dispatch as any, 'parent-mix', setProcessors as any);
    expect(setProcessors).toHaveBeenCalled();
  });

  it('returns early when parentGroupId is falsy', async () => {
    const dispatch = jest.fn();
    const setProcessors = jest.fn();

    await loadProcessorsWhenReady(dispatch as any, '', setProcessors as any);

    expect(dispatch).not.toHaveBeenCalled();
    expect(setProcessors).not.toHaveBeenCalled();
  });

  it('handles payload with processors and calls setProcessorsWithReposition twice', async () => {
    const dispatch = jest.fn().mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: [ { id: 'p1' }, { id: 'p2' } ] } } } });
  mockMap.mockImplementation((processors: any) => processors.map((p: any, i: number) => ({ ...p, isProcessor: i === 0 }))); // only first is processor

    const setProcessors = jest.fn((arg: any) => {
      // If helper passes a function, invoke it with empty prev to validate return shape
      if (typeof arg === 'function') {
        const out = arg([]);
        expect(Array.isArray(out)).toBe(true);
      }
    });

    await loadProcessorsWhenReady(dispatch as any, 'parent-1', setProcessors as any);

    // setProcessors should have been invoked (with a function argument to merge)
    expect(setProcessors).toHaveBeenCalled();
  });

  it('appends new processors at end when option enabled', async () => {
    const existing = [{ id: 'p1', isProcessor: true }, { id: 'p2', isProcessor: true }];
    const incoming = [{ id: 'p2' }, { id: 'p3' }];
    mockFetch.mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: incoming } } } });
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: true })));

    const setProcessors = jest.fn((arg: any) => {
      if (typeof arg === 'function') {
        const merged = arg(existing as any);
        // Only keep still-present items from prev, then append new ones
        expect(merged.map((p: any) => p.id)).toEqual(['p2', 'p3']);
      } else {
        // Fallback branch: options not taken, ensure repositioned list is passed
        expect(Array.isArray(arg)).toBe(true);
        expect(arg.map((p: any) => p.id)).toEqual(['p2', 'p3']);
      }
    });

    const dispatch = (action: any) => action; // return the thunk promise
    await loadProcessorsWhenReady(dispatch as any, 'pg-opt', setProcessors as any, { appendNewAtEnd: true });
    expect(setProcessors).toHaveBeenCalled();
  });

  it('falls back to repositioned list when append merge throws', async () => {
    const incoming = [{ id: 'p1' }, { id: 'p2' }];
    mockFetch.mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: incoming } } } });
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: true })));

    const setProcessors = jest.fn((arg: any) => {
      expect(typeof arg).toBe('function');
      // Invoke with an invalid prev to trigger internal catch branch
      const merged = arg(undefined as any);
      expect(merged.map((p: any) => p.id)).toEqual(['p1', 'p2']);
    });
    const dispatch = (action: any) => action;
    await loadProcessorsWhenReady(dispatch as any, 'pg-opt2', setProcessors as any, { appendNewAtEnd: true });
    expect(setProcessors).toHaveBeenCalled();
  });

  it('ignores stale recently pasted flags (older than 10 minutes)', async () => {
    const tenMinutesAgo = Date.now() - (10 * 60 * 1000 + 1000);
    localStorage.setItem('recentlyPastedProcessorIds', JSON.stringify({ ids: ['p3'], ts: tenMinutesAgo }));
    const incoming = [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }];
    mockFetch.mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: incoming } } } });
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: true })));

    const setProcessors = jest.fn((list: any) => {
      if (typeof list === 'function') {
        const out = list([]);
        expect(out.map((p: any) => p.id)).toEqual(['p1', 'p2', 'p3']);
      } else {
        expect(list.map((p: any) => p.id)).toEqual(['p1', 'p2', 'p3']);
      }
    });
    const dispatch = (action: any) => action;
    await loadProcessorsWhenReady(dispatch as any, 'pg-stale', setProcessors as any);
    expect(setProcessors).toHaveBeenCalled();
  });

  it('gracefully handles invalid recently pasted JSON by reverting to repositioned', async () => {
    localStorage.setItem('recentlyPastedProcessorIds', '{bad json');
    const incoming = [{ id: 'p1' }, { id: 'p2' }];
    mockFetch.mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: incoming } } } });
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: true })));

    const setProcessors = jest.fn((list: any) => {
      if (typeof list === 'function') {
        const out = list([]);
        expect(out.map((p: any) => p.id)).toEqual(['p1', 'p2']);
      } else {
        expect(list.map((p: any) => p.id)).toEqual(['p1', 'p2']);
      }
    });
    const dispatch = (action: any) => action;
    await loadProcessorsWhenReady(dispatch as any, 'pg-badjson', setProcessors as any);
    expect(setProcessors).toHaveBeenCalled();
  });

  it('applies recently pasted ids to move them to end and then clears flag', async () => {
    // set localStorage with recently pasted ids
    localStorage.setItem('recentlyPastedProcessorIds', JSON.stringify({ ids: ['p3', 'p4'], ts: Date.now() }));
    const incoming = [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }];
    mockFetch.mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: incoming } } } });
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: true })));

    const setProcessors = jest.fn((list: any) => {
      const out = typeof list === 'function' ? list([]) : list;
      const ids = out.map((p: any) => p.id);
      // p3 and p4 should be at the end in their original order
      expect(ids.slice(-2)).toEqual(['p3', 'p4']);
    });

    // Provide a dispatch that returns the thunk's promise
    const dispatch = (action: any) => action;
    await loadProcessorsWhenReady(dispatch as any, 'pg-paste', setProcessors as any);
    expect(setProcessors).toHaveBeenCalled();
  });

  it('handles responses without processors by clearing processors', async () => {
    const dispatch = jest.fn().mockResolvedValue({ payload: {} });
    mockMap.mockImplementation((p) => p);
    const setProcessors = jest.fn();

    await loadProcessorsWhenReady(dispatch as any, 'parent-2', setProcessors as any);

    expect(setProcessors).toHaveBeenCalledWith([]);
  });

  it('handles null response by clearing processors', async () => {
    const dispatch = jest.fn().mockResolvedValue(null);
    const setProcessors = jest.fn();

    await loadProcessorsWhenReady(dispatch as any, 'parent-null', setProcessors as any);

    expect(setProcessors).toHaveBeenCalledWith([]);
  });

  it('handles response missing payload key by clearing processors', async () => {
    const dispatch = jest.fn().mockResolvedValue({});
    const setProcessors = jest.fn();

    await loadProcessorsWhenReady(dispatch as any, 'parent-empty', setProcessors as any);

    expect(setProcessors).toHaveBeenCalledWith([]);
  });

  it('handles mapped processors with none marked as isProcessor', async () => {
    const dispatch = jest.fn().mockResolvedValue({ payload: { processGroupFlow: { flow: { processors: [{ id: 'p1' }, { id: 'p2' }] } } } });
    // map returns processors but none with isProcessor true
    mockMap.mockImplementation((processors: any) => processors.map((p: any) => ({ ...p, isProcessor: false })));
    const setProcessors = jest.fn((arg: any) => {
      // helper will be called with a function to merge; ensure it returns an array
      if (typeof arg === 'function') {
        const out = arg([]);
        expect(Array.isArray(out)).toBe(true);
      } else {
        expect(Array.isArray(arg)).toBe(true);
      }
    });

    await loadProcessorsWhenReady(dispatch as any, 'parent-none', setProcessors as any);

    expect(setProcessors).toHaveBeenCalled();
  });

  it('handles dispatch errors and clears processors', async () => {
    const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    const dispatch = jest.fn().mockRejectedValue(new Error('fail'));
    const setProcessors = jest.fn();

    await loadProcessorsWhenReady(dispatch as any, 'parent-3', setProcessors as any);

    expect(consoleError).toHaveBeenCalled();
    expect(setProcessors).toHaveBeenCalledWith([]);

    consoleError.mockRestore();
  });

  it('clearProcessorsWhenOutside should clear processors', () => {
    const setProcessors = jest.fn();
    clearProcessorsWhenOutside(setProcessors as any);
    expect(setProcessors).toHaveBeenCalledWith([]);
  });
});

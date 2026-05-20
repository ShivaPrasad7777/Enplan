import { renderHook, act } from '@testing-library/react';
import { useConnectionModal } from '../../../src/components/ProcessGroupBox/useConnectionModal';

describe('useConnectionModal', () => {
  let consoleLogSpy: jest.SpyInstance<void, [message?: any, ...optionalParams: any[]]>;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  it('initializes with modal closed and no pending connection', () => {
    const { result } = renderHook(() => useConnectionModal());

    expect(result.current.connectionModalOpen).toBe(false);
    expect(result.current.pendingConnection).toBeNull();
    expect(typeof result.current.openConnectionModal).toBe('function');
    expect(typeof result.current.closeConnectionModal).toBe('function');
  });

  it('opens the modal and sets pending connection when openConnectionModal is called', () => {
    const { result } = renderHook(() => useConnectionModal());

    act(() => {
      result.current.openConnectionModal('src-1', 'tgt-2');
    });

    expect(result.current.connectionModalOpen).toBe(true);
    expect(result.current.pendingConnection).toEqual({ sourceId: 'src-1', targetId: 'tgt-2' });
    expect(consoleLogSpy).toHaveBeenCalledWith('[useConnectionModal] Opening connection modal:', { sourceId: 'src-1', targetId: 'tgt-2' });
  });

  it('closes the modal and clears pending connection when closeConnectionModal is called', () => {
    const { result } = renderHook(() => useConnectionModal());

    act(() => {
      result.current.openConnectionModal('a', 'b');
    });

    expect(result.current.connectionModalOpen).toBe(true);
    act(() => {
      result.current.closeConnectionModal();
    });

    expect(result.current.connectionModalOpen).toBe(false);
    expect(result.current.pendingConnection).toBeNull();
    expect(consoleLogSpy).toHaveBeenCalledWith('[useConnectionModal] Closing connection modal');
  });

  it('is stable across rerenders and does not create new function references unnecessarily', () => {
    const { result, rerender } = renderHook(() => useConnectionModal());

    const openRef = result.current.openConnectionModal;
    const closeRef = result.current.closeConnectionModal;

    // Trigger a rerender
    rerender();

    expect(result.current.openConnectionModal).toBe(openRef);
    expect(result.current.closeConnectionModal).toBe(closeRef);
  });

  it('handles being closed when already closed (no-op)', () => {
    const { result } = renderHook(() => useConnectionModal());

    expect(result.current.connectionModalOpen).toBe(false);
    act(() => {
      result.current.closeConnectionModal();
    });

    // still closed and no pending
    expect(result.current.connectionModalOpen).toBe(false);
    expect(result.current.pendingConnection).toBeNull();
    expect(consoleLogSpy).toHaveBeenCalledWith('[useConnectionModal] Closing connection modal');
  });
});

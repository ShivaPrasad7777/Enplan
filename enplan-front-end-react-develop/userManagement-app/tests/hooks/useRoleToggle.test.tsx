import React from 'react';
import { renderHook, act, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useRoleToggle } from '../../src/hooks/useRoleToggle';
import { toggleRoleStatus, fetchRoles } from '../../src/store/Reducers/roleSlice';

// Mock dependencies
jest.mock('../../src/store/Reducers/roleSlice', () => ({
  toggleRoleStatus: jest.fn(() => ({ type: 'roles/toggleRoleStatus' })),
  fetchRoles: jest.fn(() => ({ type: 'roles/fetchRoles' })),
}));

// Mock AgGridReact
const mockGridRef = {
  current: {
    api: {
      refreshCells: jest.fn(),
    },
  },
} as any;

const createMockStore = () => {
  return configureStore({
    reducer: {
      roles: (state = { roles: [] }) => state,
    },
  });
};

describe('useRoleToggle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
    jest.spyOn(window, 'alert').mockImplementation();
    jest.useFakeTimers();
    
    // Create a mock that returns a promise with unwrap method
    const mockUnwrap = jest.fn().mockResolvedValue({ id: 1, isEnabled: false });
    (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
      type: 'roles/toggleRoleStatus',
      unwrap: mockUnwrap,
    });
    (fetchRoles as unknown as jest.Mock).mockImplementation(() => {
      return Promise.resolve({
        type: 'roles/fetchRoles/fulfilled',
      });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  describe('Initial State', () => {
    it('should initialize with empty togglingRoles set', () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      expect(result.current.togglingRoles.size).toBe(0);
    });
  });

  describe('handleToggleStatus', () => {
    it('should toggle role status successfully', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      expect(toggleRoleStatus).toHaveBeenCalledWith({
        id: 1,
        isEnabled: false,
      });
    });

    it('should prevent multiple rapid clicks (covers lines 22-23, 57)', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log');
      let resolveUnwrap: any;
      const mockUnwrap = jest.fn(() => {
        return new Promise((resolve) => {
          resolveUnwrap = resolve;
        });
      });
      
      // Override the beforeEach mock
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      // Start first toggle (don't await it yet) - this adds role to toggling set (line 62)
      // The function is async, so we need to start it but not wait for it to complete
      act(() => {
        result.current.handleToggleStatus(1, true);
      });
      
      // Wait a bit for role to be added to toggling set (addRoleToToggling is called at line 62)
      // The state update happens synchronously, so we can check immediately
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // Verify role is in toggling set - this confirms addRoleToToggling was called
      expect(result.current.togglingRoles.has(1)).toBe(true);
      
      // Now try to toggle again while first is in progress
      // This should call preventMultipleClicks (line 56)
      // preventMultipleClicks checks togglingRoles.has(roleId) (line 21) - should be true
      // If true, it logs (line 22) and returns true (line 23)
      // Then handleToggleStatus returns early (line 57)
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Should log that toggle is already in progress (lines 22-23)
      expect(consoleLogSpy).toHaveBeenCalledWith('Toggle already in progress for role:', 1);
      
      // Resolve the first toggle to clean up
      await act(async () => {
        resolveUnwrap({ id: 1, isEnabled: false });
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      await act(async () => {
        jest.advanceTimersByTime(50);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      consoleLogSpy.mockRestore();
    });

    it('should call refreshGrid when gridRef.current exists', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Advance timers to trigger refreshGrid
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      await waitFor(() => {
        expect(mockGridRef.current.api.refreshCells).toHaveBeenCalled();
      });
    });

    it('should refresh grid after successful toggle', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      expect(fetchRoles).toHaveBeenCalled();
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      await waitFor(() => {
        expect(mockGridRef.current.api.refreshCells).toHaveBeenCalled();
      });
    });

    it('should handle toggle error', async () => {
      const mockUnwrap = jest.fn().mockRejectedValue(new Error('Toggle failed'));
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      expect(console.error).toHaveBeenCalledWith('❌ Error toggling role status:', expect.any(Error));
      expect(window.alert).toHaveBeenCalledWith('An error occurred while updating role status. Please try again.');
    });

    it('should handle numeric role ID conversion', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus('1' as any, true);
      });
      
      expect(toggleRoleStatus).toHaveBeenCalledWith({
        id: 1,
        isEnabled: false,
      });
    });

    it('should remove role from toggling set after completion', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should remove role from toggling set even on error', async () => {
      const mockUnwrap = jest.fn().mockRejectedValue(new Error('Toggle failed'));
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should handle gridRef.current being null', async () => {
      const nullGridRef = { current: null } as any;
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(nullGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      // Should not crash
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should handle gridRef.current.api being null', async () => {
      const nullApiGridRef = { current: { api: null } } as any;
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(nullApiGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      // Should not crash
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should handle fetchRoles promise rejection', async () => {
      // Mock fetchRoles to return a promise that rejects
      (fetchRoles as unknown as jest.Mock).mockImplementation(() => {
        return Promise.reject(new Error('Fetch failed'));
      });
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      // Should not crash even if fetchRoles fails
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should handle refreshCells error gracefully', async () => {
      const errorGridRef = {
        current: {
          api: {
            refreshCells: jest.fn(() => {
              throw new Error('Refresh failed');
            }),
          },
        },
      } as any;
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(errorGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      // Should not crash
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should log toggle information', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      const consoleLogSpy = jest.spyOn(console, 'log');
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      expect(consoleLogSpy).toHaveBeenCalledWith('=== TOGGLE ROLE STATUS ===');
      expect(consoleLogSpy).toHaveBeenCalledWith('Role ID:', 1);
      expect(consoleLogSpy).toHaveBeenCalledWith('Current isenabled:', true);
      expect(consoleLogSpy).toHaveBeenCalledWith('New isenabled:', false);
    });

    it('should handle refreshGrid when gridRef.current is null', async () => {
      const nullGridRef = { current: null } as any;
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(nullGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      // Should not crash when gridRef.current is null
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should handle refreshGrid when gridRef.current.api is null', async () => {
      const nullApiGridRef = { current: { api: null } } as any;
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(nullApiGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      act(() => {
        jest.advanceTimersByTime(200);
      });
      
      // Should not crash when gridRef.current.api is null
      expect(result.current.togglingRoles.size).toBe(0);
    });

    it('should call refreshGrid after fetchRoles completes (lines 44-46, 80)', async () => {
      const mockRefreshCells = jest.fn();
      const gridRef = {
        current: {
          api: {
            refreshCells: mockRefreshCells,
          },
        },
      } as any;
      
      // Override the beforeEach mock for fetchRoles to return a controllable promise
      let fetchRolesResolve: any;
      (fetchRoles as unknown as jest.Mock).mockImplementation(() => {
        return new Promise((resolve) => {
          fetchRolesResolve = resolve;
        });
      });
      
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(gridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      // Trigger toggle - this will call fetchRoles().then(() => refreshGrid()) at line 79-80
      const togglePromise = result.current.handleToggleStatus(1, true);
      
      // Wait for toggleRoleStatus to complete
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // Resolve fetchRoles to trigger the .then() callback which calls refreshGrid (line 80)
      await act(async () => {
        fetchRolesResolve({ type: 'roles/fetchRoles/fulfilled' });
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // refreshGrid is called, which sets a setTimeout (line 44)
      // Advance timers to trigger the setTimeout callback (lines 44-46)
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      
      // refreshCells should be called (line 46)
      expect(mockRefreshCells).toHaveBeenCalledWith({ force: true });
      
      // Wait for toggle to complete
      await act(async () => {
        await togglePromise;
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero role ID', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(0, true);
      });
      
      expect(toggleRoleStatus).toHaveBeenCalledWith({
        id: 0,
        isEnabled: false,
      });
    });

    it('should handle negative role ID', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(-1, true);
      });
      
      expect(toggleRoleStatus).toHaveBeenCalledWith({
        id: -1,
        isEnabled: false,
      });
    });

    it('should handle very large role ID', async () => {
      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(999999, true);
      });
      
      expect(toggleRoleStatus).toHaveBeenCalledWith({
        id: 999999,
        isEnabled: false,
      });
    });

    it('should log and return true when role is already in toggling set (lines 22-23)', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log');
      let resolveUnwrap: any;
      const mockUnwrap = jest.fn(() => {
        return new Promise((resolve) => {
          resolveUnwrap = resolve;
        });
      });
      
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      // Start first toggle - this adds role to toggling set
      const firstTogglePromise = act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Wait for toggle to start and role to be added to toggling set
      await act(async () => {
        jest.advanceTimersByTime(50);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // Try to toggle again - should hit preventMultipleClicks (lines 22-23)
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Verify console.log was called
      expect(consoleLogSpy).toHaveBeenCalledWith('Toggle already in progress for role:', 1);
      
      // Resolve first toggle
      resolveUnwrap({ id: 1, isEnabled: false });
      await firstTogglePromise;
      
      consoleLogSpy.mockRestore();
    });

    it('should return early when preventMultipleClicks returns true (line 57)', async () => {
      let resolveUnwrap: any;
      const mockUnwrap = jest.fn(() => {
        return new Promise((resolve) => {
          resolveUnwrap = resolve;
        });
      });
      
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      // Start first toggle - this adds role to toggling set
      const firstToggle = act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Wait for toggle to start
      await act(async () => {
        await new Promise(resolve => {
          jest.advanceTimersByTime(1);
          setTimeout(resolve, 0);
        });
      });
      
      // Try to toggle again - should return early (line 57)
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Resolve first toggle
      resolveUnwrap({ id: 1, isEnabled: false });
      await firstToggle;
    });

    it('should call refreshGrid inside fetchRoles().then() (line 80)', async () => {
      const mockRefreshCells = jest.fn();
      const gridRef = {
        current: {
          api: {
            refreshCells: mockRefreshCells,
          },
        },
      } as any;

      const mockUnwrap = jest.fn().mockResolvedValue({ id: 1, isEnabled: false });
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      let resolveFetchRoles: any;
      (fetchRoles as unknown as jest.Mock).mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFetchRoles = resolve;
        });
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(gridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      const togglePromise = act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Resolve fetchRoles promise to trigger .then() callback which calls refreshGrid (line 80)
      await act(async () => {
        resolveFetchRoles({ type: 'roles/fetchRoles/fulfilled' });
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      await togglePromise;
      
      // Advance timers to trigger refreshGrid setTimeout (lines 44-46, 80)
      await act(async () => {
        jest.advanceTimersByTime(200);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      await waitFor(() => {
        expect(mockRefreshCells).toHaveBeenCalledWith({ force: true });
      });
    });

    it('should cover refreshGrid when gridRef.current exists (lines 44-46)', async () => {
      const mockRefreshCells = jest.fn();
      const gridRef = {
        current: {
          api: {
            refreshCells: mockRefreshCells,
          },
        },
      } as any;

      const mockUnwrap = jest.fn().mockResolvedValue({ id: 1, isEnabled: false });
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      let resolveFetchRoles: any;
      (fetchRoles as unknown as jest.Mock).mockImplementation(() => {
        return new Promise((resolve) => {
          resolveFetchRoles = resolve;
        });
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(gridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
        expect(result.current.handleToggleStatus).toBeDefined();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Resolve fetchRoles to trigger .then() which calls refreshGrid (line 80)
      await act(async () => {
        resolveFetchRoles({ type: 'roles/fetchRoles/fulfilled' });
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // Advance timers to trigger refreshGrid setTimeout (lines 44-46)
      await act(async () => {
        jest.advanceTimersByTime(200);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      await waitFor(() => {
        expect(mockRefreshCells).toHaveBeenCalledWith({ force: true });
      });
    });

    it('should cover refreshGrid when gridRef.current is null (covers line 45)', async () => {
      const gridRef = {
        current: null,
      } as any;

      const mockUnwrap = jest.fn().mockResolvedValue({ id: 1, isEnabled: false });
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      (fetchRoles as unknown as jest.Mock).mockResolvedValue({ type: 'roles/fetchRoles/fulfilled' });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(gridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
      });
      
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Advance timers - refreshGrid should be called but gridRef.current is null, so refreshCells won't be called
      await act(async () => {
        jest.advanceTimersByTime(200);
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // refreshGrid was called but gridRef.current is null, so no error should occur
      expect(fetchRoles).toHaveBeenCalled();
    });

    it('should log and return early when toggle already in progress (lines 22-23, 57)', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log');
      let resolveUnwrap: any;
      const mockUnwrap = jest.fn(() => {
        return new Promise((resolve) => {
          resolveUnwrap = resolve;
        });
      });
      
      // Override the beforeEach mock
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(mockGridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
      });
      
      // Start first toggle - this adds role to togglingRoles set (line 62)
      act(() => {
        result.current.handleToggleStatus(1, true);
      });
      
      // Wait a bit to ensure the role is added to togglingRoles
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // Verify role is in toggling set
      expect(result.current.togglingRoles.has(1)).toBe(true);
      
      // Try to toggle again while first is in progress
      // This should trigger preventMultipleClicks (line 56) which checks togglingRoles.has(roleId) (line 21)
      // If true, it logs (line 22) and returns true (line 23)
      // Then handleToggleStatus returns early (line 57)
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Should log that toggle is already in progress (lines 22-23)
      expect(consoleLogSpy).toHaveBeenCalledWith('Toggle already in progress for role:', 1);
      
      // Resolve the first toggle to clean up
      await act(async () => {
        resolveUnwrap({ id: 1, isEnabled: false });
        await new Promise(resolve => setTimeout(resolve, 0));
      });
    });

    it('should execute refreshGrid setTimeout and refreshCells (lines 44-46, 80)', async () => {
      const mockRefreshCells = jest.fn();
      const gridRef = {
        current: {
          api: {
            refreshCells: mockRefreshCells,
          },
        },
      } as any;

      const mockUnwrap = jest.fn().mockResolvedValue({ id: 1, isEnabled: false });
      (toggleRoleStatus as unknown as jest.Mock).mockReturnValue({
        type: 'roles/toggleRoleStatus',
        unwrap: mockUnwrap,
      });

      // Make fetchRoles return a promise that resolves immediately
      (fetchRoles as unknown as jest.Mock).mockImplementation(() => {
        return Promise.resolve({ type: 'roles/fetchRoles/fulfilled' });
      });

      const store = createMockStore();
      const wrapper = ({ children }: any) => <Provider store={store}>{children}</Provider>;
      
      const { result } = renderHook(() => useRoleToggle(gridRef), { wrapper });
      
      await waitFor(() => {
        expect(result.current).not.toBeNull();
      });
      
      // Trigger toggle - this will call fetchRoles().then(() => refreshGrid()) at line 79-80
      await act(async () => {
        await result.current.handleToggleStatus(1, true);
      });
      
      // Wait for fetchRoles promise to resolve and refreshGrid to be called (line 80)
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      
      // refreshGrid is called, which sets a setTimeout (line 44)
      // Advance timers to trigger the setTimeout callback (lines 44-46)
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      
      // refreshCells should be called (line 46)
      expect(mockRefreshCells).toHaveBeenCalledWith({ force: true });
    });
  });
});



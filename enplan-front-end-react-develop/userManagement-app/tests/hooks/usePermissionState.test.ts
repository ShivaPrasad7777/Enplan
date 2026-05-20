/**
 * Comprehensive tests for usePermissionState hook - 90%+ coverage
 */
import { renderHook, act, waitFor } from '@testing-library/react';
import { usePermissionState } from '../../src/hooks/usePermissionState';

// Mock permissionTableUtils
jest.mock('../../src/components/shared/permissionTableUtils', () => ({
  setsEqual: jest.fn((set1, set2) => {
    if (set1.size !== set2.size) return false;
    for (const item of set1) {
      if (!set2.has(item)) return false;
    }
    return true;
  })
}));

describe('usePermissionState', () => {
  const mockModulesData = {
    module1: { name: 'Module 1', submodules: { sub1: ['perm1', 'perm2'] } },
    module2: { name: 'Module 2', submodules: { sub2: ['perm3'] } }
  };

  const mockFormDataPermissions = {
    enabledModules: ['module1'],
    selectedPermissions: ['module1-sub1-perm1'],
    activeModule: 'module1',
    activeSubmodule: 'module1-sub1'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should initialize with empty sets when no modules data', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: {},
          formDataPermissions: null
        })
      );

      expect(result.current.enabledModules.size).toBe(0);
      expect(result.current.selectedPermissions.size).toBe(0);
      expect(result.current.activeModule).toBeNull();
      expect(result.current.activeSubmodule).toBeNull();
    });

    it('should initialize with existing permissions when provided', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      expect(result.current.enabledModules.has('module1')).toBe(true);
      expect(result.current.selectedPermissions.has('module1-sub1-perm1')).toBe(true);
    });

    it('should initialize with all modules enabled when no existing permissions', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      expect(result.current.enabledModules.has('module1')).toBe(true);
      expect(result.current.enabledModules.has('module2')).toBe(true);
    });

    it('should set initial permission state when existing permissions provided', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      expect(result.current.initialPermissionState).not.toBeNull();
      expect(result.current.initialPermissionState?.enabledModules.has('module1')).toBe(true);
    });

    it('should not set initialPermissionState twice when it already exists', () => {
      const { result, rerender } = renderHook(
        ({ formDataPermissions }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions
          }),
        { initialProps: { formDataPermissions: mockFormDataPermissions } }
      );

      const firstInitialState = result.current.initialPermissionState;
      
      rerender({ formDataPermissions: { ...mockFormDataPermissions, enabledModules: ['module2'] } });
      
      expect(result.current.initialPermissionState).toBe(firstInitialState);
    });

    it('should handle formDataPermissions with partial data', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: { selectedPermissions: [] }
        })
      );

      expect(result.current.enabledModules.has('module1')).toBe(true);
      expect(result.current.enabledModules.has('module2')).toBe(true);
    });

    it('should set initial state for default modules correctly', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      expect(result.current.initialPermissionState?.enabledModules.has('module1')).toBe(true);
      expect(result.current.initialPermissionState?.enabledModules.has('module2')).toBe(true);
      expect(result.current.initialPermissionState?.selectedPermissions.size).toBe(0);
    });
  });

  describe('State Updates', () => {
    it('should update enabledModules', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      act(() => {
        result.current.setEnabledModules(new Set(['module1']));
      });

      expect(result.current.enabledModules.size).toBe(1);
      expect(result.current.enabledModules.has('module1')).toBe(true);
    });

    it('should update selectedPermissions', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      act(() => {
        result.current.setSelectedPermissions(new Set(['perm1']));
      });

      expect(result.current.selectedPermissions.has('perm1')).toBe(true);
    });

    it('should update activeModule', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      act(() => {
        result.current.setActiveModule('module1');
      });

      expect(result.current.activeModule).toBe('module1');
    });

    it('should update activeSubmodule', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      act(() => {
        result.current.setActiveSubmodule('sub1');
      });

      expect(result.current.activeSubmodule).toBe('sub1');
    });

    it('should handle setting activeModule to null', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      act(() => {
        result.current.setActiveModule(null);
      });

      expect(result.current.activeModule).toBeNull();
    });

    it('should handle setting activeSubmodule to null', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      act(() => {
        result.current.setActiveSubmodule(null);
      });

      expect(result.current.activeSubmodule).toBeNull();
    });
  });

  describe('Change Tracking', () => {
    it('should detect changes to enabledModules', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });
    });

    it('should detect changes to selectedPermissions', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setSelectedPermissions(new Set(['module1-sub1-perm1', 'module1-sub1-perm2']));
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });
    });

    it('should not detect changes when state matches initial', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.handleReset();
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });

    it('should not track activeModule/activeSubmodule as permission changes', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setActiveModule('module2');
        result.current.setActiveSubmodule('sub2');
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });
  });

  describe('Reset Functionality', () => {
    it('should reset to initial state when handleReset is called', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2']));
      });

      act(() => {
        result.current.handleReset();
      });

      expect(result.current.enabledModules.has('module1')).toBe(true);
      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });

    it('should call onInputChange when reset with initial state', async () => {
      const onInputChange = jest.fn();
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions,
          onInputChange
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.handleReset();
      });

      expect(onInputChange).toHaveBeenCalledWith('permissions', expect.objectContaining({
        enabledModules: expect.any(Array),
        selectedPermissions: expect.any(Array)
      }));
    });

    it('should not reset when initialPermissionState is null', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: {},
          formDataPermissions: null
        })
      );

      const initialEnabled = result.current.enabledModules;
      
      act(() => {
        result.current.handleReset();
      });

      expect(result.current.enabledModules).toEqual(initialEnabled);
    });

    it('should not call onInputChange when initialPermissionState is null', () => {
      const onInputChange = jest.fn();
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: {},
          formDataPermissions: null,
          onInputChange
        })
      );

      act(() => {
        result.current.handleReset();
      });

      expect(onInputChange).not.toHaveBeenCalled();
    });

    it('should reset active modules and submodules to initial state', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      const initialActiveModule = result.current.activeModule;
      const initialActiveSubmodule = result.current.activeSubmodule;

      act(() => {
        result.current.setActiveModule('module2');
        result.current.setActiveSubmodule('sub2');
      });

      act(() => {
        result.current.handleReset();
      });

      expect(result.current.activeModule).toBe(initialActiveModule);
      expect(result.current.activeSubmodule).toBe(initialActiveSubmodule);
    });
  });

  describe('Reset Trigger', () => {
    it('should reset when resetTrigger changes from undefined to positive', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
      });

      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });

    it('should not reset when resetTrigger is 0', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
      });

      rerender({ resetTrigger: 0 });
      expect(result.current.enabledModules.has('module2')).toBe(true);
    });

    it('should not reset when resetTrigger is negative', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
      });

      rerender({ resetTrigger: -1 });
      expect(result.current.enabledModules.has('module2')).toBe(true);
    });

    it('should maintain enabled modules when resetTrigger fires', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: null,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.enabledModules.size).toBeGreaterThan(0);
      });

      const initialSize = result.current.enabledModules.size;

      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.enabledModules.size).toBe(initialSize);
      });
    });

    it('should call onInputChange when resetTrigger activates with initial state', async () => {
      const onInputChange = jest.fn();
      const { rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger,
            onInputChange
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        // Wait for initialization
      });

      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(onInputChange).toHaveBeenCalledWith('permissions', expect.objectContaining({
          enabledModules: expect.any(Array),
          selectedPermissions: expect.any(Array)
        }));
      });
    });

    it('should not call onInputChange when resetTrigger is 0 or negative', async () => {
      const onInputChange = jest.fn();
      const { rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger,
            onInputChange
          }),
        { initialProps: { resetTrigger: 0 } }
      );

      await waitFor(() => {
        // Wait for initialization
      });

      rerender({ resetTrigger: -1 });

      expect(onInputChange).not.toHaveBeenCalled();
    });

    it('should set hasPermissionChanges to false when resetTrigger activates', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });

      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });

    it('should reset to form data permissions when reset without initial state', async () => {
      const formData = {
        enabledModules: ['module1'],
        selectedPermissions: ['perm1']
      };
      
      const { result, rerender } = renderHook(
        ({ resetTrigger, formDataPermissions }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined, formDataPermissions: formData } }
      );

      await waitFor(() => {
        expect(result.current.enabledModules.has('module1')).toBe(true);
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      rerender({ resetTrigger: 1, formDataPermissions: formData });

      await waitFor(() => {
        expect(result.current.enabledModules.has('module1')).toBe(true);
      });
    });

    it('should handle resetTrigger with different module configurations', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      // Make multiple changes
      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2', 'perm3']));
        result.current.setActiveModule('module2');
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });

      // Reset should restore original state
      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
        expect(result.current.enabledModules).toEqual(result.current.initialPermissionState?.enabledModules);
      });
    });

    it('should handle consecutive resetTrigger changes', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      // First reset
      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });

      // Make changes
      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      // Second reset
      rerender({ resetTrigger: 2 });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });
  });

  describe('Logging', () => {
    it('should log when enableLogging is true', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions,
          enableLogging: true
        })
      );

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should log when no existing permissions with enableLogging true', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null,
          enableLogging: true
        })
      );

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('NO EXISTING PERMISSIONS'));
      consoleSpy.mockRestore();
    });

    it('should not log when enableLogging is false or undefined', () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions,
          enableLogging: false
        })
      );

      expect(consoleSpy).not.toHaveBeenCalledWith(expect.stringContaining('INITIALIZING'));
      consoleSpy.mockRestore();
    });

    it('should log reset operations when enableLogging is true', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger,
            enableLogging: true
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      rerender({ resetTrigger: 1 });

      expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('RESET TRIGGER'));
      consoleSpy.mockRestore();
    });

    it('should log initial state reset when resetTrigger fires', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const { rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger,
            enableLogging: true
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        // Wait for initialization
      });

      consoleSpy.mockClear();
      
      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          expect.stringContaining('RESETTING TO INITIAL LOADED STATE'),
          expect.any(Object)
        );
      });

      consoleSpy.mockRestore();
    });

    it('should log handleReset when enableLogging is true', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions,
          enableLogging: true
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.handleReset();
      });

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Reset permissions table'),
        expect.any(Object)
      );
      consoleSpy.mockRestore();
    });

    it('should log during all reset operations', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger,
            enableLogging: true
          }),
        { initialProps: { resetTrigger: undefined } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      consoleSpy.mockClear();

      // Test resetTrigger logging
      rerender({ resetTrigger: 1 });

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      // Test handleReset logging
      consoleSpy.mockClear();
      act(() => {
        result.current.handleReset();
      });

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('should handle modulesData changing from empty to populated', () => {
      const { result, rerender } = renderHook(
        ({ modulesData }) =>
          usePermissionState({
            modulesData,
            formDataPermissions: null
          }),
        { initialProps: { modulesData: {} } }
      );

      rerender({ modulesData: mockModulesData });

      expect(result.current.enabledModules.size).toBeGreaterThan(0);
    });

    it('should handle formDataPermissions changing', () => {
      const { result, rerender } = renderHook(
        ({ formDataPermissions }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions
          }),
        { initialProps: { formDataPermissions: null } }
      );

      rerender({ formDataPermissions: mockFormDataPermissions });

      expect(result.current.enabledModules.has('module1')).toBe(true);
    });

    it('should maintain empty state when modulesData is empty', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: {},
          formDataPermissions: null
        })
      );

      expect(result.current.enabledModules.size).toBe(0);
      expect(result.current.selectedPermissions.size).toBe(0);
      expect(result.current.activeModule).toBeNull();
      expect(result.current.activeSubmodule).toBeNull();
    });

    it('should initialize correctly when modules differ in rerender', () => {
      const firstModules = { module1: {}, module2: {} };
      const secondModules = { module3: {}, module4: {} };
      
      const { result: result1 } = renderHook(() =>
        usePermissionState({
          modulesData: firstModules,
          formDataPermissions: null
        })
      );

      const { result: result2 } = renderHook(() =>
        usePermissionState({
          modulesData: secondModules,
          formDataPermissions: null
        })
      );

      expect(result1.current.enabledModules.has('module1')).toBe(true);
      expect(result1.current.enabledModules.has('module2')).toBe(true);
      expect(result2.current.enabledModules.has('module3')).toBe(true);
      expect(result2.current.enabledModules.has('module4')).toBe(true);
    });

    it('should handle complex permission state changes', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module1', 'module2']));
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2', 'perm3']));
        result.current.setActiveModule('module2');
        result.current.setActiveSubmodule('sub2');
      });

      expect(result.current.enabledModules.size).toBe(2);
      expect(result.current.selectedPermissions.size).toBe(3);
      expect(result.current.activeModule).toBe('module2');
      expect(result.current.activeSubmodule).toBe('sub2');
      
      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });
    });

    it('should return all expected functions and state', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      expect(result.current).toHaveProperty('enabledModules');
      expect(result.current).toHaveProperty('setEnabledModules');
      expect(result.current).toHaveProperty('selectedPermissions');
      expect(result.current).toHaveProperty('setSelectedPermissions');
      expect(result.current).toHaveProperty('activeModule');
      expect(result.current).toHaveProperty('setActiveModule');
      expect(result.current).toHaveProperty('activeSubmodule');
      expect(result.current).toHaveProperty('setActiveSubmodule');
      expect(result.current).toHaveProperty('initialPermissionState');
      expect(result.current).toHaveProperty('hasPermissionChanges');
      expect(result.current).toHaveProperty('handleReset');
    });

    it('should properly detect no changes after multiple state updates that return to initial', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      const initialModules = new Set(result.current.enabledModules);
      const initialPermissions = new Set(result.current.selectedPermissions);

      // Make changes
      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });

      // Revert changes manually
      act(() => {
        result.current.setEnabledModules(initialModules);
        result.current.setSelectedPermissions(initialPermissions);
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });

    it('should properly track changes through multiple updates', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      // First change
      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });

      // Second change
      act(() => {
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2']));
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(true);
      });

      // Reset
      act(() => {
        result.current.handleReset();
      });

      await waitFor(() => {
        expect(result.current.hasPermissionChanges).toBe(false);
      });
    });

    it('should maintain state consistency across renders', async () => {
      const { result, rerender } = renderHook(
        ({ modulesData }) =>
          usePermissionState({
            modulesData,
            formDataPermissions: mockFormDataPermissions
          }),
        { initialProps: { modulesData: mockModulesData } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      const initialState = {
        enabledModules: new Set(result.current.enabledModules),
        selectedPermissions: new Set(result.current.selectedPermissions)
      };

      // Rerender with same data
      rerender({ modulesData: mockModulesData });

      expect(result.current.enabledModules).toEqual(initialState.enabledModules);
      expect(result.current.selectedPermissions).toEqual(initialState.selectedPermissions);
    });

    it('should handle multiple rapid state changes', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      // Perform multiple rapid changes
      act(() => {
        result.current.setEnabledModules(new Set(['module1']));
        result.current.setEnabledModules(new Set(['module2']));
        result.current.setEnabledModules(new Set(['module1', 'module2']));
      });

      expect(result.current.enabledModules.size).toBe(2);

      act(() => {
        result.current.setSelectedPermissions(new Set(['perm1']));
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2']));
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2', 'perm3']));
      });

      expect(result.current.selectedPermissions.size).toBe(3);
    });

    it('should properly handle resetTrigger when value stays same', async () => {
      const { result, rerender } = renderHook(
        ({ resetTrigger }) =>
          usePermissionState({
            modulesData: mockModulesData,
            formDataPermissions: mockFormDataPermissions,
            resetTrigger
          }),
        { initialProps: { resetTrigger: 1 } }
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      // Rerender with same resetTrigger value - should not reset
      rerender({ resetTrigger: 1 });

      expect(result.current.enabledModules.has('module2')).toBe(true);
    });

    it('should maintain correct state after multiple resets', async () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      const originalState = {
        enabledModules: new Set(result.current.enabledModules),
        selectedPermissions: new Set(result.current.selectedPermissions)
      };

      // Change, reset, change, reset
      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      act(() => {
        result.current.handleReset();
      });

      act(() => {
        result.current.setSelectedPermissions(new Set(['perm1', 'perm2']));
      });

      act(() => {
        result.current.handleReset();
      });

      expect(result.current.enabledModules).toEqual(originalState.enabledModules);
      expect(result.current.selectedPermissions).toEqual(originalState.selectedPermissions);
    });

    it('should handle onInputChange callback with all state updates', async () => {
      const onInputChange = jest.fn();
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: mockFormDataPermissions,
          onInputChange
        })
      );

      await waitFor(() => {
        expect(result.current.initialPermissionState).not.toBeNull();
      });

      onInputChange.mockClear();

      // Test multiple resets to ensure callback is called each time
      act(() => {
        result.current.handleReset();
      });

      expect(onInputChange).toHaveBeenCalledTimes(1);

      act(() => {
        result.current.setEnabledModules(new Set(['module2']));
      });

      act(() => {
        result.current.handleReset();
      });

      expect(onInputChange).toHaveBeenCalledTimes(2);
    });

    it('should verify all state setters work independently', () => {
      const { result } = renderHook(() =>
        usePermissionState({
          modulesData: mockModulesData,
          formDataPermissions: null
        })
      );

      const originalModule = result.current.activeModule;
      const originalSubmodule = result.current.activeSubmodule;

      act(() => {
        result.current.setActiveModule('testModule');
      });

      expect(result.current.activeModule).toBe('testModule');
      expect(result.current.activeSubmodule).toBe(originalSubmodule);

      act(() => {
        result.current.setActiveSubmodule('testSubmodule');
      });

      expect(result.current.activeModule).toBe('testModule');
      expect(result.current.activeSubmodule).toBe('testSubmodule');

      act(() => {
        result.current.setActiveModule(null);
        result.current.setActiveSubmodule(null);
      });

      expect(result.current.activeModule).toBeNull();
      expect(result.current.activeSubmodule).toBeNull();
    });
  });

  describe('Permission mapping and normalization edge cases', () => {
    it('should map object-based permissions and ignore falsy entries', async () => {
      const modulesWithObjectPerms = {
        m: { name: 'M', submodules: { s: ['a', { key: 'b' }] } }
      };

      const { result, rerender } = renderHook(
        ({ modulesData, formDataPermissions, resetTrigger }) =>
          usePermissionState({ modulesData, formDataPermissions, resetTrigger }),
        { initialProps: { modulesData: {}, formDataPermissions: null, resetTrigger: undefined } }
      );

      // trigger reset path that applies formDataPermissions without causing init-loop
      rerender({ modulesData: modulesWithObjectPerms, formDataPermissions: { enabledModules: ['m'], selectedPermissions: ['m-s-a', 'b', null, ''] }, resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.selectedPermissions.has('m-s-a')).toBe(true);
        expect(result.current.selectedPermissions.has('m-s-b')).toBe(true);
        expect(result.current.selectedPermissions.has('')).toBe(false);
      });
    });

    it('should return empty selectedPermissions when provided as non-array', async () => {
      const { result, rerender } = renderHook(
        ({ modulesData, formDataPermissions, resetTrigger }) =>
          // @ts-expect-error test non-array handling via reset path
          usePermissionState({ modulesData, formDataPermissions, resetTrigger }),
        { initialProps: { modulesData: {}, formDataPermissions: null, resetTrigger: undefined } }
      );

      rerender({ modulesData: mockModulesData, formDataPermissions: { enabledModules: ['module1'], // @ts-expect-error
        selectedPermissions: 'not-an-array' }, resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.selectedPermissions.size).toBe(0);
      });
    });

    it('should ignore submodule perms when submodule perms is not an array', async () => {
      const modulesWithScalarPerms = {
        x: { name: 'X', submodules: { sx: 'perm-as-string' } }
      };

      const { result, rerender } = renderHook(
        ({ modulesData, formDataPermissions, resetTrigger }) =>
          usePermissionState({ modulesData, formDataPermissions, resetTrigger }),
        { initialProps: { modulesData: {}, formDataPermissions: null, resetTrigger: undefined } }
      );

      rerender({ modulesData: modulesWithScalarPerms, formDataPermissions: { enabledModules: ['x'], selectedPermissions: ['permAsString'] }, resetTrigger: 1 });

      await waitFor(() => {
        expect(result.current.selectedPermissions.size).toBe(0);
      });
    });
  });
});

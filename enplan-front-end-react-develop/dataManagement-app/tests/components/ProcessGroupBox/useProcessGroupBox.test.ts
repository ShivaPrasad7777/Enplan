import { renderHook, act, waitFor } from '@testing-library/react';
import { useProcessGroupBox } from '../../../src/components/ProcessGroupBox/useProcessGroupBox';
import { nifiApiService } from '../../../src/api/nifi/nifiApiService';

// Mock dependencies
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    getProcessGroup: jest.fn(),
  },
}));

jest.mock('../../../src/components/ProcessGroupBox/processGroupUtils', () => ({
  mapExecutionEngineFromAPI: jest.fn((val) => val),
  mapFlowFileConcurrencyFromAPI: jest.fn((val) => val),
  loadParameterContext: jest.fn((val) => val?.id || ''),
}));

jest.mock('../../../src/components/ProcessGroupBox/processGroupConfigUtils', () => ({
  getDefaultConfigValues: jest.fn((name) => ({
    configName: name,
    parameterContext: '',
    applyRecursively: false,
    executionEngine: 'Inherited',
    flowFileConcurrency: 'Single Batch Per Node',
    defaultFlowFileExpiration: '0 Sec',
    defaultBackPressureObjectThreshold: '10000',
    comments: '',
  })),
  createInitialValuesFromComponent: jest.fn((component, name) => ({
    configName: component.name || name,
    parameterContext: component.parameterContext?.id || '',
    applyRecursively: false,
    executionEngine: component.executionEngine || 'Inherited',
    flowFileConcurrency: component.flowfileConcurrency || 'Single Batch Per Node',
    defaultFlowFileExpiration: component.defaultFlowFileExpiration || '0 Sec',
    defaultBackPressureObjectThreshold: String(component.defaultBackPressureObjectThreshold ?? '10000'),
    comments: component.comments ?? '',
  })),
}));

describe('useProcessGroupBox', () => {
  const mockSetShowConfigurationSlider = jest.fn();
  const mockOnConfigure = jest.fn();

  const defaultProps = {
    id: 'process-group-1',
    name: 'Test Process Group',
    showConfigurationSlider: false,
    isSelected: false,
    triggerConfigure: undefined,
    isProcessor: false,
    onConfigure: mockOnConfigure,
    setShowConfigurationSlider: mockSetShowConfigurationSlider,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    console.log = jest.fn();
    console.error = jest.fn();
  });

  describe('Initial state', () => {
    it('should initialize with default values', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        defaultProps.isProcessor
      ));

      expect(result.current.configName).toBe('Test Process Group');
      expect(result.current.parameterContext).toBe('');
      expect(result.current.applyRecursively).toBe(false);
      expect(result.current.executionEngine).toBe('Inherited');
      expect(result.current.flowFileConcurrency).toBe('Single Batch Per Node');
      expect(result.current.configTabValue).toBe(0);
      expect(result.current.defaultFlowFileExpiration).toBe('0 Sec');
      expect(result.current.defaultBackPressureObjectThreshold).toBe('10000');
      expect(result.current.comments).toBe('');
      expect(result.current.initialValues).toBeNull();
      expect(result.current.isApplyDisabled).toBe(true);
    });
  });

  describe('State setters', () => {
    it('should update configName', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        defaultProps.isProcessor
      ));

      act(() => {
        result.current.setConfigName('New Name');
      });

      expect(result.current.configName).toBe('New Name');
    });

    it('should update all state values', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        defaultProps.isProcessor
      ));

      act(() => {
        result.current.setParameterContext('context-1');
        result.current.setApplyRecursively(true);
        result.current.setExecutionEngine('Standard');
        result.current.setFlowFileConcurrency('Unbounded');
        result.current.setDefaultFlowFileExpiration('10 Sec');
        result.current.setDefaultBackPressureObjectThreshold('20000');
        result.current.setComments('Test comments');
        result.current.setConfigTabValue(1);
      });

      expect(result.current.parameterContext).toBe('context-1');
      expect(result.current.applyRecursively).toBe(true);
      expect(result.current.executionEngine).toBe('Standard');
      expect(result.current.flowFileConcurrency).toBe('Unbounded');
      expect(result.current.defaultFlowFileExpiration).toBe('10 Sec');
      expect(result.current.defaultBackPressureObjectThreshold).toBe('20000');
      expect(result.current.comments).toBe('Test comments');
      expect(result.current.configTabValue).toBe(1);
    });
  });

  describe('Reset configuration when slider closes', () => {
    it('should reset all values when showConfigurationSlider becomes false', () => {
      const { result, rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: true } }
      );

      // Change some values
      act(() => {
        result.current.setConfigName('Changed Name');
        result.current.setParameterContext('context-1');
        result.current.setApplyRecursively(true);
        result.current.setConfigTabValue(1);
      });

      // Close slider
      rerender({ showConfigurationSlider: false });

      expect(result.current.configName).toBe('Test Process Group');
      expect(result.current.parameterContext).toBe('');
      expect(result.current.applyRecursively).toBe(false);
      expect(result.current.configTabValue).toBe(0);
    });

    it('should reset when name changes', () => {
      const { result, rerender } = renderHook(
        ({ name }) => useProcessGroupBox(
          defaultProps.id,
          name,
          defaultProps.showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { name: 'Original Name' } }
      );

      act(() => {
        result.current.setConfigName('Changed Name');
      });

      rerender({ name: 'New Name' });

      expect(result.current.configName).toBe('New Name');
    });
  });

  describe('Update config name when process group name changes', () => {
    it('should update configName when name changes and slider is open', () => {
      const { result, rerender } = renderHook(
        ({ name, showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { name: 'Original Name', showConfigurationSlider: true } }
      );

      rerender({ name: 'New Name', showConfigurationSlider: true });

      expect(result.current.configName).toBe('New Name');
    });

    it('should not update configName when slider is closed', () => {
      const { result, rerender } = renderHook(
        ({ name, showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { name: 'Original Name', showConfigurationSlider: false } }
      );

      act(() => {
        result.current.setConfigName('Changed Name');
      });

      rerender({ name: 'New Name', showConfigurationSlider: false });

      // Should remain as changed name, not reset to new name
      expect(result.current.configName).toBe('Changed Name');
    });
  });

  describe('Load process group configuration', () => {
    it('should load configuration when slider opens', async () => {
      const mockProcessGroup = {
        component: {
          name: 'Loaded Name',
          comments: 'Loaded comments',
          executionEngine: 'STANDARD',
          flowfileConcurrency: 'UNBOUNDED',
          defaultFlowFileExpiration: '5 Sec',
          defaultBackPressureObjectThreshold: 15000,
          parameterContext: { id: 'param-context-1' },
        },
      };

      (nifiApiService.getProcessGroup as jest.Mock).mockResolvedValue(mockProcessGroup);

      const { result, rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: false } }
      );

      rerender({ showConfigurationSlider: true });

      await waitFor(() => {
        expect(nifiApiService.getProcessGroup).toHaveBeenCalledWith('process-group-1');
      });

      await waitFor(() => {
        expect(result.current.configName).toBe('Loaded Name');
        expect(result.current.comments).toBe('Loaded comments');
      });
    });

    it('should handle API error when loading configuration', async () => {
      const error = new Error('API Error');
      (nifiApiService.getProcessGroup as jest.Mock).mockRejectedValue(error);

      const { result, rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: false } }
      );

      rerender({ showConfigurationSlider: true });

      await waitFor(() => {
        expect(console.error).toHaveBeenCalledWith('Failed to load process group configuration:', error);
      });
    });

    it('should not load when slider is closed', () => {
      const { rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: false } }
      );

      rerender({ showConfigurationSlider: false });

      expect(nifiApiService.getProcessGroup).not.toHaveBeenCalled();
    });

    it('should set initialValues to null when slider closes', async () => {
      const mockProcessGroup = {
        component: {
          name: 'Loaded Name',
          comments: 'Loaded comments',
        },
      };

      (nifiApiService.getProcessGroup as jest.Mock).mockResolvedValue(mockProcessGroup);

      const { result, rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: true } }
      );

      await waitFor(() => {
        expect(result.current.initialValues).not.toBeNull();
      });

      rerender({ showConfigurationSlider: false });

      await waitFor(() => {
        expect(result.current.initialValues).toBeNull();
      });
    });
  });

  describe('Component handlers', () => {
    it('should return process group handlers when isProcessor is false', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        false,
        mockOnConfigure,
        mockSetShowConfigurationSlider
      ));

      expect(result.current.componentHandlers).toHaveProperty('triggerConfigure');
      expect(result.current.componentHandlers).toHaveProperty('configure');
    });

    it('should return processor handlers when isProcessor is true', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        true,
        mockOnConfigure,
        mockSetShowConfigurationSlider
      ));

      expect(result.current.componentHandlers).toHaveProperty('triggerConfigure');
      expect(result.current.componentHandlers).toHaveProperty('configure');
    });

    it('should open configuration panel when triggerConfigure is called for process group', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        false,
        mockOnConfigure,
        mockSetShowConfigurationSlider
      ));

      act(() => {
        result.current.componentHandlers.triggerConfigure();
      });

      expect(mockSetShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(mockOnConfigure).toHaveBeenCalled();
    });
  });

  describe('Trigger configure effect', () => {
    it('should initialize trigger ref on first render', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        true,
        1,
        defaultProps.isProcessor,
        mockOnConfigure,
        mockSetShowConfigurationSlider
      ));

      // Should not trigger on first render
      expect(mockSetShowConfigurationSlider).not.toHaveBeenCalled();
    });

    it('should trigger configure when triggerConfigure increases and isSelected is true', () => {
      const { rerender } = renderHook(
        ({ triggerConfigure, isSelected }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          defaultProps.showConfigurationSlider,
          isSelected,
          triggerConfigure,
          false,
          mockOnConfigure,
          mockSetShowConfigurationSlider
        ),
        { initialProps: { triggerConfigure: 1, isSelected: true } }
      );

      rerender({ triggerConfigure: 2, isSelected: true });

      expect(mockSetShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(mockOnConfigure).toHaveBeenCalled();
    });

    it('should not trigger configure when triggerConfigure increases but isSelected is false', () => {
      const { rerender } = renderHook(
        ({ triggerConfigure, isSelected }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          defaultProps.showConfigurationSlider,
          isSelected,
          triggerConfigure,
          false,
          mockOnConfigure,
          mockSetShowConfigurationSlider
        ),
        { initialProps: { triggerConfigure: 1, isSelected: false } }
      );

      rerender({ triggerConfigure: 2, isSelected: false });

      expect(mockSetShowConfigurationSlider).not.toHaveBeenCalled();
    });

    it('should reset trigger ref when triggerConfigure becomes undefined', () => {
      const { rerender } = renderHook(
        ({ triggerConfigure }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          defaultProps.showConfigurationSlider,
          defaultProps.isSelected,
          triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { triggerConfigure: 1 } }
      );

      rerender({ triggerConfigure: undefined });

      // Should reset internal refs
      rerender({ triggerConfigure: 1 });

      // Should initialize again
      expect(mockSetShowConfigurationSlider).not.toHaveBeenCalled();
    });
  });

  describe('Value change detection', () => {
    it('should detect when values have changed', async () => {
      const mockProcessGroup = {
        component: {
          name: 'Original Name',
          comments: 'Original comments',
          executionEngine: 'STANDARD',
          flowfileConcurrency: 'UNBOUNDED',
          defaultFlowFileExpiration: '5 Sec',
          defaultBackPressureObjectThreshold: 15000,
          parameterContext: { id: 'param-context-1' },
        },
      };

      (nifiApiService.getProcessGroup as jest.Mock).mockResolvedValue(mockProcessGroup);

      const { result, rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: false } }
      );

      rerender({ showConfigurationSlider: true });

      await waitFor(() => {
        expect(result.current.initialValues).not.toBeNull();
      });

      // Change a value
      act(() => {
        result.current.setConfigName('Changed Name');
      });

      expect(result.current.isApplyDisabled).toBe(false);
    });

    it('should detect when mandatory fields are not filled', () => {
      const { result } = renderHook(() => useProcessGroupBox(
        defaultProps.id,
        defaultProps.name,
        defaultProps.showConfigurationSlider,
        defaultProps.isSelected,
        defaultProps.triggerConfigure,
        defaultProps.isProcessor
      ));

      // Empty configName
      act(() => {
        result.current.setConfigName('');
      });

      expect(result.current.isApplyDisabled).toBe(true);
    });

    it('should enable apply when all mandatory fields are filled and values changed', async () => {
      const mockProcessGroup = {
        component: {
          name: 'Original Name',
          comments: 'Original comments',
          executionEngine: 'STANDARD',
          flowfileConcurrency: 'UNBOUNDED',
          defaultFlowFileExpiration: '5 Sec',
          defaultBackPressureObjectThreshold: 15000,
          parameterContext: { id: 'param-context-1' },
        },
      };

      (nifiApiService.getProcessGroup as jest.Mock).mockResolvedValue(mockProcessGroup);

      const { result, rerender } = renderHook(
        ({ showConfigurationSlider }) => useProcessGroupBox(
          defaultProps.id,
          defaultProps.name,
          showConfigurationSlider,
          defaultProps.isSelected,
          defaultProps.triggerConfigure,
          defaultProps.isProcessor
        ),
        { initialProps: { showConfigurationSlider: false } }
      );

      rerender({ showConfigurationSlider: true });

      await waitFor(() => {
        expect(result.current.initialValues).not.toBeNull();
      });

      // Change a value
      act(() => {
        result.current.setConfigName('Changed Name');
      });

      expect(result.current.isApplyDisabled).toBe(false);
    });
  });
});


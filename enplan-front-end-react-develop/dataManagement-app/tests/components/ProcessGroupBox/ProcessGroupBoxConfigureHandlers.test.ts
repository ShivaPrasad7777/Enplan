import {
  handleProcessorConfigure,
  handleProcessGroupConfigure,
  createProcessorConfigureHandler,
  createProcessGroupConfigureHandler,
  ProcessorConfigureSetters,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigureHandlers';
import { loadProcessorConfiguration } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigHelpers';
import { loadAndApplyProcessorConfig } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigLoader';
import { logProcessorConfigError } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxErrorUtils';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigHelpers');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigLoader');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxErrorUtils');

describe('ProcessGroupBoxConfigureHandlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('handleProcessorConfigure', () => {
    const mockSetters: ProcessorConfigureSetters = {
      setShowConfigurationSlider: jest.fn(),
      setProcessor: jest.fn(),
      setProcessorHistory: jest.fn(),
      setProcessorConfig: jest.fn(),
      setPropertyData: jest.fn(),
      setRelationshipConfig: jest.fn(),
      setSchedulingStrategy: jest.fn(),
      setExecutionEngine: jest.fn(),
      setFlowFileConcurrency: jest.fn(),
      setDefaultFlowFileExpiration: jest.fn(),
      setDefaultBackPressureObjectThreshold: jest.fn(),
      setComments: jest.fn(),
      setPenaltyDuration: jest.fn(),
      setYieldDuration: jest.fn(),
      setBulletinLevel: jest.fn(),
      setConcurrentTasks: jest.fn(),
      setRunSchedule: jest.fn(),
      setExecution: jest.fn(),
      setParameterContext: jest.fn(),
      setApplyRecursively: jest.fn(),
      onConfigure: jest.fn(),
    };

    it('should successfully configure processor', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: { id: 'history-1' },
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorConfigure(processorId, name, mockSetters);

      expect(console.log).toHaveBeenCalledWith(
        `[Processor Configure] Fetching processor details and history for processor ID: ${processorId}`
      );
      expect(loadProcessorConfiguration).toHaveBeenCalledWith(processorId);
      expect(loadAndApplyProcessorConfig).toHaveBeenCalledWith(
        processorId,
        name,
        mockSetters,
        'Processor Configure'
      );
      expect(mockSetters.setShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(mockSetters.onConfigure).toHaveBeenCalled();
    });

    it('should throw error for invalid processor ID', async () => {
      const invalidId = '';
      const name = 'Test Processor';

      await expect(
        handleProcessorConfigure(invalidId, name, mockSetters)
      ).rejects.toThrow('Invalid processor ID');

      expect(console.error).toHaveBeenCalledWith(
        '[Processor Configure] Invalid processor ID:',
        invalidId
      );
      expect(loadProcessorConfiguration).not.toHaveBeenCalled();
    });

    it('should throw error for null processor ID', async () => {
      const invalidId = null as any;
      const name = 'Test Processor';

      await expect(
        handleProcessorConfigure(invalidId, name, mockSetters)
      ).rejects.toThrow('Invalid processor ID');
    });

    it('should throw error for non-string processor ID', async () => {
      const invalidId = 123 as any;
      const name = 'Test Processor';

      await expect(
        handleProcessorConfigure(invalidId, name, mockSetters)
      ).rejects.toThrow('Invalid processor ID');
    });

    it('should open slider even when API calls fail', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      const error = new Error('API Error');
      (loadProcessorConfiguration as jest.Mock).mockRejectedValue(error);

      await handleProcessorConfigure(processorId, name, mockSetters);

      expect(logProcessorConfigError).toHaveBeenCalledWith('Processor Configure', error);
      expect(mockSetters.setShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(mockSetters.onConfigure).toHaveBeenCalled();
    });

    it('should handle missing onConfigure callback', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      const settersWithoutCallback = { ...mockSetters, onConfigure: undefined };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: { id: 'history-1' },
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorConfigure(processorId, name, settersWithoutCallback);

      expect(mockSetters.setShowConfigurationSlider).toHaveBeenCalledWith(true);
      // onConfigure should not throw if undefined
    });

    it('should log processor ID type and length', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: { id: 'history-1' },
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorConfigure(processorId, name, mockSetters);

      expect(console.log).toHaveBeenCalledWith(
        `[Processor Configure] Processor ID type: ${typeof processorId}, length: ${processorId.length}`
      );
    });

    it('should call both APIs in parallel', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: { id: 'history-1' },
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorConfigure(processorId, name, mockSetters);

      expect(console.log).toHaveBeenCalledWith(
        '[Processor Configure] Calling getProcessor and getProcessorHistory APIs...'
      );
    });

    it('should log processor history when received', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      const mockHistory = { id: 'history-1', timestamp: '2024-01-01' };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: mockHistory,
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      await handleProcessorConfigure(processorId, name, mockSetters);

      expect(console.log).toHaveBeenCalledWith(
        '[Processor Configure] Processor history received:',
        mockHistory
      );
    });
  });

  describe('handleProcessGroupConfigure', () => {
    const mockSetShowConfigurationSlider = jest.fn();
    const mockOnConfigure = jest.fn();

    it('should open configuration panel', () => {
      handleProcessGroupConfigure(
        mockSetShowConfigurationSlider,
        mockOnConfigure,
        'parent-id',
        'selected-id',
        true,
        false,
        'process-group-id'
      );

      expect(console.log).toHaveBeenCalledWith(
        '[Process Group Configure] Opening configuration panel',
        {
          parentGroupId: 'parent-id',
          selectedBoxId: 'selected-id',
          isSelected: true,
          isInsideProcessGroupViewingProcessors: false,
          processGroupId: 'process-group-id',
        }
      );
      expect(mockSetShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(mockOnConfigure).toHaveBeenCalled();
    });

    it('should handle missing onConfigure callback', () => {
      handleProcessGroupConfigure(mockSetShowConfigurationSlider, undefined);

      expect(mockSetShowConfigurationSlider).toHaveBeenCalledWith(true);
      // Should not throw if onConfigure is undefined
    });

    it('should handle all optional parameters', () => {
      handleProcessGroupConfigure(
        mockSetShowConfigurationSlider,
        mockOnConfigure,
        'parent-id',
        'selected-id',
        true,
        false,
        'process-group-id'
      );

      expect(mockSetShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(mockOnConfigure).toHaveBeenCalled();
    });

    it('should log context information', () => {
      handleProcessGroupConfigure(
        mockSetShowConfigurationSlider,
        mockOnConfigure,
        'parent-id',
        'selected-id',
        true,
        false,
        'process-group-id'
      );

      expect(console.log).toHaveBeenCalledWith(
        '[Process Group Configure] Opening configuration panel',
        expect.objectContaining({
          parentGroupId: 'parent-id',
          selectedBoxId: 'selected-id',
          isSelected: true,
          isInsideProcessGroupViewingProcessors: false,
          processGroupId: 'process-group-id',
        })
      );
    });
  });

  describe('createProcessorConfigureHandler', () => {
    const mockProcessorConfigSetters = {
      setProcessor: jest.fn(),
      setProcessorHistory: jest.fn(),
      setProcessorConfig: jest.fn(),
      setPropertyData: jest.fn(),
      setRelationshipConfig: jest.fn(),
      setSchedulingStrategy: jest.fn(),
      setExecutionEngine: jest.fn(),
      setFlowFileConcurrency: jest.fn(),
      setDefaultFlowFileExpiration: jest.fn(),
      setDefaultBackPressureObjectThreshold: jest.fn(),
      setComments: jest.fn(),
      setPenaltyDuration: jest.fn(),
      setYieldDuration: jest.fn(),
      setBulletinLevel: jest.fn(),
      setConcurrentTasks: jest.fn(),
      setRunSchedule: jest.fn(),
      setExecution: jest.fn(),
      setParameterContext: jest.fn(),
      setApplyRecursively: jest.fn(),
    };

    const mockState = {
      setShowConfigurationSlider: jest.fn(),
    };

    it('should create handler that calls handleProcessorConfigure', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';
      const onConfigure = jest.fn();

      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: { id: 'history-1' },
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      const handler = createProcessorConfigureHandler(
        processorId,
        name,
        mockProcessorConfigSetters,
        mockState,
        onConfigure
      );

      await handler();

      expect(loadProcessorConfiguration).toHaveBeenCalledWith(processorId);
      expect(mockState.setShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(onConfigure).toHaveBeenCalled();
    });

    it('should handle missing onConfigure in created handler', async () => {
      const processorId = 'processor-123';
      const name = 'Test Processor';

      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorHistory: { id: 'history-1' },
      });
      (loadAndApplyProcessorConfig as jest.Mock).mockResolvedValue(undefined);

      const handler = createProcessorConfigureHandler(
        processorId,
        name,
        mockProcessorConfigSetters,
        mockState,
        undefined
      );

      await handler();

      expect(mockState.setShowConfigurationSlider).toHaveBeenCalledWith(true);
    });
  });

  describe('createProcessGroupConfigureHandler', () => {
    const mockState = {
      setShowConfigurationSlider: jest.fn(),
    };

    it('should create handler that calls handleProcessGroupConfigure', () => {
      const onConfigure = jest.fn();
      const parentGroupId = 'parent-id';
      const selectedBoxId = 'selected-id';
      const isSelected = true;
      const isInsideProcessGroupViewingProcessors = false;
      const processGroupId = 'process-group-id';

      const handler = createProcessGroupConfigureHandler(
        mockState,
        onConfigure,
        parentGroupId,
        selectedBoxId,
        isSelected,
        isInsideProcessGroupViewingProcessors,
        processGroupId
      );

      handler();

      expect(mockState.setShowConfigurationSlider).toHaveBeenCalledWith(true);
      expect(onConfigure).toHaveBeenCalled();
    });

    it('should handle missing onConfigure in created handler', () => {
      const handler = createProcessGroupConfigureHandler(mockState, undefined);

      handler();

      expect(mockState.setShowConfigurationSlider).toHaveBeenCalledWith(true);
    });

    it('should pass all parameters to handleProcessGroupConfigure', () => {
      const onConfigure = jest.fn();
      const parentGroupId = 'parent-id';
      const selectedBoxId = 'selected-id';
      const isSelected = true;
      const isInsideProcessGroupViewingProcessors = false;
      const processGroupId = 'process-group-id';

      const handler = createProcessGroupConfigureHandler(
        mockState,
        onConfigure,
        parentGroupId,
        selectedBoxId,
        isSelected,
        isInsideProcessGroupViewingProcessors,
        processGroupId
      );

      handler();

      expect(console.log).toHaveBeenCalledWith(
        '[Process Group Configure] Opening configuration panel',
        {
          parentGroupId,
          selectedBoxId,
          isSelected,
          isInsideProcessGroupViewingProcessors,
          processGroupId,
        }
      );
    });
  });
});


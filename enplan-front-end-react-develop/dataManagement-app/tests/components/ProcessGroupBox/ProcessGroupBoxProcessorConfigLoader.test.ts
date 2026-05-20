import {
  loadAndApplyProcessorConfig,
  ProcessorConfigSetters,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigLoader';
import { mapSchedulingStrategyFromAPI, mapExecutionNodeFromAPI, mapBulletinLevelFromAPI } from '../../../src/components/ProcessGroupBox/processorConfigUtils';
import { extractProcessorProperties, createInitialValuesFromProcessorConfig, loadProcessorConfiguration } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigHelpers';
import { logProcessorConfigError } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxErrorUtils';

jest.mock('../../../src/components/ProcessGroupBox/processorConfigUtils');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigHelpers');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxErrorUtils');

describe('ProcessGroupBoxProcessorConfigLoader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loadAndApplyProcessorConfig', () => {
    const mockSetters: ProcessorConfigSetters = {
      setConfigName: jest.fn(),
      setComments: jest.fn(),
      setSchedulingStrategy: jest.fn(),
      setConcurrentTasks: jest.fn(),
      setRunSchedule: jest.fn(),
      setExecution: jest.fn(),
      setBulletinLevel: jest.fn(),
      setSuccessTerminate: jest.fn(),
      setSuccessRetry: jest.fn(),
      setProperties: jest.fn(),
      setInitialValues: jest.fn(),
    };

    it('should load and apply processor configuration successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: {
            comments: 'Test comment',
            schedulingStrategy: 'TIMER_DRIVEN',
            concurrentlySchedulableTaskCount: 2,
            schedulingPeriod: '1 sec',
            executionNode: 'PRIMARY',
            bulletinLevel: 'WARN',
            autoTerminatedRelationships: ['success'],
            retriedRelationships: ['failure'],
          },
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (mapSchedulingStrategyFromAPI as jest.Mock).mockReturnValue('Timer driven');
      (mapExecutionNodeFromAPI as jest.Mock).mockReturnValue('All nodes');
      (mapBulletinLevelFromAPI as jest.Mock).mockReturnValue('WARN');
      (extractProcessorProperties as jest.Mock).mockReturnValue({ prop1: 'value1' });
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({
        configName: 'Test Processor',
      });

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);

      expect(consoleLogSpy).toHaveBeenCalledWith('[Processor Configuration] Loading processor configuration for:', 'processor-id');
      expect(mockSetters.setConfigName).toHaveBeenCalledWith('Test Processor');
      expect(mockSetters.setComments).toHaveBeenCalledWith('Test comment');
      expect(mockSetters.setSchedulingStrategy).toHaveBeenCalledWith('Timer driven');
      expect(mockSetters.setConcurrentTasks).toHaveBeenCalledWith('2');
      expect(mockSetters.setRunSchedule).toHaveBeenCalledWith('1 sec');
      expect(mockSetters.setExecution).toHaveBeenCalledWith('All nodes');
      expect(mockSetters.setBulletinLevel).toHaveBeenCalledWith('WARN');
      expect(mockSetters.setSuccessTerminate).toHaveBeenCalledWith(true);
      expect(mockSetters.setSuccessRetry).toHaveBeenCalledWith(false);
      expect(mockSetters.setProperties).toHaveBeenCalledWith({ prop1: 'value1' });
      expect(mockSetters.setInitialValues).toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should handle missing component name', async () => {
      const mockProcessorDetails = {
        component: {
          config: {},
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);

      expect(mockSetters.setConfigName).not.toHaveBeenCalled();
    });

    it('should handle empty comments', async () => {
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: {
            comments: null,
          },
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);

      expect(mockSetters.setComments).toHaveBeenCalledWith('');
    });

    it('should handle missing config fields', async () => {
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: {},
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);

      expect(mockSetters.setSchedulingStrategy).not.toHaveBeenCalled();
      expect(mockSetters.setConcurrentTasks).not.toHaveBeenCalled();
    });

    it('should handle undefined relationships array', async () => {
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: {},
          relationships: undefined
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);
      expect(mockSetters.setRelationshipsTerminate).toHaveBeenCalledWith({});
      expect(mockSetters.setRelationshipsRetry).toHaveBeenCalledWith({});
    });

    it('should handle empty relationships array', async () => {
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: {},
          relationships: []
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);
      expect(mockSetters.setRelationshipsTerminate).toHaveBeenCalledWith({});
      expect(mockSetters.setRelationshipsRetry).toHaveBeenCalledWith({});
    });

    it('should handle undefined config', async () => {
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: undefined
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters);
      expect(mockSetters.setProperties).toHaveBeenCalledWith({});
      expect(mockSetters.setInitialValues).toHaveBeenCalled();
    });

    it('should handle error and log it', async () => {
      const error = new Error('Load failed');
      (loadProcessorConfiguration as jest.Mock).mockRejectedValue(error);

      await expect(
        loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters)
      ).rejects.toThrow('Load failed');

      expect(logProcessorConfigError).toHaveBeenCalledWith('Processor Configuration', error);
    });

    it('should use custom context in logs', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockProcessorDetails = {
        component: {
          name: 'Test Processor',
          config: {},
        },
      };
      (loadProcessorConfiguration as jest.Mock).mockResolvedValue({
        processorDetails: mockProcessorDetails,
      });
      (extractProcessorProperties as jest.Mock).mockReturnValue({});
      (createInitialValuesFromProcessorConfig as jest.Mock).mockReturnValue({});

      await loadAndApplyProcessorConfig('processor-id', 'Test Processor', mockSetters, 'Custom Context');

      expect(consoleLogSpy).toHaveBeenCalledWith('[Custom Context] Loading processor configuration for:', 'processor-id');

      consoleLogSpy.mockRestore();
    });
  });
});


import {
  createConfigSettersMemo,
  createProcessorSettersMemo,
  createProcessorConfigSettersMemo,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxMemoHelpers';
import { ConfigurationHandlers } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';
import { ProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';
import { createConfigSetters } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigSetters';
import { createProcessorConfigSetters } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigSetters';
import { createProcessorSetters } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorSetters';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigSetters');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigSetters');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorSetters');

describe('ProcessGroupBoxMemoHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createConfigSettersMemo', () => {
    it('should create config setters from configuration', () => {
      const mockConfigSetters = { setConfigName: jest.fn() };
      (createConfigSetters as jest.Mock).mockReturnValue(mockConfigSetters);
      const configuration: Partial<ConfigurationHandlers> = {
        setConfigName: jest.fn(),
      };

      const result = createConfigSettersMemo(configuration as ConfigurationHandlers);

      expect(createConfigSetters).toHaveBeenCalledWith(configuration);
      expect(result).toBe(mockConfigSetters);
    });
  });

  describe('createProcessorSettersMemo', () => {
    it('should create processor setters from state', () => {
      const mockProcessorSetters = { setSchedulingStrategy: jest.fn() };
      (createProcessorSetters as jest.Mock).mockReturnValue(mockProcessorSetters);
      const state: Partial<ProcessGroupBoxState> = {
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

      const result = createProcessorSettersMemo(state as ProcessGroupBoxState);

      expect(createProcessorSetters).toHaveBeenCalledWith({
        setSchedulingStrategy: state.setSchedulingStrategy,
        setConcurrentTasks: state.setConcurrentTasks,
        setRunSchedule: state.setRunSchedule,
        setExecution: state.setExecution,
        setBulletinLevel: state.setBulletinLevel,
        setSuccessTerminate: state.setSuccessTerminate,
        setSuccessRetry: state.setSuccessRetry,
        setProperties: state.setProperties,
        setInitialValues: state.setInitialValues,
      });
      expect(result).toBe(mockProcessorSetters);
    });
  });

  describe('createProcessorConfigSettersMemo', () => {
    it('should create processor config setters from configuration and processor setters', () => {
      const mockProcessorConfigSetters = { setConfigName: jest.fn() };
      (createProcessorConfigSetters as jest.Mock).mockReturnValue(mockProcessorConfigSetters);
      const configuration: Partial<ConfigurationHandlers> = {
        setConfigName: jest.fn(),
      };
      const processorSetters = { setSchedulingStrategy: jest.fn() };

      const result = createProcessorConfigSettersMemo(configuration as ConfigurationHandlers, processorSetters);

      expect(createProcessorConfigSetters).toHaveBeenCalledWith(configuration, processorSetters);
      expect(result).toBe(mockProcessorConfigSetters);
    });
  });
});


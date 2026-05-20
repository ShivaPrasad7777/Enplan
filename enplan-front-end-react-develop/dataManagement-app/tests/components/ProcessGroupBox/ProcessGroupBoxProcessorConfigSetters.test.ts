import {
  createProcessorConfigSetters,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigSetters';
import { ConfigurationHandlers } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';

describe('ProcessGroupBoxProcessorConfigSetters', () => {
  describe('createProcessorConfigSetters', () => {
    it('should create processor config setters from configuration and setters', () => {
      const configuration: Partial<ConfigurationHandlers> = {
        setConfigName: jest.fn(),
        setComments: jest.fn(),
      };
      const setters = {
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

      const result = createProcessorConfigSetters(configuration as ConfigurationHandlers, setters);

      expect(result.setConfigName).toBe(configuration.setConfigName);
      expect(result.setComments).toBe(configuration.setComments);
      expect(result.setSchedulingStrategy).toBe(setters.setSchedulingStrategy);
      expect(result.setConcurrentTasks).toBe(setters.setConcurrentTasks);
      expect(result.setRunSchedule).toBe(setters.setRunSchedule);
      expect(result.setExecution).toBe(setters.setExecution);
      expect(result.setBulletinLevel).toBe(setters.setBulletinLevel);
      expect(result.setSuccessTerminate).toBe(setters.setSuccessTerminate);
      expect(result.setSuccessRetry).toBe(setters.setSuccessRetry);
      expect(result.setProperties).toBe(setters.setProperties);
      expect(result.setInitialValues).toBe(setters.setInitialValues);
    });
  });
});


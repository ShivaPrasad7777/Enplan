import {
  createProcessorSetters,
  ProcessorSetters,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorSetters';

describe('ProcessGroupBoxProcessorSetters', () => {
  describe('createProcessorSetters', () => {
    it('should return the same setters object', () => {
      const setters: ProcessorSetters = {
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

      const result = createProcessorSetters(setters);

      expect(result).toBe(setters);
      expect(result.setSchedulingStrategy).toBe(setters.setSchedulingStrategy);
      expect(result.setConcurrentTasks).toBe(setters.setConcurrentTasks);
    });
  });
});


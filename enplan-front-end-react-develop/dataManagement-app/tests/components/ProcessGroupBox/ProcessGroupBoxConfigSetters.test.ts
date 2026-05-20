import {
  createConfigSetters,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigSetters';
import { ConfigurationHandlers } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';

describe('ProcessGroupBoxConfigSetters', () => {
  describe('createConfigSetters', () => {
    it('should create config setters from configuration handlers', () => {
      const configuration: ConfigurationHandlers = {
        configName: 'test-name',
        setConfigName: jest.fn(),
        parameterContext: 'param',
        setParameterContext: jest.fn(),
        applyRecursively: false,
        setApplyRecursively: jest.fn(),
        executionEngine: 'Inherited',
        setExecutionEngine: jest.fn(),
        flowFileConcurrency: 'Single Batch Per Node',
        setFlowFileConcurrency: jest.fn(),
        defaultFlowFileExpiration: '0 Sec',
        setDefaultFlowFileExpiration: jest.fn(),
        defaultBackPressureObjectThreshold: '10000',
        setDefaultBackPressureObjectThreshold: jest.fn(),
        comments: '',
        setComments: jest.fn(),
      };

      const result = createConfigSetters(configuration);

      expect(result.setConfigName).toBe(configuration.setConfigName);
      expect(result.setParameterContext).toBe(configuration.setParameterContext);
      expect(result.setApplyRecursively).toBe(configuration.setApplyRecursively);
      expect(result.setExecutionEngine).toBe(configuration.setExecutionEngine);
      expect(result.setFlowFileConcurrency).toBe(configuration.setFlowFileConcurrency);
      expect(result.setDefaultFlowFileExpiration).toBe(configuration.setDefaultFlowFileExpiration);
      expect(result.setDefaultBackPressureObjectThreshold).toBe(configuration.setDefaultBackPressureObjectThreshold);
      expect(result.setComments).toBe(configuration.setComments);
    });
  });
});


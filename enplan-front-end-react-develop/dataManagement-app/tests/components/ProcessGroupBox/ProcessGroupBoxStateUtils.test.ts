import {
  getDefaultConfigState,
  resetConfigState,
  createConfigNameUpdateEffect,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxStateUtils';

describe('ProcessGroupBoxStateUtils', () => {
  describe('getDefaultConfigState', () => {
    it('should return default config state with name', () => {
      const result = getDefaultConfigState('Test Group');

      expect(result).toEqual({
        configName: 'Test Group',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '0 Sec',
        defaultBackPressureObjectThreshold: '10000',
        comments: '',
        configTabValue: 0,
      });
    });
  });

  describe('resetConfigState', () => {
    it('should reset all config setters to default values', () => {
      const setters = {
        setConfigTabValue: jest.fn(),
        setConfigName: jest.fn(),
        setParameterContext: jest.fn(),
        setApplyRecursively: jest.fn(),
        setExecutionEngine: jest.fn(),
        setFlowFileConcurrency: jest.fn(),
        setDefaultFlowFileExpiration: jest.fn(),
        setDefaultBackPressureObjectThreshold: jest.fn(),
        setComments: jest.fn(),
      };

      resetConfigState('Test Group', setters);

      expect(setters.setConfigTabValue).toHaveBeenCalledWith(0);
      expect(setters.setConfigName).toHaveBeenCalledWith('Test Group');
      expect(setters.setParameterContext).toHaveBeenCalledWith('');
      expect(setters.setApplyRecursively).toHaveBeenCalledWith(false);
      expect(setters.setExecutionEngine).toHaveBeenCalledWith('Inherited');
      expect(setters.setFlowFileConcurrency).toHaveBeenCalledWith('Single Batch Per Node');
      expect(setters.setDefaultFlowFileExpiration).toHaveBeenCalledWith('0 Sec');
      expect(setters.setDefaultBackPressureObjectThreshold).toHaveBeenCalledWith('10000');
      expect(setters.setComments).toHaveBeenCalledWith('');
    });
  });

  describe('createConfigNameUpdateEffect', () => {
    it('should set config name when slider is open', () => {
      const setConfigName = jest.fn();

      createConfigNameUpdateEffect(true, 'New Name', setConfigName);

      expect(setConfigName).toHaveBeenCalledWith('New Name');
    });

    it('should not set config name when slider is closed', () => {
      const setConfigName = jest.fn();

      createConfigNameUpdateEffect(false, 'New Name', setConfigName);

      expect(setConfigName).not.toHaveBeenCalled();
    });
  });
});


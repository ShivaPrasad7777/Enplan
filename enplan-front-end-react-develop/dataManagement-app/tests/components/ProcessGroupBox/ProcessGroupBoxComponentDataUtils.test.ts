// Mock dependent utilities
jest.mock('../../../src/components/ProcessGroupBox/processGroupUtils', () => ({
  mapExecutionEngineFromAPI: jest.fn((v: any) => `mapped-${v}`),
  mapFlowFileConcurrencyFromAPI: jest.fn((v: any) => `concurrency-${v}`),
  loadParameterContext: jest.fn((v: any) => `param-${v}`),
}));

jest.mock('../../../src/components/ProcessGroupBox/processGroupConfigUtils', () => ({
  createInitialValuesFromComponent: jest.fn((component: any, name: string) => ({ initial: true, name })),
}));

import {
    clearEditingFlag,
    hasUserEdited,
    loadComponentDataIntoState,
    markUserHasEdited,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxComponentDataUtils';

import { createInitialValuesFromComponent } from '../../../src/components/ProcessGroupBox/processGroupConfigUtils';
import { loadParameterContext, mapExecutionEngineFromAPI, mapFlowFileConcurrencyFromAPI } from '../../../src/components/ProcessGroupBox/processGroupUtils';

describe('ProcessGroupBoxComponentDataUtils', () => {
  beforeEach(() => {
    // ensure clean flags between tests; fail test if clearing flags errors
    expect(() => clearEditingFlag('c1')).not.toThrow();
    expect(() => clearEditingFlag('id2')).not.toThrow();
    jest.clearAllMocks();
  });

  it('tracks user edit flags correctly', () => {
    expect(hasUserEdited('x')).toBe(false);
    markUserHasEdited('x');
    expect(hasUserEdited('x')).toBe(true);
    clearEditingFlag('x');
    expect(hasUserEdited('x')).toBe(false);
  });

  it('when user has edited it only sets initial values and skips other setters', () => {
    markUserHasEdited('c1');

    const setters: any = {
      setConfigName: jest.fn(),
      setComments: jest.fn(),
      setExecutionEngine: jest.fn(),
      setFlowFileConcurrency: jest.fn(),
      setDefaultFlowFileExpiration: jest.fn(),
      setDefaultBackPressureObjectThreshold: jest.fn(),
      setParameterContext: jest.fn(),
      setInitialValues: jest.fn(),
    };

    const component = { name: 'nameX' };

    loadComponentDataIntoState(component, 'compName', setters, 'c1');

    // Only initial values should be set
    expect(setters.setInitialValues).toHaveBeenCalledTimes(1);
    expect(createInitialValuesFromComponent).toHaveBeenCalledWith(component, 'compName');
    expect(setters.setConfigName).not.toHaveBeenCalled();
    expect(setters.setComments).not.toHaveBeenCalled();
  });

  it('loads component data into setters when user has not edited', () => {
    const setters: any = {
      setConfigName: jest.fn(),
      setComments: jest.fn(),
      setExecutionEngine: jest.fn(),
      setFlowFileConcurrency: jest.fn(),
      setDefaultFlowFileExpiration: jest.fn(),
      setDefaultBackPressureObjectThreshold: jest.fn(),
      setParameterContext: jest.fn(),
      setInitialValues: jest.fn(),
    };

    const component = {
      name: 'MyComp',
      comments: 'some comments',
      executionEngine: 'EE',
      flowfileConcurrency: 'FC',
      defaultFlowFileExpiration: '10 sec',
      defaultBackPressureObjectThreshold: 42,
      parameterContext: 'PC1',
    };

    loadComponentDataIntoState(component, 'MyCompKey', setters, 'id2');

    expect(setters.setConfigName).toHaveBeenCalledWith('MyComp');
    expect(setters.setComments).toHaveBeenCalledWith('some comments');
    expect(mapExecutionEngineFromAPI).toHaveBeenCalledWith('EE');
    expect(setters.setExecutionEngine).toHaveBeenCalledWith('mapped-EE');
    expect(mapFlowFileConcurrencyFromAPI).toHaveBeenCalledWith('FC');
    expect(setters.setFlowFileConcurrency).toHaveBeenCalledWith('concurrency-FC');
    expect(setters.setDefaultFlowFileExpiration).toHaveBeenCalledWith('10 sec');
    expect(setters.setDefaultBackPressureObjectThreshold).toHaveBeenCalledWith('42');
    expect(loadParameterContext).toHaveBeenCalledWith('PC1');
    expect(setters.setParameterContext).toHaveBeenCalledWith('param-PC1');
    expect(createInitialValuesFromComponent).toHaveBeenCalledWith(component, 'MyCompKey');
    expect(setters.setInitialValues).toHaveBeenCalledTimes(1);
  });
});

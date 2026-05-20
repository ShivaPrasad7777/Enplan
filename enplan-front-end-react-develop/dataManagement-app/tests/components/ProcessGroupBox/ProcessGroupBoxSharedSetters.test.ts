import { ProcessorSetters, ProcessorConfigSetters } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxSharedSetters';

describe('ProcessorSetters interface', () => {
  it('should allow setting all processor fields', () => {
    const setters: ProcessorSetters = {
      setSchedulingStrategy: jest.fn(),
      setConcurrentTasks: jest.fn(),
      setRunSchedule: jest.fn(),
      setExecution: jest.fn(),
      setBulletinLevel: jest.fn(),
      setSuccessTerminate: jest.fn(),
      setSuccessRetry: jest.fn(),
      setRelationshipsTerminate: jest.fn(),
      setRelationshipsRetry: jest.fn(),
      setProperties: jest.fn(),
      setInitialValues: jest.fn(),
    };

    setters.setSchedulingStrategy('Timer driven');
    setters.setConcurrentTasks('2');
    setters.setRunSchedule('1 sec');
    setters.setExecution('All nodes');
    setters.setBulletinLevel('WARN');
    setters.setSuccessTerminate(true);
    setters.setSuccessRetry(false);
    setters.setRelationshipsTerminate({ rel1: true });
    setters.setRelationshipsRetry({ rel2: false });
    setters.setProperties({ prop: 'val' });
    setters.setInitialValues({ some: 'value' });

    expect(setters.setSchedulingStrategy).toHaveBeenCalledWith('Timer driven');
    expect(setters.setConcurrentTasks).toHaveBeenCalledWith('2');
    expect(setters.setRunSchedule).toHaveBeenCalledWith('1 sec');
    expect(setters.setExecution).toHaveBeenCalledWith('All nodes');
    expect(setters.setBulletinLevel).toHaveBeenCalledWith('WARN');
    expect(setters.setSuccessTerminate).toHaveBeenCalledWith(true);
    expect(setters.setSuccessRetry).toHaveBeenCalledWith(false);
    expect(setters.setRelationshipsTerminate).toHaveBeenCalledWith({ rel1: true });
    expect(setters.setRelationshipsRetry).toHaveBeenCalledWith({ rel2: false });
    expect(setters.setProperties).toHaveBeenCalledWith({ prop: 'val' });
    expect(setters.setInitialValues).toHaveBeenCalledWith({ some: 'value' });
  });
});

describe('ProcessorConfigSetters interface', () => {
  it('should allow setting configName and comments in addition to ProcessorSetters', () => {
    const setters: ProcessorConfigSetters = {
      setSchedulingStrategy: jest.fn(),
      setConcurrentTasks: jest.fn(),
      setRunSchedule: jest.fn(),
      setExecution: jest.fn(),
      setBulletinLevel: jest.fn(),
      setSuccessTerminate: jest.fn(),
      setSuccessRetry: jest.fn(),
      setRelationshipsTerminate: jest.fn(),
      setRelationshipsRetry: jest.fn(),
      setProperties: jest.fn(),
      setInitialValues: jest.fn(),
      setConfigName: jest.fn(),
      setComments: jest.fn(),
    };

    setters.setConfigName('ConfigName');
    setters.setComments('Some comments');

    expect(setters.setConfigName).toHaveBeenCalledWith('ConfigName');
    expect(setters.setComments).toHaveBeenCalledWith('Some comments');
  });
});

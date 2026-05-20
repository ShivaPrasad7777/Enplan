import { renderHook, act } from '@testing-library/react';
import { useProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';
import {
  DEFAULT_PROCESSOR_SCHEDULING_STATE,
  DEFAULT_PROCESSOR_SETTINGS_STATE,
  DEFAULT_PROCESSOR_RELATIONSHIPS_STATE,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxDefaultState';

describe('useProcessGroupBoxState', () => {
  it('should initialize with default values when no initialDisabledState provided', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());

    // Delete warning state
    expect(result.current.showDeleteWarning).toBe(false);
    
    // Configuration state
    expect(result.current.showConfigurationSlider).toBe(false);
    expect(result.current.configTabValue).toBe(0);
    
    // Box state - defaults to false when not provided
    expect(result.current.isBoxDisabled).toBe(false);
    
    // Edit Parameter Panel state
    expect(result.current.showEditParameterPanel).toBe(false);
    expect(result.current.selectedProperty).toBeNull();
    expect(result.current.parameterName).toBe('');
    expect(result.current.parameterValue).toBe('');
    expect(result.current.setEmptyString).toBe(false);
    expect(result.current.sensitiveValue).toBe('No');
    expect(result.current.parameterDescription).toBe('');
    
    // Add Property Panel state
    expect(result.current.showAddPropertyPanel).toBe(false);
    expect(result.current.newPropertyName).toBe('');
    expect(result.current.newPropertySensitiveValue).toBe('No');
    
    // Value dropdown state
    expect(result.current.valueDropdownAnchor).toBeNull();
    expect(result.current.selectedValueProperty).toBeNull();
    expect(result.current.valueDropdownText).toBe('');
    expect(result.current.valueSetEmptyString).toBe(false);
    
    // Processor settings state
    expect(result.current.penaltyDuration).toBe(DEFAULT_PROCESSOR_SETTINGS_STATE.penaltyDuration);
    expect(result.current.yieldDuration).toBe(DEFAULT_PROCESSOR_SETTINGS_STATE.yieldDuration);
    expect(result.current.bulletinLevel).toBe(DEFAULT_PROCESSOR_SETTINGS_STATE.bulletinLevel);
    
    // Processor scheduling state
    expect(result.current.schedulingStrategy).toBe(DEFAULT_PROCESSOR_SCHEDULING_STATE.schedulingStrategy);
    expect(result.current.concurrentTasks).toBe(DEFAULT_PROCESSOR_SCHEDULING_STATE.concurrentTasks);
    expect(result.current.runSchedule).toBe(DEFAULT_PROCESSOR_SCHEDULING_STATE.runSchedule);
    expect(result.current.execution).toBe(DEFAULT_PROCESSOR_SCHEDULING_STATE.execution);
    
    // Processor relationships state
    expect(result.current.successTerminate).toBe(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.successTerminate);
    expect(result.current.successRetry).toBe(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.successRetry);
    
    // Status dropdown state
    expect(result.current.status).toBe('Disabled');
    
    // ID copy feedback state
    expect(result.current.idCopied).toBe(false);
    
    // Processor properties state
    expect(result.current.properties).toEqual({
      'Input Directory': '',
      'File Filter': '[^.].*',
      'Path Filter': '',
      'Batch Size': '10',
      'Keep Source File': 'False',
      'Recurse Subdirectories': 'True',
      'Polling Interval': '0 sec',
      'Ignore Hidden Files': 'True',
      'Minimum File Age': '0 sec',
      'Maximum File Age': '',
      'Minimum File Size': '0 B',
      'Maximum File Size': '',
    });
    
    // Verification state
    expect(result.current.isVerifying).toBe(false);
    expect(result.current.verificationResult).toBeNull();
    
    // Initial values state
    expect(result.current.initialValues).toBeNull();
    
    // Refs should be defined
    expect(result.current.headerRef).toBeDefined();
    expect(result.current.headerRef.current).toBeNull();
    expect(result.current.propertiesGridRef).toBeDefined();
    expect(result.current.propertiesGridRef.current).toBeNull();
  });

  it('should initialize with isBoxDisabled true when initialDisabledState is true', () => {
    const { result } = renderHook(() => useProcessGroupBoxState(true));
    
    expect(result.current.isBoxDisabled).toBe(true);
  });

  it('should update showDeleteWarning state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setShowDeleteWarning(true);
    });
    
    expect(result.current.showDeleteWarning).toBe(true);
  });

  it('should update showConfigurationSlider state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setShowConfigurationSlider(true);
    });
    
    expect(result.current.showConfigurationSlider).toBe(true);
  });

  it('should update configTabValue state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setConfigTabValue(2);
    });
    
    expect(result.current.configTabValue).toBe(2);
  });

  it('should update isBoxDisabled state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setIsBoxDisabled(true);
    });
    
    expect(result.current.isBoxDisabled).toBe(true);
  });

  it('should update edit parameter panel state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setShowEditParameterPanel(true);
      result.current.setSelectedProperty({ name: 'prop1', value: 'val1' });
      result.current.setParameterName('param1');
      result.current.setParameterValue('value1');
      result.current.setSetEmptyString(true);
      result.current.setSensitiveValue('Yes');
      result.current.setParameterDescription('description1');
    });
    
    expect(result.current.showEditParameterPanel).toBe(true);
    expect(result.current.selectedProperty).toEqual({ name: 'prop1', value: 'val1' });
    expect(result.current.parameterName).toBe('param1');
    expect(result.current.parameterValue).toBe('value1');
    expect(result.current.setEmptyString).toBe(true);
    expect(result.current.sensitiveValue).toBe('Yes');
    expect(result.current.parameterDescription).toBe('description1');
  });

  it('should update add property panel state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setShowAddPropertyPanel(true);
      result.current.setNewPropertyName('newProp');
      result.current.setNewPropertySensitiveValue('Yes');
    });
    
    expect(result.current.showAddPropertyPanel).toBe(true);
    expect(result.current.newPropertyName).toBe('newProp');
    expect(result.current.newPropertySensitiveValue).toBe('Yes');
  });

  it('should update value dropdown state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    const mockElement = document.createElement('div');
    
    act(() => {
      result.current.setValueDropdownAnchor(mockElement);
      result.current.setSelectedValueProperty({ name: 'prop2', value: 'val2' });
      result.current.setValueDropdownText('dropdown text');
      result.current.setValueSetEmptyString(true);
    });
    
    expect(result.current.valueDropdownAnchor).toBe(mockElement);
    expect(result.current.selectedValueProperty).toEqual({ name: 'prop2', value: 'val2' });
    expect(result.current.valueDropdownText).toBe('dropdown text');
    expect(result.current.valueSetEmptyString).toBe(true);
  });

  it('should update processor settings state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setPenaltyDuration('60 Sec');
      result.current.setYieldDuration('2 Sec');
      result.current.setBulletinLevel('ERROR');
    });
    
    expect(result.current.penaltyDuration).toBe('60 Sec');
    expect(result.current.yieldDuration).toBe('2 Sec');
    expect(result.current.bulletinLevel).toBe('ERROR');
  });

  it('should update processor scheduling state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setSchedulingStrategy('Cron driven');
      result.current.setConcurrentTasks('5');
      result.current.setRunSchedule('1 Min');
      result.current.setExecution('Primary node');
    });
    
    expect(result.current.schedulingStrategy).toBe('Cron driven');
    expect(result.current.concurrentTasks).toBe('5');
    expect(result.current.runSchedule).toBe('1 Min');
    expect(result.current.execution).toBe('Primary node');
  });

  it('should update processor relationships state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setSuccessTerminate(false);
      result.current.setSuccessRetry(false);
    });
    
    expect(result.current.successTerminate).toBe(false);
    expect(result.current.successRetry).toBe(false);
  });

  it('should update status state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setStatus('Enabled');
    });
    
    expect(result.current.status).toBe('Enabled');
  });

  it('should update idCopied state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setIdCopied(true);
    });
    
    expect(result.current.idCopied).toBe(true);
  });

  it('should update properties state with new object', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    const newProperties = { 'New Property': 'New Value' };
    
    act(() => {
      result.current.setProperties(newProperties);
    });
    
    expect(result.current.properties).toEqual(newProperties);
  });

  it('should update properties state with function updater', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setProperties((prev) => ({
        ...prev,
        'Batch Size': '20',
      }));
    });
    
    expect(result.current.properties['Batch Size']).toBe('20');
  });

  it('should update verification state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    const mockResult = { status: 'verified', details: 'test' };
    
    act(() => {
      result.current.setIsVerifying(true);
      result.current.setVerificationResult(mockResult);
    });
    
    expect(result.current.isVerifying).toBe(true);
    expect(result.current.verificationResult).toEqual(mockResult);
  });

  it('should update initial values state', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    const mockInitialValues = {
      configName: 'Test Config',
      parameterContext: 'Test Context',
      applyRecursively: true,
      executionEngine: 'Standard',
      flowFileConcurrency: 'Unbounded',
      defaultFlowFileExpiration: '10 Min',
      defaultBackPressureObjectThreshold: '20000',
      comments: 'Test comments',
      schedulingStrategy: 'Cron driven',
      concurrentTasks: '3',
      runSchedule: '5 Min',
      execution: 'All nodes',
      successTerminate: false,
      successRetry: false,
      bulletinLevel: 'INFO',
      properties: { 'Test Property': 'Test Value' },
    };
    
    act(() => {
      result.current.setInitialValues(mockInitialValues);
    });
    
    expect(result.current.initialValues).toEqual(mockInitialValues);
  });

  it('should maintain independent state across multiple hook instances', () => {
    const { result: result1 } = renderHook(() => useProcessGroupBoxState());
    const { result: result2 } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result1.current.setShowDeleteWarning(true);
      result2.current.setShowDeleteWarning(false);
    });
    
    expect(result1.current.showDeleteWarning).toBe(true);
    expect(result2.current.showDeleteWarning).toBe(false);
  });

  it('should handle null values for selectedProperty', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setSelectedProperty({ name: 'test', value: 'value' });
    });
    
    expect(result.current.selectedProperty).toEqual({ name: 'test', value: 'value' });
    
    act(() => {
      result.current.setSelectedProperty(null);
    });
    
    expect(result.current.selectedProperty).toBeNull();
  });

  it('should handle null values for selectedValueProperty', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    act(() => {
      result.current.setSelectedValueProperty({ name: 'test', value: 'value' });
    });
    
    expect(result.current.selectedValueProperty).toEqual({ name: 'test', value: 'value' });
    
    act(() => {
      result.current.setSelectedValueProperty(null);
    });
    
    expect(result.current.selectedValueProperty).toBeNull();
  });

  it('should handle null values for valueDropdownAnchor', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    const mockElement = document.createElement('button');
    
    act(() => {
      result.current.setValueDropdownAnchor(mockElement);
    });
    
    expect(result.current.valueDropdownAnchor).toBe(mockElement);
    
    act(() => {
      result.current.setValueDropdownAnchor(null);
    });
    
    expect(result.current.valueDropdownAnchor).toBeNull();
  });

  it('should return all required setters', () => {
    const { result } = renderHook(() => useProcessGroupBoxState());
    
    // Verify all setters are functions
    expect(typeof result.current.setShowDeleteWarning).toBe('function');
    expect(typeof result.current.setShowConfigurationSlider).toBe('function');
    expect(typeof result.current.setConfigTabValue).toBe('function');
    expect(typeof result.current.setIsBoxDisabled).toBe('function');
    expect(typeof result.current.setShowEditParameterPanel).toBe('function');
    expect(typeof result.current.setSelectedProperty).toBe('function');
    expect(typeof result.current.setParameterName).toBe('function');
    expect(typeof result.current.setParameterValue).toBe('function');
    expect(typeof result.current.setSetEmptyString).toBe('function');
    expect(typeof result.current.setSensitiveValue).toBe('function');
    expect(typeof result.current.setParameterDescription).toBe('function');
    expect(typeof result.current.setShowAddPropertyPanel).toBe('function');
    expect(typeof result.current.setNewPropertyName).toBe('function');
    expect(typeof result.current.setNewPropertySensitiveValue).toBe('function');
    expect(typeof result.current.setValueDropdownAnchor).toBe('function');
    expect(typeof result.current.setSelectedValueProperty).toBe('function');
    expect(typeof result.current.setValueDropdownText).toBe('function');
    expect(typeof result.current.setValueSetEmptyString).toBe('function');
    expect(typeof result.current.setPenaltyDuration).toBe('function');
    expect(typeof result.current.setYieldDuration).toBe('function');
    expect(typeof result.current.setBulletinLevel).toBe('function');
    expect(typeof result.current.setSchedulingStrategy).toBe('function');
    expect(typeof result.current.setConcurrentTasks).toBe('function');
    expect(typeof result.current.setRunSchedule).toBe('function');
    expect(typeof result.current.setExecution).toBe('function');
    expect(typeof result.current.setSuccessTerminate).toBe('function');
    expect(typeof result.current.setSuccessRetry).toBe('function');
    expect(typeof result.current.setStatus).toBe('function');
    expect(typeof result.current.setIdCopied).toBe('function');
    expect(typeof result.current.setProperties).toBe('function');
    expect(typeof result.current.setIsVerifying).toBe('function');
    expect(typeof result.current.setVerificationResult).toBe('function');
    expect(typeof result.current.setInitialValues).toBe('function');
  });
});

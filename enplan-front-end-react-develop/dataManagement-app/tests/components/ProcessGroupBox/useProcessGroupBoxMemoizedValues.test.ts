import { renderHook } from '@testing-library/react';
import { useProcessGroupBoxMemoizedValues } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxMemoizedValues';
import { ProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';
import { ConfigurationHandlers } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';
import { ProcessGroupBoxActionHandlers } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxActionHelpers';

// Mock all the helper functions
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxMemoHelpers', () => ({
  createConfigSettersMemo: jest.fn(() => ({})),
  createProcessorSettersMemo: jest.fn(() => ({})),
  createProcessorConfigSettersMemo: jest.fn(() => ({})),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxCallbackHelpers', () => ({
  createValueClickHandler: jest.fn(() => jest.fn()),
  createEditClickHandler: jest.fn(() => jest.fn()),
  createDeleteClickHandler: jest.fn(() => jest.fn()),
  createMenuClickHandler: jest.fn(() => jest.fn()),
  createConfigTabChangeHandler: jest.fn(() => jest.fn()),
  createVerificationHandler: jest.fn(() => jest.fn()),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxGridHelpers', () => ({
  createPropertiesRowData: jest.fn(() => []),
  createPropertiesColumnDefs: jest.fn(() => []),
  createPropertiesDefaultColDef: jest.fn(() => ({})),
  createPropertiesGridOptions: jest.fn(() => ({})),
  createCellRenderers: jest.fn(() => ({
    propertyCellRenderer: jest.fn(),
    valueCellRenderer: jest.fn(),
    actionsCellRenderer: jest.fn(),
  })),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxContextHelpers', () => ({
  createValuesChangedContext: jest.fn(() => ({})),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectHelpers', () => ({
  createConfigureHandler: jest.fn(() => jest.fn()),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxActionHelpers', () => ({
  createActionHandlers: jest.fn(() => ({})),
}));

describe('useProcessGroupBoxMemoizedValues', () => {
  const mockState: Partial<ProcessGroupBoxState> = {
    properties: {},
    setSchedulingStrategy: jest.fn(),
    setConcurrentTasks: jest.fn(),
    setRunSchedule: jest.fn(),
    setExecution: jest.fn(),
    setBulletinLevel: jest.fn(),
    setSuccessTerminate: jest.fn(),
    setSuccessRetry: jest.fn(),
    setProperties: jest.fn(),
    setInitialValues: jest.fn(),
    setConfigTabValue: jest.fn(),
    setIsVerifying: jest.fn(),
    setVerificationResult: jest.fn(),
  };

  const mockConfiguration: Partial<ConfigurationHandlers> = {
    configName: 'test-config',
    setConfigName: jest.fn(),
  };

  const mockContext = {
    state: mockState as ProcessGroupBoxState,
    configuration: mockConfiguration as ConfigurationHandlers,
    isProcessor: false,
    id: 'test-id',
    name: 'Test Name',
    onClick: jest.fn(),
    setAnchorEl: jest.fn(),
    onConfigure: jest.fn(),
  };

  const mockActionHandlers: ProcessGroupBoxActionHandlers = {
    handleCopyProcessGroup: jest.fn().mockResolvedValue(undefined),
    handleStartProcessGroup: jest.fn().mockResolvedValue(undefined),
    handleStopProcessGroup: jest.fn().mockResolvedValue(undefined),
    handleEnableProcessGroup: jest.fn().mockResolvedValue(undefined),
    handleDisableProcessGroup: jest.fn().mockResolvedValue(undefined),
    handleConfigure: jest.fn().mockResolvedValue(undefined),
  };

  it('should return all memoized values', () => {
    const { result } = renderHook(() =>
      useProcessGroupBoxMemoizedValues(mockContext, mockActionHandlers)
    );

    expect(result.current).toHaveProperty('cellRenderers');
    expect(result.current).toHaveProperty('propertiesRowData');
    expect(result.current).toHaveProperty('propertiesColumnDefs');
    expect(result.current).toHaveProperty('propertiesDefaultColDef');
    expect(result.current).toHaveProperty('propertiesGridOptions');
    expect(result.current).toHaveProperty('configSetters');
    expect(result.current).toHaveProperty('processorSetters');
    expect(result.current).toHaveProperty('processorConfigSettersMemo');
    expect(result.current).toHaveProperty('handleConfigure');
    expect(result.current).toHaveProperty('handleMenuClick');
    expect(result.current).toHaveProperty('handleConfigTabChange');
    expect(result.current).toHaveProperty('valuesChangedContext');
    expect(result.current).toHaveProperty('handleVerification');
    expect(result.current).toHaveProperty('actionHandlers');
    expect(result.current).toHaveProperty('handleValueClick');
    expect(result.current).toHaveProperty('handleEditClick');
    expect(result.current).toHaveProperty('handleDeleteClick');
  });

  it('should memoize values based on dependencies', () => {
    const { result, rerender } = renderHook(
      ({ context, handlers }) => useProcessGroupBoxMemoizedValues(context, handlers),
      {
        initialProps: { context: mockContext, handlers: mockActionHandlers },
      }
    );

    const firstResult = result.current;

    // Rerender with same props
    rerender({ context: mockContext, handlers: mockActionHandlers });
    expect(result.current).toBe(firstResult);

    // Rerender with different state
    const newContext = {
      ...mockContext,
      state: { ...mockState, properties: { newProp: 'value' } } as ProcessGroupBoxState,
    };
    rerender({ context: newContext, handlers: mockActionHandlers });
    // Properties should be recalculated
    expect(result.current.propertiesRowData).toBeDefined();
  });

  it('should handle processor context', () => {
    const processorContext = {
      ...mockContext,
      isProcessor: true,
    };

    const { result } = renderHook(() =>
      useProcessGroupBoxMemoizedValues(processorContext, mockActionHandlers)
    );

    expect(result.current).toBeDefined();
    expect(result.current.handleConfigure).toBeDefined();
  });

  it('should handle undefined onClick', () => {
    const contextWithoutOnClick = {
      ...mockContext,
      onClick: undefined,
    };

    const { result } = renderHook(() =>
      useProcessGroupBoxMemoizedValues(contextWithoutOnClick, mockActionHandlers)
    );

    expect(result.current.handleMenuClick).toBeDefined();
  });

  it('should handle undefined onConfigure', () => {
    const contextWithoutOnConfigure = {
      ...mockContext,
      onConfigure: undefined,
    };

    const { result } = renderHook(() =>
      useProcessGroupBoxMemoizedValues(contextWithoutOnConfigure, mockActionHandlers)
    );

    expect(result.current.handleConfigure).toBeDefined();
  });
});


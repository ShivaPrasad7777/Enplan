import { act, renderHook } from '@testing-library/react';
import { DEFAULT_CONFIG_FORM_STATE } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxDefaultState';
import { useProcessGroupBoxConfiguration } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';

// Mock nifiApiService and the effect util so we can assert behavior
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    updateProcessGroupConfiguration: jest.fn(),
  },
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils', () => ({
  markApplySuccessful: jest.fn(),
}));

const { nifiApiService } = require('../../../src/api/nifi/nifiApiService');
const { markApplySuccessful } = require('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils');

describe('useProcessGroupBoxConfiguration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with provided name and default values', () => {
    const { result } = renderHook(() =>
      useProcessGroupBoxConfiguration('My Group', jest.fn())
    );

    expect(result.current.configName).toBe('My Group');
    expect(result.current.parameterContext).toBe(DEFAULT_CONFIG_FORM_STATE.parameterContext);
    expect(result.current.applyRecursively).toBe(DEFAULT_CONFIG_FORM_STATE.applyRecursively);
    expect(result.current.executionEngine).toBe(DEFAULT_CONFIG_FORM_STATE.executionEngine);
    expect(result.current.flowFileConcurrency).toBe(DEFAULT_CONFIG_FORM_STATE.flowFileConcurrency);
    expect(result.current.defaultFlowFileExpiration).toBe(DEFAULT_CONFIG_FORM_STATE.defaultFlowFileExpiration);
    expect(result.current.defaultBackPressureObjectThreshold).toBe(DEFAULT_CONFIG_FORM_STATE.defaultBackPressureObjectThreshold);
    expect(result.current.comments).toBe(DEFAULT_CONFIG_FORM_STATE.comments);
  });

  it('handleConfigReset uses initialValues when provided', () => {
    const initial = {
      configName: 'Init Name',
      parameterContext: 'param-id',
      applyRecursively: true,
      executionEngine: 'SomeEngine',
      flowFileConcurrency: 'Concurrent',
      defaultFlowFileExpiration: '10 Sec',
      defaultBackPressureObjectThreshold: '5000',
      comments: 'note',
    };

    const { result } = renderHook(() =>
      useProcessGroupBoxConfiguration('My Group', jest.fn(), undefined, undefined, initial)
    );

    // mutate some values first to ensure reset actually changes them
    act(() => {
      result.current.setConfigName('Changed');
      result.current.setParameterContext('');
      result.current.setApplyRecursively(false);
    });

    act(() => {
      result.current.handleConfigReset();
    });

    expect(result.current.configName).toBe('Init Name');
    expect(result.current.parameterContext).toBe('param-id');
    expect(result.current.applyRecursively).toBe(true);
    expect(result.current.executionEngine).toBe('SomeEngine');
    expect(result.current.flowFileConcurrency).toBe('Concurrent');
    expect(result.current.defaultFlowFileExpiration).toBe('10 Sec');
    expect(result.current.defaultBackPressureObjectThreshold).toBe('5000');
    expect(result.current.comments).toBe('note');
  });

  it('handleConfigReset falls back to defaults when no initialValues', () => {
    const { result } = renderHook(() =>
      useProcessGroupBoxConfiguration('My Group', jest.fn(), undefined, undefined, null)
    );

    // change values
    act(() => {
      result.current.setConfigName('Changed');
      result.current.setApplyRecursively(true);
    });

    act(() => {
      result.current.handleConfigReset();
    });

    expect(result.current.configName).toBe('My Group');
    expect(result.current.parameterContext).toBe(DEFAULT_CONFIG_FORM_STATE.parameterContext);
    expect(result.current.applyRecursively).toBe(DEFAULT_CONFIG_FORM_STATE.applyRecursively);
  });

  it('handleConfigReset uses defaults when initialValues properties are undefined', () => {
    const initialEmpty = {} as any; // present but with undefined properties

    const { result } = renderHook(() =>
      useProcessGroupBoxConfiguration('My Group', jest.fn(), undefined, undefined, initialEmpty)
    );

    // change values to ensure reset has effect
    act(() => {
      result.current.setConfigName('Changed');
      result.current.setApplyRecursively(true);
      result.current.setExecutionEngine('Custom');
    });

    act(() => {
      result.current.handleConfigReset();
    });

    // When initialValues exists but properties are undefined, the ?? should fall back
    expect(result.current.configName).toBe('My Group');
    expect(result.current.parameterContext).toBe('');
    expect(result.current.applyRecursively).toBe(false);
    expect(result.current.executionEngine).toBe(DEFAULT_CONFIG_FORM_STATE.executionEngine);
  });

  it('handleConfigApply calls nifiApiService and handles success path', async () => {
    (nifiApiService.updateProcessGroupConfiguration as jest.Mock).mockResolvedValue({});

    const onCopy = jest.fn();
    const setShow = jest.fn();

    const { result } = renderHook(() =>
      useProcessGroupBoxConfiguration('My Group', jest.fn(), undefined, undefined, null)
    );

    // set some values to be sent
    act(() => {
      result.current.setConfigName('Sent Name');
      result.current.setParameterContext(''); // should become undefined in payload
      result.current.setApplyRecursively(true);
      result.current.setExecutionEngine('Inherited');
      result.current.setFlowFileConcurrency('Single Batch Per Node');
      result.current.setDefaultFlowFileExpiration('0 Sec');
      result.current.setDefaultBackPressureObjectThreshold('10000');
      result.current.setComments('c');
    });

    await act(async () => {
      await result.current.handleConfigApply('comp-1', onCopy, setShow);
    });

    expect(nifiApiService.updateProcessGroupConfiguration).toHaveBeenCalledTimes(1);
    const callArgs = (nifiApiService.updateProcessGroupConfiguration as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBe('comp-1');
    // payload should include name and parameterContextId undefined when empty
    expect(callArgs[1]).toMatchObject({
      name: 'Sent Name',
      parameterContextId: undefined,
      applyRecursively: true,
      comments: 'c',
    });

    expect(markApplySuccessful).toHaveBeenCalledWith('comp-1');
    expect(setShow).toHaveBeenCalledWith(false);
    expect(onCopy).toHaveBeenCalled();
  });

  it('handleConfigApply handles errors without throwing', async () => {
    const error = new Error('boom');
    (nifiApiService.updateProcessGroupConfiguration as jest.Mock).mockRejectedValue(error);

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { result } = renderHook(() =>
      useProcessGroupBoxConfiguration('My Group', jest.fn())
    );

    await act(async () => {
      await result.current.handleConfigApply('comp-2');
    });

    expect(nifiApiService.updateProcessGroupConfiguration).toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});

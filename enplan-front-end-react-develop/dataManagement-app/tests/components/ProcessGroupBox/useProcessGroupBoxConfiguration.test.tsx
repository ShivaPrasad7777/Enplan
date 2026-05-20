import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { useProcessGroupBoxConfiguration } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils', () => ({
  markApplySuccessful: jest.fn(),
}));

const mockUpdate = jest.fn();
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    updateProcessGroupConfiguration: (...args: any[]) => mockUpdate(...args),
  }
}));

describe('useProcessGroupBoxConfiguration', () => {
  beforeEach(() => jest.clearAllMocks());

  it('resets to defaults when no initialValues provided', () => {
    const { result } = renderHook(() => useProcessGroupBoxConfiguration('startName', () => {}));

    act(() => {
      result.current.setConfigName('changed');
      result.current.handleConfigReset();
    });

    expect(result.current.configName).toBe('startName');
    expect(result.current.parameterContext).toBe('');
  });

  it('resets to initialValues when provided', () => {
    const initial = { configName: 'init', parameterContext: 'pc', applyRecursively: true } as any;
    const { result } = renderHook(() => useProcessGroupBoxConfiguration('start', () => {}, undefined, undefined, initial));

    act(() => {
      result.current.handleConfigReset();
    });

    expect(result.current.configName).toBe('init');
    expect(result.current.applyRecursively).toBe(true);
  });

  it('calls API and marks apply successful on success', async () => {
    mockUpdate.mockResolvedValue({ ok: true });
    const mark = require('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils').markApplySuccessful;

    const { result } = renderHook(() => useProcessGroupBoxConfiguration('name', () => {}, undefined, undefined, null));

    await act(async () => {
      await result.current.handleConfigApply('id-1');
    });

    expect(mockUpdate).toHaveBeenCalledWith('id-1', expect.any(Object));
    expect(mark).toHaveBeenCalledWith('id-1');
  });

  it('calls setShowSlider and onCopy callback when provided', async () => {
    mockUpdate.mockResolvedValue({ ok: true });
    const mark = require('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils').markApplySuccessful;
    const setShow = jest.fn();
    const onCopyCb = jest.fn();

    const { result } = renderHook(() => useProcessGroupBoxConfiguration('name', () => {}, undefined, undefined, null));

    await act(async () => {
      await result.current.handleConfigApply('id-3', onCopyCb, setShow);
    });

    expect(mockUpdate).toHaveBeenCalledWith('id-3', expect.any(Object));
    expect(mark).toHaveBeenCalledWith('id-3');
    expect(setShow).toHaveBeenCalledWith(false);
    expect(onCopyCb).toHaveBeenCalled();
  });

  it('reset uses all provided initialValues fields when present', () => {
    const initial = {
      configName: 'fullInit',
      parameterContext: 'pc2',
      applyRecursively: true,
      executionEngine: 'Exec',
      flowFileConcurrency: 'Multi',
      defaultFlowFileExpiration: '10 Sec',
      defaultBackPressureObjectThreshold: '5000',
      comments: 'c1'
    } as any;

    const { result } = renderHook(() => useProcessGroupBoxConfiguration('start', () => {}, undefined, undefined, initial));

    act(() => {
      result.current.handleConfigReset();
    });

    expect(result.current.configName).toBe('fullInit');
    expect(result.current.parameterContext).toBe('pc2');
    expect(result.current.executionEngine).toBe('Exec');
    expect(result.current.flowFileConcurrency).toBe('Multi');
    expect(result.current.defaultFlowFileExpiration).toBe('10 Sec');
    expect(result.current.defaultBackPressureObjectThreshold).toBe('5000');
    expect(result.current.comments).toBe('c1');
  });

  it('handles API error without throwing', async () => {
    mockUpdate.mockRejectedValue(new Error('fail'));
    const { result } = renderHook(() => useProcessGroupBoxConfiguration('name', () => {}, undefined, undefined, null));

    await act(async () => {
      await result.current.handleConfigApply('id-2');
    });

    expect(mockUpdate).toHaveBeenCalled();
  });
});

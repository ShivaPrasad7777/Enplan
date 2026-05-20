import { renderHook } from '@testing-library/react';
import { useProcessGroupBoxEffects } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectSetup';
import { ProcessGroupBoxEffectState, ProcessGroupBoxEffectHandlers } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectContext';
import { handleConfigurationSliderChange, handleLoadConfiguration } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils';
import { createConfigNameUpdateEffect } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxStateUtils';
import { handleTriggerConfigureEffect } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxTriggerHelpers';
import { createLoadComponentDataHandler } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxCallbackHelpers';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils', () => ({
  handleConfigurationSliderChange: jest.fn(),
  handleLoadConfiguration: jest.fn(),
}));
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxStateUtils', () => ({
  createConfigNameUpdateEffect: jest.fn(),
}));
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxTriggerHelpers', () => ({
  handleTriggerConfigureEffect: jest.fn(),
}));
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxCallbackHelpers', () => ({
  createLoadComponentDataHandler: jest.fn().mockReturnValue(jest.fn()),
}));

describe('ProcessGroupBoxEffectSetup', () => {
  const mockState = {
    showConfigurationSlider: true,
    configTabValue: 0,
    setConfigTabValue: jest.fn(),
    setConfigName: jest.fn(),
    setInitialValues: jest.fn(),
    setProperties: jest.fn(),
  };

  const mockConfiguration = {
    configName: 'test-name',
    setConfigName: jest.fn(),
  };

  const effectState: ProcessGroupBoxEffectState = {
    state: mockState as any,
    configuration: mockConfiguration as any,
    name: 'component-name',
    id: 'component-id',
    isProcessor: true,
    triggerConfigure: undefined,
  };

  const effectHandlers: ProcessGroupBoxEffectHandlers = {
    onConfigurationSliderStateChange: jest.fn(),
    configSetters: {},
    processorConfigSetters: {},
    handleConfigure: jest.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should setup all effects', () => {
    renderHook(() => useProcessGroupBoxEffects(effectState, effectHandlers));

    expect(handleConfigurationSliderChange).toHaveBeenCalled();
    expect(createConfigNameUpdateEffect).toHaveBeenCalled();
    expect(handleLoadConfiguration).toHaveBeenCalled();
    expect(handleTriggerConfigureEffect).toHaveBeenCalled();
  });

  it('should update effects when dependencies change', () => {
    const { rerender } = renderHook(
      ({ state, handlers }) => useProcessGroupBoxEffects(state, handlers),
      {
        initialProps: { state: effectState, handlers: effectHandlers },
      }
    );

    const newState = {
      ...effectState,
      name: 'new-name',
    };

    rerender({ state: newState, handlers: effectHandlers });

    expect(handleConfigurationSliderChange).toHaveBeenCalledTimes(2);
  });

  it('should call handleTriggerConfigureEffect when triggerConfigure changes', () => {
    const stateWithTrigger = {
      ...effectState,
      triggerConfigure: 1,
    };

    renderHook(() => useProcessGroupBoxEffects(stateWithTrigger, effectHandlers));

    expect(handleTriggerConfigureEffect).toHaveBeenCalledWith(1, effectHandlers.handleConfigure);
  });
});


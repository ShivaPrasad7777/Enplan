import React from 'react';
import { render, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// Hook under test
const hookPath = '../../../../src/components/ProcessGroupBox/useProcessGroupBoxCleanEffects';
const utilsPath = '../../../../src/components/ProcessGroupBox/ProcessGroupBoxStateUtils';

const { useProcessGroupBoxCleanEffects } = require(hookPath);
const utils = require(utilsPath);

describe('useProcessGroupBoxCleanEffects', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('auto-closes version/download/replay submenus after timeout and cleanup prevents call', () => {
    jest.useFakeTimers();

    const setVersionAnchorEl = jest.fn();
    const setDownloadAnchorEl = jest.fn();
    const setReplayAnchorEl = jest.fn();

    const state: any = {
      // version
      isVersionHovered: false,
      isSubmenuHovered: false,
      versionAnchorEl: {},
      setVersionAnchorEl,
      // download
      isDownloadHovered: false,
      isDownloadSubmenuHovered: false,
      downloadAnchorEl: {},
      setDownloadAnchorEl,
      // replay
      isReplayHovered: false,
      isReplaySubmenuHovered: false,
      replayAnchorEl: {},
      setReplayAnchorEl,
    };

    const TestComp = ({ s }: { s: any }) => {
      useProcessGroupBoxCleanEffects({ state: s, name: 'n' });
      return React.createElement('div', null, 'ok');
    };

    // Mount and unmount before timers run -> cleanup should clear timeouts and nothing called
    const { unmount } = render(React.createElement(TestComp, { s: state }));
    unmount();

    act(() => jest.advanceTimersByTime(300));
    expect(setVersionAnchorEl).not.toHaveBeenCalled();
    expect(setDownloadAnchorEl).not.toHaveBeenCalled();
    expect(setReplayAnchorEl).not.toHaveBeenCalled();

    // Mount again and allow timers to run
    render(React.createElement(TestComp, { s: state }));
    act(() => jest.advanceTimersByTime(250));

    expect(setVersionAnchorEl).toHaveBeenCalledWith(null);
    expect(setDownloadAnchorEl).toHaveBeenCalledWith(null);
    expect(setReplayAnchorEl).toHaveBeenCalledWith(null);

    jest.useRealTimers();
  });

  it('calls onConfigurationSliderStateChange and resetConfigState when slider closed', () => {
    const onConfigurationSliderStateChange = jest.fn();

    // spy on resetConfigState
    const resetSpy = jest.spyOn(utils, 'resetConfigState');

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

    const state: any = {
      showConfigurationSlider: false,
      ...setters,
    };

    const TestComp = ({ s }: { s: any }) => {
      useProcessGroupBoxCleanEffects({ state: s, name: 'my-name', onConfigurationSliderStateChange });
      return React.createElement('div', null, 'ok');
    };

    render(React.createElement(TestComp, { s: state }));

    expect(onConfigurationSliderStateChange).toHaveBeenCalledWith(false);
    expect(resetSpy).toHaveBeenCalledWith('my-name', setters);
  });

  it('calls onConfigurationSliderStateChange but does not reset when slider open', () => {
    const onConfigurationSliderStateChange = jest.fn();
    const resetSpy = jest.spyOn(utils, 'resetConfigState');

    const state: any = {
      showConfigurationSlider: true,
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

    const TestComp = ({ s }: { s: any }) => {
      useProcessGroupBoxCleanEffects({ state: s, name: 'n', onConfigurationSliderStateChange });
      return React.createElement('div', null, 'ok');
    };

    render(React.createElement(TestComp, { s: state }));

    expect(onConfigurationSliderStateChange).toHaveBeenCalledWith(true);
    expect(resetSpy).not.toHaveBeenCalled();
  });

  it('invokes createConfigNameUpdateEffect when slider open and name changes', () => {
    const createSpy = jest.spyOn(utils, 'createConfigNameUpdateEffect');

    const state: any = {
      showConfigurationSlider: true,
      setConfigName: jest.fn(),
    };

    const TestComp = ({ s, name }: { s: any; name: string }) => {
      useProcessGroupBoxCleanEffects({ state: s, name });
      return React.createElement('div', null, 'ok');
    };

    const { rerender } = render(React.createElement(TestComp, { s: state, name: 'A' }));
    expect(createSpy).toHaveBeenCalled();

    // change name to trigger effect again
    rerender(React.createElement(TestComp, { s: state, name: 'B' }));
    expect(createSpy).toHaveBeenCalledTimes(2);
  });

  it('sets showConfigurationSlider when triggerConfigure > 0', () => {
    const setShowConfigurationSlider = jest.fn();
    const state: any = { setShowConfigurationSlider };

    const TestComp = ({ s, trigger }: { s: any; trigger?: number }) => {
      useProcessGroupBoxCleanEffects({ state: s, name: 'n', triggerConfigure: trigger });
      return React.createElement('div', null, 'ok');
    };

    render(React.createElement(TestComp, { s: state, trigger: 1 }));
    expect(setShowConfigurationSlider).toHaveBeenCalledWith(true);

    // when triggerConfigure is zero or undefined, it should not call
    setShowConfigurationSlider.mockClear();
    render(React.createElement(TestComp, { s: state, trigger: 0 }));
    expect(setShowConfigurationSlider).not.toHaveBeenCalledWith(true);
  });
});

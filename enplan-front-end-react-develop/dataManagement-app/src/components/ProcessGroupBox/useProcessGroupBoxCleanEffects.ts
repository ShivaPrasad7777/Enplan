// Shared effects hook for ProcessGroupBoxClean to reduce duplication
import { useEffect } from 'react';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { resetConfigState, createConfigNameUpdateEffect } from './ProcessGroupBoxStateUtils';

interface UseProcessGroupBoxCleanEffectsParams {
  state: ProcessGroupBoxState;
  name: string;
  triggerConfigure?: number;
  onConfigurationSliderStateChange?: (isOpen: boolean) => void;
}

/**
 * Custom hook to handle all useEffect logic for ProcessGroupBoxClean
 * This reduces duplication between ProcessGroupBoxClean and ProcessGroupBox
 */
export const useProcessGroupBoxCleanEffects = ({
  state,
  name,
  triggerConfigure,
  onConfigurationSliderStateChange,
}: UseProcessGroupBoxCleanEffectsParams) => {
  // Auto-close Version submenu
  useEffect(() => {
    if (!state.isVersionHovered && !state.isSubmenuHovered && state.versionAnchorEl) {
      const timeout = setTimeout(() => {
        state.setVersionAnchorEl(null);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [state.isVersionHovered, state.isSubmenuHovered, state.versionAnchorEl, state]);

  // Auto-close Download submenu
  useEffect(() => {
    if (!state.isDownloadHovered && !state.isDownloadSubmenuHovered && state.downloadAnchorEl) {
      const timeout = setTimeout(() => {
        state.setDownloadAnchorEl(null);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [state.isDownloadHovered, state.isDownloadSubmenuHovered, state.downloadAnchorEl, state]);

  // Auto-close Replay submenu
  useEffect(() => {
    if (!state.isReplayHovered && !state.isReplaySubmenuHovered && state.replayAnchorEl) {
      const timeout = setTimeout(() => {
        state.setReplayAnchorEl(null);
      }, 200);
      return () => clearTimeout(timeout);
    }
  }, [state.isReplayHovered, state.isReplaySubmenuHovered, state.replayAnchorEl, state]);

  // Reset configuration form when slider closes
  useEffect(() => {
    if (onConfigurationSliderStateChange) {
      onConfigurationSliderStateChange(state.showConfigurationSlider);
    }
    
    if (!state.showConfigurationSlider) {
      resetConfigState(name, {
        setConfigTabValue: state.setConfigTabValue,
        setConfigName: state.setConfigName,
        setParameterContext: state.setParameterContext,
        setApplyRecursively: state.setApplyRecursively,
        setExecutionEngine: state.setExecutionEngine,
        setFlowFileConcurrency: state.setFlowFileConcurrency,
        setDefaultFlowFileExpiration: state.setDefaultFlowFileExpiration,
        setDefaultBackPressureObjectThreshold: state.setDefaultBackPressureObjectThreshold,
        setComments: state.setComments,
      });
    }
  }, [state.showConfigurationSlider, name, onConfigurationSliderStateChange, state]);

  // Update config name when process group name changes
  useEffect(() => {
    createConfigNameUpdateEffect(state.showConfigurationSlider, name, state.setConfigName);
  }, [name, state.showConfigurationSlider, state]);

  // Trigger configure from parent
  useEffect(() => {
    if (triggerConfigure && triggerConfigure > 0) {
      state.setShowConfigurationSlider(true);
    }
  }, [triggerConfigure, state]);
};



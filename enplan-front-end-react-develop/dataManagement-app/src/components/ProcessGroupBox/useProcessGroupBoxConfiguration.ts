// Custom hook to manage configuration state and handlers
import { useState, useCallback } from 'react';
import { nifiApiService } from '../../api/nifi/nifiApiService';
import { DEFAULT_CONFIG_FORM_STATE } from './ProcessGroupBoxDefaultState';
import { markApplySuccessful } from './ProcessGroupBoxEffectUtils';

export interface ConfigurationState {
  configName: string;
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: string;
  flowFileConcurrency: string;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
  comments: string;
}

export interface ConfigurationHandlers {
  configName: string;
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: string;
  flowFileConcurrency: string;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
  comments: string;
  setConfigName: (name: string) => void;
  setParameterContext: (context: string) => void;
  setApplyRecursively: (apply: boolean) => void;
  setExecutionEngine: (engine: string) => void;
  setFlowFileConcurrency: (concurrency: string) => void;
  setDefaultFlowFileExpiration: (expiration: string) => void;
  setDefaultBackPressureObjectThreshold: (threshold: string) => void;
  setComments: (comments: string) => void;
  handleConfigReset: () => void;
  handleConfigApply: (id: string, onCopy?: () => void, setShowConfigurationSlider?: (show: boolean) => void) => Promise<void>;
}

/**
 * Custom hook to manage configuration state
 */
export const useProcessGroupBoxConfiguration = (
  name: string,
  setConfigTabValue: (value: number) => void,
  setShowConfigurationSlider?: (show: boolean) => void,
  onCopy?: () => void,
  initialValues?: {
    configName?: string;
    parameterContext?: string;
    applyRecursively?: boolean;
    executionEngine?: string;
    flowFileConcurrency?: string;
    defaultFlowFileExpiration?: string;
    defaultBackPressureObjectThreshold?: string;
    comments?: string;
  } | null
): ConfigurationHandlers => {
  const [configName, setConfigName] = useState(name);
  const [parameterContext, setParameterContext] = useState(DEFAULT_CONFIG_FORM_STATE.parameterContext);
  const [applyRecursively, setApplyRecursively] = useState(DEFAULT_CONFIG_FORM_STATE.applyRecursively);
  const [executionEngine, setExecutionEngine] = useState(DEFAULT_CONFIG_FORM_STATE.executionEngine);
  const [flowFileConcurrency, setFlowFileConcurrency] = useState(DEFAULT_CONFIG_FORM_STATE.flowFileConcurrency);
  const [defaultFlowFileExpiration, setDefaultFlowFileExpiration] = useState(DEFAULT_CONFIG_FORM_STATE.defaultFlowFileExpiration);
  const [defaultBackPressureObjectThreshold, setDefaultBackPressureObjectThreshold] = useState(DEFAULT_CONFIG_FORM_STATE.defaultBackPressureObjectThreshold);
  const [comments, setComments] = useState(DEFAULT_CONFIG_FORM_STATE.comments);

  const handleConfigReset = useCallback(() => {
    // Use initialValues if available (loaded from API), otherwise use defaults
    if (initialValues) {
      setConfigName(initialValues.configName ?? name);
      setParameterContext(initialValues.parameterContext ?? '');
      setApplyRecursively(initialValues.applyRecursively ?? false);
      setExecutionEngine(initialValues.executionEngine ?? DEFAULT_CONFIG_FORM_STATE.executionEngine);
      setFlowFileConcurrency(initialValues.flowFileConcurrency ?? DEFAULT_CONFIG_FORM_STATE.flowFileConcurrency);
      setDefaultFlowFileExpiration(initialValues.defaultFlowFileExpiration ?? DEFAULT_CONFIG_FORM_STATE.defaultFlowFileExpiration);
      setDefaultBackPressureObjectThreshold(initialValues.defaultBackPressureObjectThreshold ?? DEFAULT_CONFIG_FORM_STATE.defaultBackPressureObjectThreshold);
      setComments(initialValues.comments ?? '');
    } else {
      // Fallback to defaults if initialValues not loaded yet
      setConfigName(name);
      setParameterContext(DEFAULT_CONFIG_FORM_STATE.parameterContext);
      setApplyRecursively(DEFAULT_CONFIG_FORM_STATE.applyRecursively);
      setExecutionEngine(DEFAULT_CONFIG_FORM_STATE.executionEngine);
      setFlowFileConcurrency(DEFAULT_CONFIG_FORM_STATE.flowFileConcurrency);
      setDefaultFlowFileExpiration(DEFAULT_CONFIG_FORM_STATE.defaultFlowFileExpiration);
      setDefaultBackPressureObjectThreshold(DEFAULT_CONFIG_FORM_STATE.defaultBackPressureObjectThreshold);
      setComments(DEFAULT_CONFIG_FORM_STATE.comments);
    }
  }, [name, initialValues]);

  const handleConfigApply = useCallback(async (
    id: string,
    onCopyCallback?: () => void,
    setShowSlider?: (show: boolean) => void
  ) => {
    try {
      console.log('Process Group Configuration Applied:', {
        name: configName,
        parameterContext,
        applyRecursively,
        executionEngine,
        flowFileConcurrency,
        defaultFlowFileExpiration,
        defaultBackPressureObjectThreshold,
        comments,
      });

      await nifiApiService.updateProcessGroupConfiguration(
        id,
        {
          name: configName,
          parameterContextId: parameterContext || undefined,
          applyRecursively,
          executionEngine,
          flowFileConcurrency,
          defaultFlowFileExpiration,
          defaultBackPressureObjectThreshold,
          comments: comments || '',
        }
      );

      console.log('Process group configuration updated successfully');
      
      // Mark apply as successful so form doesn't get reset when slider closes
      // This ensures the saved values persist in the form state
      markApplySuccessful(id);
      
      if (setShowSlider) {
        setShowSlider(false);
      }
      
      if (onCopyCallback) {
        onCopyCallback();
      }
    } catch (error) {
      console.error('Failed to update process group configuration:', error);
    }
  }, [
    configName,
    parameterContext,
    applyRecursively,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
    comments,
  ]);

  return {
    configName,
    parameterContext,
    applyRecursively,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
    comments,
    setConfigName,
    setParameterContext,
    setApplyRecursively,
    setExecutionEngine,
    setFlowFileConcurrency,
    setDefaultFlowFileExpiration,
    setDefaultBackPressureObjectThreshold,
    setComments,
    handleConfigReset,
    handleConfigApply,
  };
};


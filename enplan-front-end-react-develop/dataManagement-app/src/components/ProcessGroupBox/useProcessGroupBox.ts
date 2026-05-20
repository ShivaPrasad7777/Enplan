// useProcessGroupBox.ts - Custom hook for ProcessGroupBox state and effects
import { useState, useEffect, useRef, useMemo } from 'react';
import { nifiApiService } from '../../api/nifi/nifiApiService';
import { getDefaultConfigValues } from './processGroupConfigUtils';
import { resetConfigState, createConfigNameUpdateEffect } from './ProcessGroupBoxStateUtils';
import { loadComponentDataIntoState } from './ProcessGroupBoxComponentDataUtils';
import { DEFAULT_CONFIG_FORM_STATE } from './ProcessGroupBoxDefaultState';

interface UseProcessGroupBoxParams {
  id: string;
  name: string;
  showConfigurationSlider: boolean;
  isSelected: boolean;
  triggerConfigure: number | undefined;
  isProcessor: boolean;
  onConfigure?: () => void;
  setShowConfigurationSlider?: (show: boolean) => void;
}

export const useProcessGroupBox = ({
  id,
  name,
  showConfigurationSlider,
  isSelected,
  triggerConfigure,
  isProcessor,
  onConfigure,
  setShowConfigurationSlider,
}: UseProcessGroupBoxParams) => {
  // Configuration state
  const [configName, setConfigName] = useState(name);
  const [parameterContext, setParameterContext] = useState(DEFAULT_CONFIG_FORM_STATE.parameterContext);
  const [applyRecursively, setApplyRecursively] = useState(DEFAULT_CONFIG_FORM_STATE.applyRecursively);
  const [executionEngine, setExecutionEngine] = useState(DEFAULT_CONFIG_FORM_STATE.executionEngine);
  const [flowFileConcurrency, setFlowFileConcurrency] = useState(DEFAULT_CONFIG_FORM_STATE.flowFileConcurrency);
  const [configTabValue, setConfigTabValue] = useState(0);
  const [defaultFlowFileExpiration, setDefaultFlowFileExpiration] = useState(DEFAULT_CONFIG_FORM_STATE.defaultFlowFileExpiration);
  const [defaultBackPressureObjectThreshold, setDefaultBackPressureObjectThreshold] = useState(DEFAULT_CONFIG_FORM_STATE.defaultBackPressureObjectThreshold);
  const [comments, setComments] = useState(DEFAULT_CONFIG_FORM_STATE.comments);

  // Initial values to track changes
  const [initialValues, setInitialValues] = useState<{
    configName: string;
    parameterContext: string;
    applyRecursively: boolean;
    executionEngine: string;
    flowFileConcurrency: string;
    defaultFlowFileExpiration: string;
    defaultBackPressureObjectThreshold: string;
    comments: string;
  } | null>(null);

  // Helper to load component data into state
  const loadComponentData = (component: any) => {
    loadComponentDataIntoState(component, name, {
      setConfigName,
      setComments,
      setExecutionEngine,
      setFlowFileConcurrency,
      setDefaultFlowFileExpiration,
      setDefaultBackPressureObjectThreshold,
      setParameterContext,
      setInitialValues,
    });
  };

  // Reset configuration form when slider closes or process group changes
  useEffect(() => {
    if (!showConfigurationSlider) {
      resetConfigState(name, {
        setConfigTabValue,
        setConfigName,
        setParameterContext,
        setApplyRecursively,
        setExecutionEngine,
        setFlowFileConcurrency,
        setDefaultFlowFileExpiration,
        setDefaultBackPressureObjectThreshold,
        setComments,
      });
    }
  }, [showConfigurationSlider, name]);

  // Update config name when process group name changes
  useEffect(() => {
    createConfigNameUpdateEffect(showConfigurationSlider, name, setConfigName);
  }, [name, showConfigurationSlider]);

  // Load process group configuration when slider opens
  useEffect(() => {
    const loadProcessGroupConfig = async () => {
      if (!showConfigurationSlider) {
        setInitialValues(null);
        return;
      }
      
      try {
        console.log('Loading process group configuration for:', id);
        const processGroup = await nifiApiService.getProcessGroup(id);
        
        if (processGroup?.component) {
          loadComponentData(processGroup.component);
        }
      } catch (error) {
        console.error('Failed to load process group configuration:', error);
        setInitialValues(getDefaultConfigValues(name));
      }
    };
    
    loadProcessGroupConfig();
  }, [showConfigurationSlider, id, name]);

  // Common method to open configuration panel
  const openConfigurationPanel = () => {
    if (setShowConfigurationSlider) {
      setShowConfigurationSlider(true);
    }
    if (onConfigure) {
      onConfigure();
    }
  };

  // Process Group specific handlers
  const processGroupHandlers = {
    triggerConfigure: () => {
      openConfigurationPanel();
    },
    configure: () => {
      openConfigurationPanel();
    },
  };

  // Processor specific handlers
  const processorHandlers = {
    triggerConfigure: () => {
      // For processors, trigger configuration is typically handled differently
    },
    configure: () => {
      // For processors, configuration is typically handled differently
    },
  };

  // Select handlers based on component type
  const getComponentHandlers = () => {
    if (isProcessor) {
      return processorHandlers;
    }
    return processGroupHandlers;
  };

  const componentHandlers = useMemo(() => getComponentHandlers(), [isProcessor]);

  // Track the last processed triggerConfigure value
  const lastTriggerRef = useRef<number>(-1);
  const isInitializedRef = useRef<boolean>(false);
  const wasSelectedWhenLastProcessedRef = useRef<boolean>(false);

  // Reset trigger ref when this process group is no longer selected
  useEffect(() => {
    if (triggerConfigure === undefined) {
      lastTriggerRef.current = -1;
      isInitializedRef.current = false;
      wasSelectedWhenLastProcessedRef.current = false;
    }
  }, [triggerConfigure]);

  // Trigger configure when triggerConfigure prop changes
  useEffect(() => {
    if (triggerConfigure !== undefined) {
      if (!isInitializedRef.current) {
        lastTriggerRef.current = triggerConfigure;
        isInitializedRef.current = true;
        wasSelectedWhenLastProcessedRef.current = isSelected;
        return;
      }
      
      if (triggerConfigure > lastTriggerRef.current) {
        if (isSelected) {
          lastTriggerRef.current = triggerConfigure;
          wasSelectedWhenLastProcessedRef.current = isSelected;
          componentHandlers.triggerConfigure();
        } else {
          lastTriggerRef.current = triggerConfigure;
          wasSelectedWhenLastProcessedRef.current = isSelected;
        }
      }
    }
  }, [triggerConfigure, componentHandlers, isSelected]);

  // Helper to check if values have changed from initial values
  const checkValuesChanged = (): boolean => {
    if (!initialValues) return false;
    return configName.trim() !== initialValues.configName.trim() ||
      parameterContext !== initialValues.parameterContext ||
      applyRecursively !== initialValues.applyRecursively ||
      executionEngine !== initialValues.executionEngine ||
      flowFileConcurrency !== initialValues.flowFileConcurrency ||
      defaultFlowFileExpiration.trim() !== initialValues.defaultFlowFileExpiration.trim() ||
      defaultBackPressureObjectThreshold.trim() !== initialValues.defaultBackPressureObjectThreshold.trim() ||
      comments !== initialValues.comments;
  };

  // Check if all mandatory fields are filled
  const hasMandatoryFieldsFilled = 
    configName.trim() && 
    executionEngine?.trim() && 
    flowFileConcurrency?.trim() && 
    defaultFlowFileExpiration.trim() && 
    defaultBackPressureObjectThreshold.trim();
  
  const hasValuesChanged = checkValuesChanged();
  const isApplyDisabled = !hasMandatoryFieldsFilled || !hasValuesChanged;

  return {
    // State
    configName,
    setConfigName,
    parameterContext,
    setParameterContext,
    applyRecursively,
    setApplyRecursively,
    executionEngine,
    setExecutionEngine,
    flowFileConcurrency,
    setFlowFileConcurrency,
    defaultFlowFileExpiration,
    setDefaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
    setDefaultBackPressureObjectThreshold,
    comments,
    setComments,
    configTabValue,
    setConfigTabValue,
    initialValues,
    // Computed
    isApplyDisabled,
    componentHandlers,
  };
};




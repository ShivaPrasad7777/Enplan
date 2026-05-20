// ProcessGroupBoxHooks.ts - Custom hooks for ProcessGroupBox component
import { useState, useRef, useMemo } from 'react';
import { SensitiveValue, PropertyData, GridRowData } from './ProcessGroupBoxTypes';
import {
  DEFAULT_PROCESSOR_SCHEDULING_STATE,
  DEFAULT_PROCESSOR_SETTINGS_STATE,
  DEFAULT_CONFIG_FORM_STATE,
  DEFAULT_PROCESSOR_PROPERTIES,
  DEFAULT_PROCESSOR_RELATIONSHIPS_STATE,
} from './ProcessGroupBoxDefaultState';

export const useProcessGroupBoxState = (name: string) => {
  // Menu state
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [versionAnchorEl, setVersionAnchorEl] = useState<null | HTMLElement>(null);
  const [downloadAnchorEl, setDownloadAnchorEl] = useState<null | HTMLElement>(null);
  const [replayAnchorEl, setReplayAnchorEl] = useState<null | HTMLElement>(null);
  const [isVersionHovered, setIsVersionHovered] = useState(false);
  const [isSubmenuHovered, setIsSubmenuHovered] = useState(false);
  const [isDownloadHovered, setIsDownloadHovered] = useState(false);
  const [isDownloadSubmenuHovered, setIsDownloadSubmenuHovered] = useState(false);
  const [isReplayHovered, setIsReplayHovered] = useState(false);
  const [isReplaySubmenuHovered, setIsReplaySubmenuHovered] = useState(false);
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  
  // Arrow dragging state - for connection creation
  const [isDraggingArrow, setIsDraggingArrow] = useState(false);
  const [arrowDragPosition, setArrowDragPosition] = useState<{ x: number; y: number } | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const arrowBoxRef = useRef<HTMLDivElement | null>(null);
  const [isBoxDisabled, setIsBoxDisabled] = useState(false);
  const [showConfigurationSlider, setShowConfigurationSlider] = useState(false);
  const [configTabValue, setConfigTabValue] = useState(0);
  const propertiesGridRef = useRef<any>(null);
  
  // Edit Parameter Panel state
  const [showEditParameterPanel, setShowEditParameterPanel] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<PropertyData | null>(null);
  const [parameterName, setParameterName] = useState('');
  const [parameterValue, setParameterValue] = useState('');
  const [setEmptyString, setSetEmptyString] = useState(false);
  const [sensitiveValue, setSensitiveValue] = useState<SensitiveValue>('No');
  const [parameterDescription, setParameterDescription] = useState('');
  
  // Add Property Panel state
  const [showAddPropertyPanel, setShowAddPropertyPanel] = useState(false);
  const [newPropertyName, setNewPropertyName] = useState('');
  const [newPropertySensitiveValue, setNewPropertySensitiveValue] = useState<SensitiveValue>('No');
  
  // Value dropdown state
  const [valueDropdownAnchor, setValueDropdownAnchor] = useState<HTMLElement | null>(null);
  const [selectedValueProperty, setSelectedValueProperty] = useState<PropertyData | null>(null);
  const [valueDropdownText, setValueDropdownText] = useState('');
  const [valueSetEmptyString, setValueSetEmptyString] = useState(false);
  
  // Configuration form state
  const [configName, setConfigName] = useState(name);
  const [parameterContext, setParameterContext] = useState(DEFAULT_CONFIG_FORM_STATE.parameterContext);
  const [applyRecursively, setApplyRecursively] = useState(DEFAULT_CONFIG_FORM_STATE.applyRecursively);
  const [executionEngine, setExecutionEngine] = useState(DEFAULT_CONFIG_FORM_STATE.executionEngine);
  const [flowFileConcurrency, setFlowFileConcurrency] = useState(DEFAULT_CONFIG_FORM_STATE.flowFileConcurrency);
  const [defaultFlowFileExpiration, setDefaultFlowFileExpiration] = useState(DEFAULT_CONFIG_FORM_STATE.defaultFlowFileExpiration);
  const [defaultBackPressureObjectThreshold, setDefaultBackPressureObjectThreshold] = useState(DEFAULT_CONFIG_FORM_STATE.defaultBackPressureObjectThreshold);
  const [comments, setComments] = useState(DEFAULT_CONFIG_FORM_STATE.comments);
  
  // Processor-specific settings state
  const [penaltyDuration, setPenaltyDuration] = useState(DEFAULT_PROCESSOR_SETTINGS_STATE.penaltyDuration);
  const [yieldDuration, setYieldDuration] = useState(DEFAULT_PROCESSOR_SETTINGS_STATE.yieldDuration);
  const [bulletinLevel, setBulletinLevel] = useState(DEFAULT_PROCESSOR_SETTINGS_STATE.bulletinLevel);
  
  // Processor scheduling state
  const [schedulingStrategy, setSchedulingStrategy] = useState(DEFAULT_PROCESSOR_SCHEDULING_STATE.schedulingStrategy);
  const [concurrentTasks, setConcurrentTasks] = useState(DEFAULT_PROCESSOR_SCHEDULING_STATE.concurrentTasks);
  const [runSchedule, setRunSchedule] = useState(DEFAULT_PROCESSOR_SCHEDULING_STATE.runSchedule);
  const [execution, setExecution] = useState(DEFAULT_PROCESSOR_SCHEDULING_STATE.execution);
  
  // Processor relationships state
  const [successTerminate, setSuccessTerminate] = useState(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.successTerminate);
  const [successRetry, setSuccessRetry] = useState(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.successRetry);
  const [failureTerminate, setFailureTerminate] = useState(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.failureTerminate);
  const [failureRetry, setFailureRetry] = useState(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.failureRetry);
  const [retryTerminate, setRetryTerminate] = useState(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.retryTerminate);
  const [retryRetry, setRetryRetry] = useState(DEFAULT_PROCESSOR_RELATIONSHIPS_STATE.retryRetry);
  
  // Status dropdown state
  const [status, setStatus] = useState('Disabled');
  
  // ID copy feedback state
  const [idCopied, setIdCopied] = useState(false);
  
  // Processor properties state
  const [properties, setProperties] = useState<Record<string, string>>({
    ...DEFAULT_PROCESSOR_PROPERTIES,
  });

  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  
  // Initial values state
  const [initialValues, setInitialValues] = useState<any>(null);

  return {
    // Menu state
    anchorEl, setAnchorEl,
    versionAnchorEl, setVersionAnchorEl,
    downloadAnchorEl, setDownloadAnchorEl,
    replayAnchorEl, setReplayAnchorEl,
    isVersionHovered, setIsVersionHovered,
    isSubmenuHovered, setIsSubmenuHovered,
    isDownloadHovered, setIsDownloadHovered,
    isDownloadSubmenuHovered, setIsDownloadSubmenuHovered,
    isReplayHovered, setIsReplayHovered,
    isReplaySubmenuHovered, setIsReplaySubmenuHovered,
    showDeleteWarning, setShowDeleteWarning,
    
    // Arrow dragging state
    isDraggingArrow, setIsDraggingArrow,
    arrowDragPosition, setArrowDragPosition,
    headerRef,
    arrowBoxRef,
    isBoxDisabled, setIsBoxDisabled,
    showConfigurationSlider, setShowConfigurationSlider,
    configTabValue, setConfigTabValue,
    propertiesGridRef,
    
    // Edit Parameter Panel state
    showEditParameterPanel, setShowEditParameterPanel,
    selectedProperty, setSelectedProperty,
    parameterName, setParameterName,
    parameterValue, setParameterValue,
    setEmptyString, setSetEmptyString,
    sensitiveValue, setSensitiveValue,
    parameterDescription, setParameterDescription,
    
    // Add Property Panel state
    showAddPropertyPanel, setShowAddPropertyPanel,
    newPropertyName, setNewPropertyName,
    newPropertySensitiveValue, setNewPropertySensitiveValue,
    
    // Value dropdown state
    valueDropdownAnchor, setValueDropdownAnchor,
    selectedValueProperty, setSelectedValueProperty,
    valueDropdownText, setValueDropdownText,
    valueSetEmptyString, setValueSetEmptyString,
    
    // Configuration form state
    configName, setConfigName,
    parameterContext, setParameterContext,
    applyRecursively, setApplyRecursively,
    executionEngine, setExecutionEngine,
    flowFileConcurrency, setFlowFileConcurrency,
    defaultFlowFileExpiration, setDefaultFlowFileExpiration,
    defaultBackPressureObjectThreshold, setDefaultBackPressureObjectThreshold,
    comments, setComments,
    
    // Processor-specific settings state
    penaltyDuration, setPenaltyDuration,
    yieldDuration, setYieldDuration,
    bulletinLevel, setBulletinLevel,
    
    // Processor scheduling state
    schedulingStrategy, setSchedulingStrategy,
    concurrentTasks, setConcurrentTasks,
    runSchedule, setRunSchedule,
    execution, setExecution,
    
    // Processor relationships state
    successTerminate, setSuccessTerminate,
    successRetry, setSuccessRetry,
    failureTerminate, setFailureTerminate,
    failureRetry, setFailureRetry,
    retryTerminate, setRetryTerminate,
    retryRetry, setRetryRetry,
    
    // Status dropdown state
    status, setStatus,
    
    // ID copy feedback state
    idCopied, setIdCopied,
    
    // Processor properties state
    properties, setProperties,
    
    // Verification state
    isVerifying, setIsVerifying,
    verificationResult, setVerificationResult,
    
    // Initial values state
    initialValues, setInitialValues,
  };
};

export const usePropertiesGridData = (properties: Record<string, string>) => {
  const propertiesRowData = useMemo<GridRowData[]>(() => 
    Object.entries(properties).map(([propertyName, value], index) => ({
      id: index,
      property: propertyName,
      value: value || '',
      propertyName: propertyName,
    })), [properties]
  );

  return propertiesRowData;
};

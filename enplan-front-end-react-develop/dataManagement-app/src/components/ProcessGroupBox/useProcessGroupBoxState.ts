// Custom hook to extract state management and reduce cognitive complexity in ProcessGroupBox.tsx
import { useState, useRef, useEffect } from 'react';
import { SensitiveValue } from './ProcessGroupBoxTypes';
import {
  DEFAULT_PROCESSOR_SCHEDULING_STATE,
  DEFAULT_PROCESSOR_SETTINGS_STATE,
  DEFAULT_PROCESSOR_RELATIONSHIPS_STATE,
} from './ProcessGroupBoxDefaultState';

export interface ProcessGroupBoxState {
  // Delete warning state
  showDeleteWarning: boolean;
  setShowDeleteWarning: (show: boolean) => void;
  
  // Configuration state
  showConfigurationSlider: boolean;
  setShowConfigurationSlider: (show: boolean) => void;
  configTabValue: number;
  setConfigTabValue: (value: number) => void;
  
  // Box state
  isBoxDisabled: boolean;
  setIsBoxDisabled: (disabled: boolean) => void;
  
  // Edit Parameter Panel state
  showEditParameterPanel: boolean;
  setShowEditParameterPanel: (show: boolean) => void;
  selectedProperty: { name: string; value: string } | null;
  setSelectedProperty: (property: { name: string; value: string } | null) => void;
  parameterName: string;
  setParameterName: (name: string) => void;
  parameterValue: string;
  setParameterValue: (value: string) => void;
  setEmptyString: boolean;
  setSetEmptyString: (value: boolean) => void;
  sensitiveValue: SensitiveValue;
  setSensitiveValue: (value: SensitiveValue) => void;
  parameterDescription: string;
  setParameterDescription: (description: string) => void;
  
  // Add Property Panel state
  showAddPropertyPanel: boolean;
  setShowAddPropertyPanel: (show: boolean) => void;
  newPropertyName: string;
  setNewPropertyName: (name: string) => void;
  newPropertySensitiveValue: SensitiveValue;
  setNewPropertySensitiveValue: (value: SensitiveValue) => void;
  
  // Value dropdown state
  valueDropdownAnchor: HTMLElement | null;
  setValueDropdownAnchor: (anchor: HTMLElement | null) => void;
  selectedValueProperty: { name: string; value: string } | null;
  setSelectedValueProperty: (property: { name: string; value: string } | null) => void;
  valueDropdownText: string;
  setValueDropdownText: (text: string) => void;
  valueSetEmptyString: boolean;
  setValueSetEmptyString: (value: boolean) => void;
  
  // Processor-specific settings state
  penaltyDuration: string;
  setPenaltyDuration: (duration: string) => void;
  yieldDuration: string;
  setYieldDuration: (duration: string) => void;
  bulletinLevel: string;
  setBulletinLevel: (level: string) => void;
  
  // Processor scheduling state
  schedulingStrategy: string;
  setSchedulingStrategy: (strategy: string) => void;
  concurrentTasks: string;
  setConcurrentTasks: (tasks: string) => void;
  runSchedule: string;
  setRunSchedule: (schedule: string) => void;
  execution: string;
  setExecution: (exec: string) => void;
  
  // Processor relationships state
  successTerminate: boolean;
  setSuccessTerminate: (terminate: boolean) => void;
  successRetry: boolean;
  setSuccessRetry: (retry: boolean) => void;
  // Dynamic relationships state for all relationship types
  relationshipsTerminate: Record<string, boolean>;
  setRelationshipsTerminate: (relationships: Record<string, boolean>) => void;
  relationshipsRetry: Record<string, boolean>;
  setRelationshipsRetry: (relationships: Record<string, boolean>) => void;
  
  // Status dropdown state
  status: string;
  setStatus: (status: string) => void;
  
  // ID copy feedback state
  idCopied: boolean;
  setIdCopied: (copied: boolean) => void;
  
  // Processor properties state
  properties: Record<string, string>;
  setProperties: (properties: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => void;
  
  // Verification state
  isVerifying: boolean;
  setIsVerifying: (verifying: boolean) => void;
  verificationResult: any;
  setVerificationResult: (result: any) => void;
  
  // Initial values state
  initialValues: any;
  setInitialValues: (values: any) => void;
  
  // Refs
  headerRef: React.RefObject<HTMLElement | null>;
  propertiesGridRef: React.RefObject<any>;
}

/**
 * Custom hook to manage all ProcessGroupBox state
 * This extracts all state declarations to reduce cognitive complexity in the component
 * @param initialDisabledState - Initial disabled state from props/API data
 */
export const useProcessGroupBoxState = (initialDisabledState: boolean = false): ProcessGroupBoxState => {
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [showConfigurationSlider, setShowConfigurationSlider] = useState(false);
  const [configTabValue, setConfigTabValue] = useState(0);
  const [isBoxDisabled, setIsBoxDisabled] = useState(initialDisabledState);
  
  // Sync isBoxDisabled with prop changes (for toolbar enable/disable actions)
  useEffect(() => {
    setIsBoxDisabled(initialDisabledState);
  }, [initialDisabledState]);
  
  // Edit Parameter Panel state
  const [showEditParameterPanel, setShowEditParameterPanel] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<{ name: string; value: string } | null>(null);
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
  const [selectedValueProperty, setSelectedValueProperty] = useState<{ name: string; value: string } | null>(null);
  const [valueDropdownText, setValueDropdownText] = useState('');
  const [valueSetEmptyString, setValueSetEmptyString] = useState(false);
  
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
  // Dynamic relationships state
  const [relationshipsTerminate, setRelationshipsTerminate] = useState<Record<string, boolean>>({});
  const [relationshipsRetry, setRelationshipsRetry] = useState<Record<string, boolean>>({});
  
  // Status dropdown state
  const [status, setStatus] = useState('Disabled');
  
  // ID copy feedback state
  const [idCopied, setIdCopied] = useState(false);
  
  // Processor properties state
  const [properties, setProperties] = useState<Record<string, string>>({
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
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  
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
    schedulingStrategy?: string;
    concurrentTasks?: string;
    runSchedule?: string;
    execution?: string;
    successTerminate?: boolean;
    successRetry?: boolean;
    bulletinLevel?: string;
    properties?: Record<string, string>;
  } | null>(null);
  
  // Refs
  const headerRef = useRef<HTMLElement | null>(null);
  const propertiesGridRef = useRef<any>(null);

  // Return state object directly - object shorthand eliminates need to list properties twice
  // The destructuring in the component is necessary for usage, but this avoids duplication
  // in the return statement by using object shorthand syntax
  return {
    showDeleteWarning,
    setShowDeleteWarning,
    showConfigurationSlider,
    setShowConfigurationSlider,
    configTabValue,
    setConfigTabValue,
    isBoxDisabled,
    setIsBoxDisabled,
    showEditParameterPanel,
    setShowEditParameterPanel,
    selectedProperty,
    setSelectedProperty,
    parameterName,
    setParameterName,
    parameterValue,
    setParameterValue,
    setEmptyString,
    setSetEmptyString,
    sensitiveValue,
    setSensitiveValue,
    parameterDescription,
    setParameterDescription,
    showAddPropertyPanel,
    setShowAddPropertyPanel,
    newPropertyName,
    setNewPropertyName,
    newPropertySensitiveValue,
    setNewPropertySensitiveValue,
    valueDropdownAnchor,
    setValueDropdownAnchor,
    selectedValueProperty,
    setSelectedValueProperty,
    valueDropdownText,
    setValueDropdownText,
    valueSetEmptyString,
    setValueSetEmptyString,
    penaltyDuration,
    setPenaltyDuration,
    yieldDuration,
    setYieldDuration,
    bulletinLevel,
    setBulletinLevel,
    schedulingStrategy,
    setSchedulingStrategy,
    concurrentTasks,
    setConcurrentTasks,
    runSchedule,
    setRunSchedule,
    execution,
    setExecution,
    successTerminate,
    setSuccessTerminate,
    successRetry,
    setSuccessRetry,
    relationshipsTerminate,
    setRelationshipsTerminate,
    relationshipsRetry,
    setRelationshipsRetry,
    status,
    setStatus,
    idCopied,
    setIdCopied,
    properties,
    setProperties,
    isVerifying,
    setIsVerifying,
    verificationResult,
    setVerificationResult,
    initialValues,
    setInitialValues,
    headerRef,
    propertiesGridRef,
  };
};


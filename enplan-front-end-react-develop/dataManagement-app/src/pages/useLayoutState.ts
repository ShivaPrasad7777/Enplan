// Custom hook to extract state management and reduce cognitive complexity in layout.tsx
import { useState } from 'react';

export interface LayoutState {
  // Parent group ID
  parentGroupId: string;
  setParentGroupId: (id: string) => void;
  
  // Breadcrumb state
  selectedBoxName: string | undefined;
  setSelectedBoxName: (name: string | undefined) => void; // setter used to update breadcrumb selection
  selectedBoxId: string | undefined;
  setSelectedBoxId: (id: string | undefined) => void; // setter for breadcrumb selected box id
  
  // Navigation state for process group
  isInsideProcessGroup: boolean;
  setIsInsideProcessGroup: (inside: boolean) => void;
  currentProcessGroupName: string | undefined;
  setCurrentProcessGroupName: (name: string | undefined) => void;
  
  // Breadcrumb navigation history
  navigationHistory: Array<{ id: string; name: string }>;
  setNavigationHistory: (history: Array<{ id: string; name: string }>) => void;
  
  // View state for Controller Services
  currentView: 'main' | 'controller-services';
  setCurrentView: (view: 'main' | 'controller-services') => void;
  
  // Loading state for authentication
  loading: boolean;
  setLoading: (loading: boolean) => void;
  
  // Form state
  submitEnabled: boolean;
  setSubmitEnabled: (enabled: boolean) => void;
  activeTab: number;
  setActiveTab: (tab: number) => void;
  isSliderOpen: boolean;
  setIsSliderOpen: (open: boolean) => void;
  isProcessorSliderOpen: boolean;
  setIsProcessorSliderOpen: (open: boolean) => void;
  isProcessorConfigurationOpen: boolean;
  setIsProcessorConfigurationOpen: (open: boolean) => void;
  nameValue: string;
  setNameValue: (value: string) => void;
  nameValidationError: string;
  setNameValidationError: (error: string) => void;
  selectedParam: string;
  setSelectedParam: (param: string) => void;
  
  // Delete warning state
  showDeleteWarning: boolean;
  setShowDeleteWarning: (show: boolean) => void;
  
  // Copy/Paste state (includes response and position for offset calculation)
  copyResponse: any;
  setCopyResponse: (response: any) => void;
  
  // Trigger configure action
  triggerConfigure: number;
  setTriggerConfigure: (updater: (prev: number) => number) => void;
  
  // Connection state
  connections: Array<{
    id: string;
    sourceId: string;
    targetId: string;
    relationships?: string[];
  }>;
  setConnections: (connections: Array<{
    id: string;
    sourceId: string;
    targetId: string;
    relationships?: string[];
  }>) => void;
  draggingConnection: {
    sourceId: string;
    sourcePosition: { x: number; y: number };
    currentPosition: { x: number; y: number };
  } | null;
  setDraggingConnection: (connection: {
    sourceId: string;
    sourcePosition: { x: number; y: number };
    currentPosition: { x: number; y: number };
  } | null) => void;
  highlightedProcessorId: string | null;
  setHighlightedProcessorId: (id: string | null) => void;
  
  // Connection modal state
  connectionModalOpen: boolean;
  setConnectionModalOpen: (open: boolean) => void;
  pendingConnection: {
    sourceId: string;
    targetId: string;
  } | null;
  setPendingConnection: (connection: {
    sourceId: string;
    targetId: string;
  } | null) => void;
  
  // Process groups state
  processGroups: ProcessGroup[];
  setProcessGroups: React.Dispatch<React.SetStateAction<ProcessGroup[]>>;
}

// Reusable ProcessGroup shape to avoid duplication
export type ProcessGroup = {
  id: string;
  name: string;
  parameterContext: string;
  position: { x: number; y: number };
  runningCount: number;
  stoppedCount: number;
  invalidCount: number;
  disabledCount: number;
  activeRemotePortCount: number;
  inactiveRemotePortCount: number;
  queued: string;
  input: string;
  read: string;
  written: string;
  output: string;
  upToDateCount: number;
  locallyModifiedCount: number;
  staleCount: number;
  locallyModifiedAndStaleCount: number;
  syncFailureCount: number;
  // This field is not from NiFi API but is used to track the initial disabled state for UI purposes
  initialDisabledState?: boolean;
};

/**
 * Custom hook to manage all Layout state
 * This extracts all state declarations to reduce cognitive complexity in the component
 */
export const useLayoutState = (): LayoutState => {
  const [parentGroupId, setParentGroupId] = useState<string>('');
  const [selectedBoxName, setSelectedBoxName] = useState<string | undefined>(undefined);
  const [selectedBoxId, setSelectedBoxId] = useState<string | undefined>(undefined);
  const [isInsideProcessGroup, setIsInsideProcessGroup] = useState(false);
  const [currentProcessGroupName, setCurrentProcessGroupName] = useState<string | undefined>(undefined);
  // Navigation history for breadcrumbs
  const [navigationHistory, setNavigationHistory] = useState<Array<{ id: string; name: string }>>([]);
  const [currentView, setCurrentView] = useState<'main' | 'controller-services'>('main');
  const [loading, setLoading] = useState(true);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [isSliderOpen, setIsSliderOpen] = useState(false);
  const [isProcessorSliderOpen, setIsProcessorSliderOpen] = useState(false);
  const [isProcessorConfigurationOpen, setIsProcessorConfigurationOpen] = useState(false);
  const [nameValue, setNameValue] = useState('');
  // current value of the Name field in Create Process Group
  const [nameValidationError, setNameValidationError] = useState('');
  const [selectedParam, setSelectedParam] = useState('');
  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [copyResponse, setCopyResponse] = useState<any>(null);
  const [triggerConfigure, setTriggerConfigure] = useState(0);
  const [connections, setConnections] = useState<Array<{
    id: string;
    sourceId: string;
    targetId: string;
    relationships?: string[];
  }>>([]);
  const [draggingConnection, setDraggingConnection] = useState<{
    sourceId: string;
    sourcePosition: { x: number; y: number };
    currentPosition: { x: number; y: number };
  } | null>(null);
  const [highlightedProcessorId, setHighlightedProcessorId] = useState<string | null>(null);
  const [connectionModalOpen, setConnectionModalOpen] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<{
    sourceId: string;
    targetId: string;
  } | null>(null);
  // Process groups state - this will hold the list of process groups to render in the grid, and will be updated when navigating into/out of groups or when changes are made to the groups (like copy/paste, delete, etc.)
  const [processGroups, setProcessGroups] = useState<ProcessGroup[]>([]);

  return {
    parentGroupId,
    setParentGroupId,
    selectedBoxName,
    setSelectedBoxName,
    selectedBoxId,
    setSelectedBoxId,
    isInsideProcessGroup,
    setIsInsideProcessGroup,
    currentProcessGroupName,
    setCurrentProcessGroupName,
    navigationHistory,
    // Setter for updating navigation history when navigating into a process group or using breadcrumbs. This will be used to keep track of the path taken by the user for accurate breadcrumb rendering.
    setNavigationHistory,
    currentView,
    setCurrentView,
    loading,
    setLoading,
    submitEnabled,
    setSubmitEnabled,
    activeTab,
    setActiveTab,
    isSliderOpen,
    setIsSliderOpen,
    isProcessorSliderOpen,
    setIsProcessorSliderOpen,
    isProcessorConfigurationOpen,
    setIsProcessorConfigurationOpen,
    nameValue,
    setNameValue, // update the Name field value from UI handlers
    nameValidationError,
    setNameValidationError, // update the inline validation message
    selectedParam,
    setSelectedParam,
    showDeleteWarning,
    setShowDeleteWarning,
    copyResponse,
    setCopyResponse,
    triggerConfigure,
    setTriggerConfigure,
    connections,
    setConnections,
    draggingConnection,
    setDraggingConnection,
    highlightedProcessorId,
    setHighlightedProcessorId,
    connectionModalOpen,
    setConnectionModalOpen,
    pendingConnection,
    setPendingConnection,
    processGroups,
    setProcessGroups,
  };
};




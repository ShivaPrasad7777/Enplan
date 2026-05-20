// ProcessGroupBoxTypes.ts - All TypeScript interfaces and types

export interface ProcessGroupBoxProps {
  id: string;
  name: string;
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
  onMouseDown: (e: React.MouseEvent) => void;
  onDoubleClick?: (e: React.MouseEvent) => void;
  onClick?: (id: string, name: string) => void;
  isDragging: boolean;
  isSelected?: boolean;
  onDelete?: (deletedId?: string) => void;
  onCopy?: () => void;
  setCopyResponse?: (response: any) => void;
  onConfigure?: () => void;
  parentGroupId?: string;
  triggerConfigure?: number;
  // Processor-specific optional props
  isProcessor?: boolean;
  processorType?: string;
  bundleGroup?: string;
  bundleArtifact?: string;
  bundleVersion?: string;
  taskTime?: string;
  // Connection handlers
  onConnectionStart?: (processorId: string, position: { x: number; y: number }) => void;
  onConnectionEnd?: (targetProcessorId: string) => void;
  // Highlight state for connection dragging
  isHighlighted?: boolean;
  onMouseEnterForConnection?: (processorId: string) => void;
  onMouseLeaveForConnection?: () => void;
  // Configuration slider state callback
  onConfigurationSliderStateChange?: (isOpen: boolean) => void;
  setProcessorsWithReposition?: (processors: any[] | ((prev: any[]) => any[])) => void;
  // Initial disabled state from API data
  initialDisabledState?: boolean;
  // Relationships from API
  relationships?: Array<{
    name: string;
    description: string;
    autoTerminate: boolean;
    retry: boolean;
  }>;
}

export interface PropertyData {
  name: string;
  value: string;
}

export interface PropertyDescriptor {
  allowableValues?: Array<{ value: string; displayName: string }>;
  required?: boolean;
  sensitive?: boolean;
  description?: string;
  defaultValue?: string;
}

export interface GridRowData {
  id: number;
  property: string;
  value: string;
  propertyName: string;
}

export type SensitiveValue = 'Yes' | 'No';

export type SchedulingStrategy = 'Timer driven' | 'CRON driven' | 'Event driven';

export type ExecutionEngine = 'Inherited' | 'Standard' | 'Stateless';

export type FlowFileConcurrency = 'Single Batch Per Node' | 'Unbounded';

export type BulletinLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

export type ProcessorStatus = 'Running' | 'Stopped' | 'Disabled' | 'Invalid';

export interface ProcessorConfig {
  name: string;
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: ExecutionEngine;
  flowFileConcurrency: FlowFileConcurrency;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
  comments: string;
  penaltyDuration: string;
  yieldDuration: string;
  bulletinLevel: BulletinLevel;
  schedulingStrategy: SchedulingStrategy;
  concurrentTasks: string;
  runSchedule: string;
  execution: string;
}

export interface RelationshipConfig {
  successTerminate: boolean;
  successRetry: boolean;
  failureTerminate: boolean;
  failureRetry: boolean;
  retryTerminate: boolean;
  retryRetry: boolean;
}

// Runtime marker to allow coverage tools to include this types file.
// This has no effect at runtime other than being imported by tests.
export const __types_runtime_marker = true;

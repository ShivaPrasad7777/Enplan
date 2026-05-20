// Shared setter interfaces for ProcessGroupBox to reduce duplication

export interface ProcessorSetters {
  setSchedulingStrategy: (value: string) => void;
  setConcurrentTasks: (value: string) => void;
  setRunSchedule: (value: string) => void;
  setExecution: (value: string) => void;
  setBulletinLevel: (value: string) => void;
  setSuccessTerminate: (value: boolean) => void;
  setSuccessRetry: (value: boolean) => void;
  setRelationshipsTerminate: (value: Record<string, boolean>) => void;
  setRelationshipsRetry: (value: Record<string, boolean>) => void;
  setProperties: (value: Record<string, string>) => void;
  setInitialValues: (values: any) => void;
}

export interface ProcessorConfigSetters extends ProcessorSetters {
  setConfigName: (value: string) => void;
  setComments: (value: string) => void;
}

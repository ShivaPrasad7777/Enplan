// Context interfaces for ProcessGroupBox effects - extracted to reduce parameter count
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';

export interface ProcessGroupBoxEffectState {
  state: ProcessGroupBoxState;
  configuration: ConfigurationHandlers;
  name: string;
  id: string;
  isProcessor: boolean;
  triggerConfigure: number | undefined;
}

export interface ProcessGroupBoxEffectHandlers {
  onConfigurationSliderStateChange: ((isOpen: boolean) => void) | undefined;
  configSetters: any;
  processorConfigSetters: any;
  handleConfigure: () => Promise<void>;
  setApplySuccessful?: (success: boolean) => void; // Callback to mark apply as successful
}


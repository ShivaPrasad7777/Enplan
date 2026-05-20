// Helper functions for ProcessGroupBox callback logic - extracted to reduce cognitive complexity
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

/**
 * Creates value click handler
 */
export const createValueClickHandler = (state: ProcessGroupBoxState) => {
  return (e: React.MouseEvent, propertyName: string, value: string) => {
    e.stopPropagation();
    console.debug('[createValueClickHandler] click', { propertyName, value });
    state.setSelectedValueProperty({
      name: propertyName,
      value: value || ''
    });
    state.setValueDropdownText(value || '');
    state.setValueSetEmptyString(false);
    state.setValueDropdownAnchor(e.currentTarget as HTMLElement);
  };
};

/**
 * Creates edit click handler
 */
export const createEditClickHandler = (state: ProcessGroupBoxState) => {
  return (e: React.MouseEvent, propertyName: string, value: string) => {
    e.stopPropagation();
    state.setSelectedProperty({
      name: propertyName,
      value: value || ''
    });
    state.setParameterName(propertyName);
    state.setParameterValue(value || '');
    state.setSetEmptyString(false);
    state.setSensitiveValue('No');
    state.setParameterDescription('');
    state.setShowEditParameterPanel(true);
  };
};

/**
 * Creates delete click handler
 */
export const createDeleteClickHandler = (state: ProcessGroupBoxState) => {
  return (e: React.MouseEvent, propertyName: string) => {
    e.stopPropagation();
    state.setProperties(prev => {
      const newProps = { ...prev };
      delete newProps[propertyName];
      return newProps;
    });
  };
};

/**
 * Creates load component data handler
 */
export const createLoadComponentDataHandler = (
  name: string,
  configSetters: any,
  state: ProcessGroupBoxState,
  componentId?: string
) => {
  return (component: any) => {
    const { loadComponentDataIntoState } = require('./ProcessGroupBoxComponentDataUtils');
    loadComponentDataIntoState(component, name, {
      ...configSetters,
      setInitialValues: state.setInitialValues,
    }, componentId);
  };
};

/**
 * Creates menu click handler
 */
export const createMenuClickHandler = (
  onClick: ((id: string, name: string) => void) | undefined,
  id: string,
  name: string,
  setAnchorEl: (el: HTMLElement | null) => void
) => {
  return (event: React.MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    if (onClick) {
      onClick(id, name);
    }
    setAnchorEl(event.currentTarget);
  };
};

/**
 * Creates config tab change handler
 */
export const createConfigTabChangeHandler = (state: ProcessGroupBoxState) => {
  return (event: React.SyntheticEvent, newValue: number) => {
    event.stopPropagation();
    console.log('[ProcessGroupBox] Tab change requested:', newValue, 'current value:', state.configTabValue);
    state.setConfigTabValue(newValue);
    console.log('[ProcessGroupBox] Tab value set to:', newValue);
  };
};

/**
 * Creates verification handler
 */
export const createVerificationHandler = (
  isProcessor: boolean,
  id: string,
  state: ProcessGroupBoxState
) => {
  return async () => {
    if (!isProcessor) {
      console.warn('[Verification] Verification is only available for processors');
      return;
    }

    const { handleProcessorVerification } = require('./ProcessGroupBoxVerificationHandler');
    await handleProcessorVerification({
      processorId: id,
      properties: state.properties,
      setIsVerifying: state.setIsVerifying,
      setVerificationResult: state.setVerificationResult,
    });
  };
};


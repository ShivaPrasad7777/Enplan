// Custom hook for ProcessGroupBox memoized values - extracted to reduce cognitive complexity
import { useMemo, useCallback } from 'react';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';
import { createConfigSettersMemo, createProcessorSettersMemo, createProcessorConfigSettersMemo } from './ProcessGroupBoxMemoHelpers';
import { createValueClickHandler, createEditClickHandler, createDeleteClickHandler, createMenuClickHandler, createConfigTabChangeHandler, createVerificationHandler } from './ProcessGroupBoxCallbackHelpers';
import { createPropertiesRowData, createPropertiesColumnDefs, createPropertiesDefaultColDef, createPropertiesGridOptions, createCellRenderers } from './ProcessGroupBoxGridHelpers';
import { createValuesChangedContext } from './ProcessGroupBoxContextHelpers';
import { createProcessorConfigureHandler, createProcessGroupConfigureHandler } from './ProcessGroupBoxConfigureHandlers';
import { createActionHandlers, ProcessGroupBoxActionHandlers } from './ProcessGroupBoxActionHelpers';

/**
 * Context for ProcessGroupBox memoized values
 */
export interface ProcessGroupBoxMemoizedContext {
  state: ProcessGroupBoxState;
  configuration: ConfigurationHandlers;
  isProcessor: boolean;
  id: string;
  name: string;
  onClick: ((id: string, name: string) => void) | undefined;
  setAnchorEl: (el: HTMLElement | null) => void;
  onConfigure: (() => void) | undefined;
  parentGroupId?: string;
  selectedBoxId?: string;
  isSelected?: boolean;
  isInsideProcessGroupViewingProcessors?: boolean;
  processGroupId?: string;
}


/**
 * Hook to get all memoized values for ProcessGroupBox
 */
export const useProcessGroupBoxMemoizedValues = (
  context: ProcessGroupBoxMemoizedContext,
  externalActionHandlers: ProcessGroupBoxActionHandlers
) => {
  const { state, configuration, isProcessor, id, name, onClick, setAnchorEl, onConfigure, parentGroupId, selectedBoxId, isSelected, isInsideProcessGroupViewingProcessors, processGroupId } = context;
  const { handleCopyProcessGroup, handleStartProcessGroup, handleStopProcessGroup, handleEnableProcessGroup, handleDisableProcessGroup } = externalActionHandlers;
  const handleValueClick = useCallback(
    createValueClickHandler(state),
    [state]
  );

  const handleEditClick = useCallback(
    createEditClickHandler(state),
    [state]
  );

  const handleDeleteClick = useCallback(
    createDeleteClickHandler(state),
    [state.setProperties]
  );

  const cellRenderers = useMemo(
    () => createCellRenderers(handleValueClick, handleEditClick, handleDeleteClick),
    [handleValueClick, handleEditClick, handleDeleteClick]
  );

  const propertiesRowData = useMemo(
    () => createPropertiesRowData(state.properties),
    [state.properties]
  );

  const propertiesColumnDefs = useMemo(
    () => createPropertiesColumnDefs(cellRenderers.propertyCellRenderer, cellRenderers.valueCellRenderer, cellRenderers.actionsCellRenderer),
    [cellRenderers]
  );

  const propertiesDefaultColDef = useMemo(
    () => createPropertiesDefaultColDef(),
    []
  );

  const propertiesGridOptions = useMemo(
    () => createPropertiesGridOptions(),
    []
  );

  const configSetters = useMemo(() => createConfigSettersMemo(configuration, state), [configuration, state.setConfigTabValue]);

  const processorSetters = useMemo(() => createProcessorSettersMemo(state), [
    state.setSchedulingStrategy,
    state.setConcurrentTasks,
    state.setRunSchedule,
    state.setExecution,
    state.setBulletinLevel,
    state.setSuccessTerminate,
    state.setSuccessRetry,
    state.setRelationshipsTerminate,
    state.setRelationshipsRetry,
    state.setProperties,
    state.setInitialValues
  ]);

  const processorConfigSettersMemo = useMemo(
    () => createProcessorConfigSettersMemo(configuration, processorSetters),
    [configuration, processorSetters]
  );

  const handleConfigure = useMemo(
    () => isProcessor
      ? createProcessorConfigureHandler(id, name, processorConfigSettersMemo, state, onConfigure)
      : createProcessGroupConfigureHandler(state, onConfigure, parentGroupId, selectedBoxId, isSelected, isInsideProcessGroupViewingProcessors, processGroupId),
    [isProcessor, id, name, processorConfigSettersMemo, state, onConfigure, parentGroupId, selectedBoxId, isSelected, isInsideProcessGroupViewingProcessors, processGroupId]
  );

  const handleMenuClick = useCallback(
    createMenuClickHandler(onClick, id, name, setAnchorEl),
    [onClick, id, name, setAnchorEl]
  );

  const handleConfigTabChange = useCallback(
    createConfigTabChangeHandler(state),
    [state.setConfigTabValue]
  );

  const configName = configuration.configName;
  const valuesChangedContext = useMemo(
    () => createValuesChangedContext(state, isProcessor, configName, name, configuration),
    [state, isProcessor, configName, name, configuration]
  );

  const handleVerification = useCallback(
    createVerificationHandler(isProcessor, id, state),
    [isProcessor, id, state.properties, state.setIsVerifying, state.setVerificationResult]
  );

  const actionHandlers = useMemo(
    () => createActionHandlers(
      state,
      {
        handleCopyProcessGroup,
        handleStartProcessGroup,
        handleStopProcessGroup,
        handleEnableProcessGroup,
        handleDisableProcessGroup,
        handleConfigure: handleConfigure as () => Promise<void>,
      }
    ),
    [state, handleCopyProcessGroup, handleStartProcessGroup, handleStopProcessGroup, handleEnableProcessGroup, handleDisableProcessGroup, handleConfigure]
  );

  return {
    cellRenderers,
    propertiesRowData,
    propertiesColumnDefs,
    propertiesDefaultColDef,
    propertiesGridOptions,
    configSetters,
    processorSetters,
    processorConfigSettersMemo,
    handleConfigure,
    handleMenuClick,
    handleConfigTabChange,
    valuesChangedContext,
    handleVerification,
    actionHandlers,
    handleValueClick,
    handleEditClick,
    handleDeleteClick,
  };
};

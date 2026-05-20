import React, { useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Box, Menu, TextField as MuiTextField } from '@mui/material'; // Import MUI components directly here since they're used in the configuration panel content
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));
import { ArrowUp, Asterisk, Checkmark, WarningOther, Help, InformationFilled, TrashCan } from '@carbon/icons-react';
import NotificationAlert from 'commonApp/NotificationAlert';
import Panel from 'commonApp/Panel';
import ReusablePanel from '../common/ReusablePanel';
import CustomCheckbox from 'commonApp/CustomCheckbox';
import { nifiApiService } from '../../api/nifi/nifiApiService';
import './ProcessGroupBox.css';
import './ProcessGroupBox.scss';
 
import ButtonComposer from 'commonApp/ButtonComposer';
import { TEXT_FIELD_SX } from './processGroupConfigUtils';
import FormFieldLabel from './FormFieldLabel';
import StandardTextField from './StandardTextField';
import StandardSelectField from './StandardSelectField';
import { useArrowDragDrop } from './useArrowDragDrop';
import { ArrowDragOverlay } from './ArrowDragOverlay';
import { ProcessGroupBoxProps } from './ProcessGroupBoxTypes';
import { handleAddPropertyForProcessor, handleAddPropertyForProcessGroup } from './ProcessGroupBoxAddPropertyHandlers';
import { useProcessGroupBoxMenuState } from './useProcessGroupBoxMenuState';
import { useProcessGroupBoxActions } from './useProcessGroupBoxActions';
import { useProcessGroupBoxConfiguration } from './useProcessGroupBoxConfiguration';
import { useApplyButtonState } from './useProcessGroupBoxRenderLogic';
import { useProcessGroupBoxEventHandlers } from './useProcessGroupBoxEventHandlers';
import { useProcessGroupBoxStyles, useProcessGroupBoxClassName } from './useProcessGroupBoxStyles';
import { ProcessGroupBoxEventHandlersContext } from './ProcessGroupBoxEventHandlersContext';
import { useProcessGroupBoxValuesChanged } from './useProcessGroupBoxValuesChanged';
import { useProcessGroupBoxState } from './useProcessGroupBoxState';
import { ProcessGroupBoxConfigurationContent } from './ProcessGroupBoxConfigurationContent';
import { ValueDropdownPopover } from './ValueDropdownPopover';
import { handleMenuItemClickAction } from './ProcessGroupBoxActionHelpers';
import { useProcessGroupBoxEffects } from './ProcessGroupBoxEffectSetup';
import { ProcessGroupBoxEffectState, ProcessGroupBoxEffectHandlers } from './ProcessGroupBoxEffectContext';
import { useProcessGroupBoxMemoizedValues } from './useProcessGroupBoxMemoizedValues';
import { ProcessGroupBoxHeader } from './ProcessGroupBoxHeader';
import { ProcessGroupBoxProcessGroupHeader } from './ProcessGroupBoxProcessGroupHeader';
import { ProcessGroupBoxStatistics } from './ProcessGroupBoxStatistics';
import { ProcessGroupBoxProcessorMenuItems } from './ProcessGroupBoxProcessorMenuItems';
import { ProcessGroupBoxProcessGroupMenuItems } from './ProcessGroupBoxProcessGroupMenuItems';
import { mapSchedulingStrategyToAPI, mapExecutionNodeToAPI, mapBulletinLevelToAPI } from './processorConfigUtils';
import { ProcessGroupBoxTabButton } from './ProcessGroupBoxTabButton';
import { ProcessGroupBoxRadioGroup } from './ProcessGroupBoxRadioGroup';
import { ProcessGroupBoxIconButton } from './ProcessGroupBoxIconButton';


const ProcessGroupBox: React.FC<ProcessGroupBoxProps> = ({
  id,
  name,
  position,
  runningCount,
  stoppedCount,
  invalidCount,
  disabledCount,
  activeRemotePortCount,
  inactiveRemotePortCount,
  queued,
  input,
  read,
  written,
  output,
  upToDateCount,
  locallyModifiedCount,
  staleCount,
  locallyModifiedAndStaleCount,
  syncFailureCount,
  onMouseDown,
  onDoubleClick,
  onClick,
  isDragging,
  isSelected = false,
  onDelete,
  onCopy,
  setCopyResponse,
  onConfigure,
  parentGroupId,
  triggerConfigure,
  isProcessor = false,
  processorType = '',
  bundleGroup = '',
  bundleArtifact = '',
  bundleVersion = '',
  taskTime = '0 / 00:00:00.000',
  onConnectionStart,
  onConnectionEnd,
  isHighlighted = false,
  onMouseEnterForConnection,
  onMouseLeaveForConnection,
  onConfigurationSliderStateChange,
  setProcessorsWithReposition,
  initialDisabledState = false,
  relationships = [],
}) => {
  // Menu state management - extracted to custom hook to reduce complexity
  const menuState = useProcessGroupBoxMenuState();
  const {
    anchorEl,
    versionAnchorEl,
    downloadAnchorEl,
    replayAnchorEl,
    isVersionHovered,
    isSubmenuHovered,
    isDownloadHovered,
    isDownloadSubmenuHovered,
    setAnchorEl,
    handleMenuClose,
    handleRegularMenuItemHover,
    handleVersionMouseEnter,
    handleVersionMouseLeave,
    handleSubmenuMouseEnter,
    handleSubmenuMouseLeave,
    handleDownloadMouseEnter,
    handleDownloadMouseLeave,
    handleDownloadSubmenuMouseEnter,
    handleDownloadSubmenuMouseLeave,
    handleReplayMouseEnter,
    handleReplayMouseLeave,
    handleReplaySubmenuMouseEnter,
    handleReplaySubmenuMouseLeave,
  } = menuState;
  
  // All state management - extracted to custom hook to reduce cognitive complexity
  // Using state object directly eliminates duplication between return statement and destructuring
  const state = useProcessGroupBoxState(initialDisabledState);
  
  // Arrow drag and drop functionality
  const {
    isDraggingArrow,
    arrowDragPosition,
    arrowBoxRef,
    handleArrowMouseDown,
  } = useArrowDragDrop({
    isProcessor,
    processorId: id,
    position,
    onConnectionStart,
    onConnectionEnd,
    onMouseLeaveForConnection,
  });
  
  // Configuration state - extracted to custom hook to reduce complexity
  const configuration = useProcessGroupBoxConfiguration(
    name,
    state.setConfigTabValue,
    state.setShowConfigurationSlider,
    onCopy,
    state.initialValues
  );
  const {
    configName,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
    handleConfigReset,
    handleConfigApply: handleConfigApplyBase,
  } = configuration;
  
  // Ref to track if apply was successful (to skip form reset)
  const applySuccessfulRef = React.useRef(false);
  
  // Wrap handleConfigApply to pass id and set apply success flag
  // For processors, use processor-specific handler; for process groups, use the base handler
  const handleConfigApply = useCallback(async () => {
    try {
      applySuccessfulRef.current = false; // Reset flag
      
      if (isProcessor) {
        // Processor-specific apply handler
        // Build processor config from state (don't include name - it's passed separately)
        // Always send all fields - updateProcessor will merge with existing and use defaults if needed
        const concurrentTasksNum = parseInt(state.concurrentTasks, 10);
        
        // Build autoTerminatedRelationships and retriedRelationships from dynamic state
        const autoTerminatedRelationships = Object.keys(state.relationshipsTerminate)
          .filter(key => state.relationshipsTerminate[key]);
        const retriedRelationships = Object.keys(state.relationshipsRetry)
          .filter(key => state.relationshipsRetry[key]);
        
        const processorConfig = {
          // Send all fields - updateProcessor will handle defaults and merging
          penaltyDuration: state.penaltyDuration,
          yieldDuration: state.yieldDuration,
          bulletinLevel: mapBulletinLevelToAPI(state.bulletinLevel || 'WARN'),
          schedulingStrategy: mapSchedulingStrategyToAPI(state.schedulingStrategy || 'Timer driven'),
          concurrentlySchedulableTaskCount: (!isNaN(concurrentTasksNum) && concurrentTasksNum > 0) ? concurrentTasksNum : undefined,
          schedulingPeriod: state.runSchedule,
          executionNode: mapExecutionNodeToAPI(state.execution || 'All nodes'),
          autoTerminatedRelationships,
          retriedRelationships,
          properties: state.properties || {},
        };
        
        console.log('[Processor Apply] Updating processor:', id);
        console.log('[Processor Apply] Config:', processorConfig);
        
        await nifiApiService.updateProcessor(id, processorConfig, configuration.comments, configName);
        
        console.log('[Processor Apply] Processor updated successfully');
      } else {
        // Process group apply handler
        await handleConfigApplyBase(id, onCopy, state.setShowConfigurationSlider);
      }
      
      applySuccessfulRef.current = true; // Mark as successful
      
      // Close the slider after successful apply
      state.setShowConfigurationSlider(false);
      
      if (onCopy) {
        onCopy();
      }
    } catch (error) {
      applySuccessfulRef.current = false; // Mark as failed
      console.error('[Processor Apply] Failed to apply configuration:', error);
      throw error;
    }
  }, [isProcessor, handleConfigApplyBase, id, onCopy, state, configName, configuration.comments]);
  
  /**
   * Helper function to reset processor-specific fields
   * Extracted to reduce cognitive complexity
   */
  const resetProcessorFields = useCallback((initialValues: any, state: any) => {
    const setString = (setter: (v: string) => void, value: any) => setter(value as string);
    const setBoolean = (setter: (v: boolean) => void, value: any) => setter(value as boolean);
    const setObject = (setter: (v: Record<string, any>) => void, value: any) => setter(value as Record<string, any>);

    if (initialValues.schedulingStrategy !== undefined) setString(state.setSchedulingStrategy, initialValues.schedulingStrategy);
    if (initialValues.concurrentTasks !== undefined) setString(state.setConcurrentTasks, initialValues.concurrentTasks);
    if (initialValues.runSchedule !== undefined) setString(state.setRunSchedule, initialValues.runSchedule);
    if (initialValues.execution !== undefined) setString(state.setExecution, initialValues.execution);
    if (initialValues.bulletinLevel !== undefined) setString(state.setBulletinLevel, initialValues.bulletinLevel);
    if (initialValues.relationshipsTerminate !== undefined) setObject(state.setRelationshipsTerminate, initialValues.relationshipsTerminate);
    if (initialValues.relationshipsRetry !== undefined) setObject(state.setRelationshipsRetry, initialValues.relationshipsRetry);
    if (initialValues.successTerminate !== undefined) setBoolean(state.setSuccessTerminate, initialValues.successTerminate);
    if (initialValues.successRetry !== undefined) setBoolean(state.setSuccessRetry, initialValues.successRetry);
    if (initialValues.properties !== undefined) setObject(state.setProperties, initialValues.properties);
  }, []);

  /** 
   * Wrap handleConfigReset to also reset processor-specific fields
   * This ensures all processor fields (scheduling, settings, relationships, properties) 
   * are properly reset to their initial values when the Reset button is clicked
   */
  const handleConfigResetWrapper = useCallback(() => {
    // Reset process group configuration fields (name, comments, etc.)
    handleConfigReset();

    // If it's a processor, also reset processor-specific fields
    if (isProcessor && state.initialValues) {
      resetProcessorFields(state.initialValues, state);
    }
  }, [handleConfigReset, isProcessor, state, resetProcessorFields]);
  
  // Action handlers - extracted to custom hook to reduce complexity
  const actions = useProcessGroupBoxActions({
    id,
    name,
    position,
    parentGroupId,
    isProcessor,
    onCopy,
    setCopyResponse,
    onDelete,
    setIsBoxDisabled: state.setIsBoxDisabled,
    setShowDeleteWarning: state.setShowDeleteWarning,
    setProcessorsWithReposition,
  });
  const {
    handleCopyProcessGroup,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = actions;

  // Memoized values - extracted to custom hook to reduce complexity
  // Create a temporary handleConfigure for the initial call
  const tempHandleConfigure = useCallback(async () => {
    // This will be replaced by the actual handleConfigure from memoizedValues
  }, []);

  // Get the actual selectedBoxId from props if available, otherwise use id if selected
  // This helps determine if processors are selected when inside a process group
  const actualSelectedBoxId = isSelected ? id : undefined;
  
  const memoizedValues = useProcessGroupBoxMemoizedValues(
    {
      state,
      configuration,
      isProcessor,
      id,
      name,
      onClick,
      setAnchorEl,
      onConfigure,
      parentGroupId,
      selectedBoxId: actualSelectedBoxId,
      isSelected,
      // If parentGroupId exists and this is a process group (not a processor), 
      // we're likely inside a process group viewing processors
      isInsideProcessGroupViewingProcessors: !isProcessor && !!parentGroupId,
      processGroupId: !isProcessor ? id : undefined,
    },
    {
      handleCopyProcessGroup,
      handleStartProcessGroup,
      handleStopProcessGroup,
      handleEnableProcessGroup,
      handleDisableProcessGroup,
      handleConfigure: tempHandleConfigure,
    }
  );

  const {
    propertiesRowData,
    propertiesColumnDefs,
    propertiesDefaultColDef,
    propertiesGridOptions,
    configSetters,
    processorConfigSettersMemo,
    handleConfigure,
    handleMenuClick,
    handleConfigTabChange,
    valuesChangedContext,
    handleVerification,
    actionHandlers,
  } = memoizedValues;

  const processorConfigSetters = processorConfigSettersMemo;
  
  const menuOpen = Boolean(anchorEl);
  const versionMenuOpen = Boolean(versionAnchorEl);
  const downloadMenuOpen = Boolean(downloadAnchorEl);
  const replayMenuOpen = Boolean(replayAnchorEl);

  // All effects - extracted to reduce cognitive complexity
  const effectState: ProcessGroupBoxEffectState = {
    state,
    configuration,
    name,
    id,
    isProcessor,
    triggerConfigure,
  };
  const effectHandlers: ProcessGroupBoxEffectHandlers = {
    onConfigurationSliderStateChange,
    configSetters,
    processorConfigSetters,
    handleConfigure,
    setApplySuccessful: (_success: boolean) => {
      // This will be used by the effect to skip reset
      // We'll access applySuccessfulRef directly in the effect
    },
  };
  useProcessGroupBoxEffects(effectState, effectHandlers);

  // Listen for external enable/disable events (for example toolbar actions)
  // and update local disabled state so the card UI reflects changes immediately.
  useEffect(() => {
    const handler = (ev: Event) => {
      try {
        const detail = (ev as CustomEvent)?.detail as { id: string; disabled: boolean } | undefined;
        if (!detail) return;
        if (detail.id === id) {
          state.setIsBoxDisabled(Boolean(detail.disabled));
        }
      } catch (e) {
        // ignore
      }
    };

    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.addEventListener('process-box-disabled-changed', handler as EventListener);
    }
    return () => {
      try { window.removeEventListener('process-box-disabled-changed', handler as EventListener); } catch {};
    };
  }, [id, state]);

  // Manage body class for panel open state (for blur effects and z-index management)
  useEffect(() => {
    if (state.showConfigurationSlider) {
      document.body.classList.add('panel-open');
    } else {
      document.body.classList.remove('panel-open');
    }
    return () => {
      document.body.classList.remove('panel-open');
    };
  }, [state.showConfigurationSlider]);

  const hasValuesChanged = useProcessGroupBoxValuesChanged(valuesChangedContext);
  
  // Apply button state - extracted to reduce cognitive complexity
  const isApplyDisabled = useApplyButtonState(
    isProcessor,
    configName,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
    hasValuesChanged
  );

  const handleMenuItemClick = useCallback(async (action: string, event: React.MouseEvent) => {
    await handleMenuItemClickAction(action, event, actionHandlers as unknown as Record<string, () => Promise<void> | void>, id, handleMenuClose);
  }, [actionHandlers, id, handleMenuClose]);

  // Event handlers - extracted to reduce cognitive complexity
  const eventHandlersContext: ProcessGroupBoxEventHandlersContext = {
    isBoxDisabled: state.isBoxDisabled,
    onClick,
    onDoubleClick,
    onMouseDown,
    id,
    name,
    isProcessor,
    onMouseEnterForConnection,
    onMouseLeaveForConnection,
  };
  const {
    handleBoxClick,
    handleBoxMouseDown,
    handleBoxDoubleClick,
    handleMouseEnter,
    handleMouseLeave,
  } = useProcessGroupBoxEventHandlers(eventHandlersContext);

  // Box styles - extracted to reduce cognitive complexity
  const boxStyles = useProcessGroupBoxStyles(isSelected, isHighlighted, state.isBoxDisabled);
  const boxClassName = useProcessGroupBoxClassName(isDragging, isSelected, state.isBoxDisabled);

  return (
    <Box
      className={boxClassName}
      data-testid="process-group-box"
      data-selected={isSelected}
      data-box-id={id}
      data-processor-id={isProcessor ? id : undefined}
      data-disabled={state.isBoxDisabled}
      onMouseDown={handleBoxMouseDown}
      onClick={handleBoxClick}
      onDoubleClick={handleBoxDoubleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      sx={{
        ...boxStyles,
        pointerEvents: 'auto', // Ensure card is interactive
      }}
    >
      {/* Header - Different for Processors vs Process Groups */}
      {isProcessor ? (
        <>
          <ArrowDragOverlay
            isDragging={isDraggingArrow}
            position={arrowDragPosition}
            arrowBoxRef={arrowBoxRef}
          />
          <ProcessGroupBoxHeader
            isProcessor={isProcessor}
            name={name}
            processorType={processorType}
            bundleGroup={bundleGroup}
            bundleArtifact={bundleArtifact}
            bundleVersion={bundleVersion}
            isDraggingArrow={isDraggingArrow}
            arrowDragPosition={arrowDragPosition || { x: 0, y: 0 }}
            arrowBoxRef={arrowBoxRef as React.RefObject<HTMLDivElement>}
            handleArrowMouseDown={handleArrowMouseDown}
            headerRef={state.headerRef as React.RefObject<HTMLDivElement>}
            processorId={id}
            // Pass `isBoxDisabled` down so header rendering and arrow drag
            // behavior can immediately reflect the processor's disabled state
            // after enable/disable actions (avoids requiring full page refresh).
            isBoxDisabled={state.isBoxDisabled}
          />
        </>
      ) : (
        <ProcessGroupBoxProcessGroupHeader
          name={name}
          activeRemotePortCount={activeRemotePortCount}
          inactiveRemotePortCount={inactiveRemotePortCount}
          runningCount={runningCount}
          stoppedCount={stoppedCount}
          invalidCount={invalidCount}
          disabledCount={disabledCount}
          // Pass `isBoxDisabled` to the process group header so toolbar
          // icons and status buttons can render disabled appearance and
          // suppress interactions when appropriate.
          isBoxDisabled={state.isBoxDisabled}
        />
      )}

      {/* Statistics Section */}
      <ProcessGroupBoxStatistics
        isProcessor={isProcessor}
        queued={queued}
        input={input}
        read={read}
        written={written}
        output={output}
        taskTime={taskTime}
      />

      {/* Bottom Icons Row */}
      <Box
        data-menu-container
        sx={{
          display: 'flex',
          gap: '4px',
      padding: '6px 12px',
          backgroundColor: 'rgba(250, 250, 249, 1)',
          fontSize: '11px',
          color: '#5a5a5a',
          alignItems: 'center',
          pointerEvents: 'auto', // Always allow menu container to be interactive
        }}
      >
      {/* Footer Icons - Only show for process groups, not processors */}
      {!isProcessor && (
        <Box
          sx={{
            display: 'flex',
            gap: '4px',
            alignItems: 'center',
            opacity: state.isBoxDisabled ? 0.6 : 1,
            pointerEvents: state.isBoxDisabled ? 'none' : 'auto',
          }}
        >
          <ButtonComposer
            buttons={[
              { icon: <Checkmark size={18} style={{ color: '#5a5a5a' }} />, text: String(upToDateCount), tooltip: 'Up to date', variant: 'icon-text', sx: { display: 'flex', alignItems: 'center', gap: '6px', marginRight: '0px', paddingTop: '1px', paddingBottom: '1px', paddingLeft: '2px', paddingRight: '4px', borderRadius: '4px', cursor: 'default', width: 'auto', minWidth: 0, minHeight: 0, '&:hover': { backgroundColor: '#f0f0f0' } }, contentSx: { gap: '6px', width: 'auto' }, textSx: { fontSize: '11px', color: '#5a5a5a' } },
              { icon: <Asterisk size={18} style={{ color: '#5a5a5a' }} />, text: String(locallyModifiedCount), tooltip: 'Locally modified', variant: 'icon-text', sx: { display: 'flex', alignItems: 'center', gap: '6px', marginRight: '0px', paddingTop: '1px', paddingBottom: '1px', paddingLeft: '2px', paddingRight: '4px', borderRadius: '4px', cursor: 'default', width: 'auto', minWidth: 0, minHeight: 0, '&:hover': { backgroundColor: '#f0f0f0' } }, contentSx: { gap: '6px', width: 'auto' }, textSx: { fontSize: '11px', color: '#5a5a5a' } },
              { icon: <ArrowUp size={18} style={{ color: '#5a5a5a' }} />, text: String(staleCount), tooltip: 'Stale', variant: 'icon-text', sx: { display: 'flex', alignItems: 'center', gap: '6px', marginRight: '0px', paddingTop: '1px', paddingBottom: '1px', paddingLeft: '2px', paddingRight: '4px', borderRadius: '4px', cursor: 'default', width: 'auto', minWidth: 0, minHeight: 0, '&:hover': { backgroundColor: '#f0f0f0' } }, contentSx: { gap: '6px', width: 'auto' }, textSx: { fontSize: '11px', color: '#5a5a5a' } },
              { icon: <WarningOther size={18} style={{ color: '#5a5a5a' }} />, text: String(locallyModifiedAndStaleCount), tooltip: 'Locally modified & stale', variant: 'icon-text', sx: { display: 'flex', alignItems: 'center', gap: '6px', marginRight: '0px', paddingTop: '1px', paddingBottom: '1px', paddingLeft: '2px', paddingRight: '4px', borderRadius: '4px', cursor: 'default', width: 'auto', minWidth: 0, minHeight: 0, '&:hover': { backgroundColor: '#f0f0f0' } }, contentSx: { gap: '6px', width: 'auto' }, textSx: { fontSize: '11px', color: '#5a5a5a' } },
              { icon: <Help size={18} style={{ color: '#5a5a5a' }} />, text: String(syncFailureCount), tooltip: 'Sync failures', variant: 'icon-text', dividerAfter: false, sx: { display: 'flex', alignItems: 'center', gap: '6px', marginRight: '0px', paddingTop: '1px', paddingBottom: '1px', paddingLeft: '2px', paddingRight: '4px', borderRadius: '4px', cursor: 'default', width: 'auto', minWidth: 0, minHeight: 0, '&:hover': { backgroundColor: '#f0f0f0' } }, contentSx: { gap: '6px', width: 'auto' }, textSx: { fontSize: '11px', color: '#5a5a5a' } },
            ]}
            showDividers={true}
            containerSx={{ gap: '4px' }}
            dividerSx={{ width: '1px', minWidth: '1px', maxWidth: '1px', height: '16px', backgroundColor: '#e0e0e0', marginLeft: '6px', marginRight: '8px', alignSelf: 'center' }}
          />
        </Box>
      )}
      
      {/* More Options Menu - Always visible and functional */}
      <Box
        data-menu-button
        onClick={handleMenuClick}
        sx={{
          marginLeft: 'auto',
          cursor: 'pointer',
          padding: '2px 4px',
          pointerEvents: 'auto !important', // Always allow menu to be clickable
          opacity: '1 !important', // Always fully visible
          visibility: 'visible !important', // Ensure visibility
          display: 'flex !important', // Ensure display
          zIndex: 10, // Ensure it's on top
          '&:hover': { backgroundColor: '#f5f5f5', borderRadius: '2px' },
        }}
      >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
            <circle cx="9" cy="4" r="1.5" fill="#5a5a5a"/>
            <circle cx="9" cy="9" r="1.5" fill="#5a5a5a"/>
            <circle cx="9" cy="14" r="1.5" fill="#5a5a5a"/>
          </svg>
      </Box>
      </Box>

      {/* Dropdown Menu */}
      <Menu
        anchorEl={anchorEl}
        open={menuOpen}
        onClose={(event: any) => handleMenuClose(event)}
        onClick={(e) => e.stopPropagation()}
        className="process-group-menu"
        disableAutoFocusItem={true}
        slotProps={{
          list: {
            className: 'process-group-menu__list',
          },
          paper: {
            className: 'process-group-menu__paper',
          }
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        {isProcessor ? (
          <ProcessGroupBoxProcessorMenuItems
            isSelected={isSelected}
            handleMenuItemClick={handleMenuItemClick}
            handleRegularMenuItemHover={handleRegularMenuItemHover}
            replayAnchorEl={replayAnchorEl}
            replayMenuOpen={replayMenuOpen}
            handleReplayMouseEnter={(e) => handleReplayMouseEnter(e)}
            handleReplayMouseLeave={() => handleReplayMouseLeave()}
            handleReplaySubmenuMouseEnter={handleReplaySubmenuMouseEnter}
            handleReplaySubmenuMouseLeave={handleReplaySubmenuMouseLeave}
            isBoxDisabled={state.isBoxDisabled}
          />
        ) : (
          <ProcessGroupBoxProcessGroupMenuItems
            isSelected={isSelected}
            isProcessor={isProcessor}
            // Propagate current disabled state into menu items so items
            // can be enabled/disabled or hidden immediately after actions.
            isBoxDisabled={state.isBoxDisabled}
            handleMenuItemClick={handleMenuItemClick}
            handleRegularMenuItemHover={handleRegularMenuItemHover}
            versionAnchorEl={versionAnchorEl}
            versionMenuOpen={versionMenuOpen}
            isVersionHovered={isVersionHovered}
            isSubmenuHovered={isSubmenuHovered}
            handleVersionMouseEnter={handleVersionMouseEnter}
            handleVersionMouseLeave={handleVersionMouseLeave}
            handleSubmenuMouseEnter={handleSubmenuMouseEnter}
            handleSubmenuMouseLeave={handleSubmenuMouseLeave}
            replayAnchorEl={replayAnchorEl}
            replayMenuOpen={replayMenuOpen}
            handleReplayMouseEnter={(e) => handleReplayMouseEnter(e)}
            handleReplayMouseLeave={() => handleReplayMouseLeave()}
            handleReplaySubmenuMouseEnter={handleReplaySubmenuMouseEnter}
            handleReplaySubmenuMouseLeave={handleReplaySubmenuMouseLeave}
            downloadAnchorEl={downloadAnchorEl}
            downloadMenuOpen={downloadMenuOpen}
            isDownloadHovered={isDownloadHovered}
            isDownloadSubmenuHovered={isDownloadSubmenuHovered}
            handleDownloadMouseEnter={handleDownloadMouseEnter}
            handleDownloadMouseLeave={handleDownloadMouseLeave}
            handleDownloadSubmenuMouseEnter={handleDownloadSubmenuMouseEnter}
            handleDownloadSubmenuMouseLeave={handleDownloadSubmenuMouseLeave}
          />
        )}
      </Menu>

      {/* Delete Warning Notification - render in portal so it overlays cards */}
      {typeof document !== 'undefined' && createPortal(
        <NotificationAlert
          open={state.showDeleteWarning}
          variant="warning"
          title="Warning"
          message={`Are you sure you want to delete this group "${name}"? Note: This action cannot be undone.`}
          onClose={handleDeleteCancel}
          actions={[
            { label: 'Cancel', onClick: handleDeleteCancel, emphasis: 'secondary' },
            { label: 'Accept', onClick: handleDeleteConfirm, emphasis: 'primary' },
          ]}
        />,
        document.body
      )}

      {/* Configuration Panel - Process Group or Processor */}
      {typeof document !== 'undefined' && createPortal(
        <Panel
          isOpen={state.showConfigurationSlider}
          onClose={() => state.setShowConfigurationSlider(false)}
          title={
            isProcessor 
              ? (() => {
                  const processorName = processorType ? (processorType.split('.').pop() ?? processorType) : name;
                  const version = bundleVersion ? ` ${bundleVersion}` : '';
                  return `Edit Processor | ${processorName}${version}`;
                })()
              : "Edit Processor Group"
          }
          resetButtonLabel="Reset"
          submitButtonLabel="Apply"
          onReset={handleConfigResetWrapper} // Use wrapper to reset both process group and processor fields
          onSubmit={handleConfigApply}
          showResetButton={true}
          showSubmitButton={true}
          submitButtonDisabled={isApplyDisabled} // Disable Apply when no changes or invalid input
          resetButtonDisabled={!hasValuesChanged} // Disable Reset when no changes have been made
          className="process-group-config-panel"
        >
        <Box 
          onDoubleClick={(e) => {
            // Prevent double-clicks on empty space from triggering events
            const target = e.target as HTMLElement;
            const isInteractiveElement = target.matches('input, select, textarea, button, a, [role="textbox"], [role="combobox"], [role="button"]') ||
                                       target.closest('input, select, textarea, button, a, .MuiInputBase-root, .MuiSelect-root, .MuiTextField-root, [role="textbox"], [role="combobox"], [role="button"]');
            
            // If clicking on empty space (not an interactive element), prevent the event
            if (!isInteractiveElement) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
          sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            height: '100%', 
            marginTop: '-16px', 
            marginLeft: '-16px', 
            marginRight: '-16px',
            pointerEvents: 'auto',
            // Ensure all form fields are fully interactive
            // IMPORTANT: Exclude checkbox inputs from text cursor rule
           
            '& input:not([type="checkbox"]), & select, & textarea, & [role="textbox"], & [role="combobox"], & [role="button"]': {
              pointerEvents: 'auto !important',
              userSelect: 'text !important',
              WebkitUserSelect: 'text !important',
              cursor: 'text !important',
            },
            '& .MuiInputBase-root, & .MuiSelect-root, & .MuiTextField-root, & .MuiAutocomplete-root': {
              pointerEvents: 'auto !important',  // Checkboxes need pointer cursor, not text cursor, for proper UX
              '& input:not([type="checkbox"]), & select, & textarea': { 
                pointerEvents: 'auto !important',
                userSelect: 'text !important',
                WebkitUserSelect: 'text !important',
                cursor: 'text !important',
              },
            },
            // Explicitly ensure checkboxes always have pointer cursor, even if parent has text cursor
            '& .MuiCheckbox-root, & .MuiCheckbox-root *, & .custom-checkbox-icon, & .custom-checkbox-icon *': {
              cursor: 'pointer !important',
            },
          }}
          // Removed onClick handler - it was interfering with form field interactions
          // Form fields need to handle their own events without interference
          onMouseDown={(e) => {
            // Allow interactive elements (inputs, selects, textareas, buttons, links) to receive mouse events
            const target = e.target as HTMLElement;
            // If the click originated inside the value dropdown popover, allow it
            if (target.closest('.value-dropdown-popover')) {
              return;
            }
            const isInteractive = target.closest('input') ||
                                 target.closest('select') ||
                                 target.closest('textarea') ||
                                 target.closest('button') ||
                                 target.closest('a') ||
                                 target.closest('.MuiInputBase-root') ||
                                 target.closest('.MuiSelect-root') ||
                                 target.closest('.MuiTextField-root') ||
                                 target.closest('[role="textbox"]') ||
                                 target.closest('[role="combobox"]') ||
                                 target.closest('[role="button"]');
            if (isInteractive) {
              // Don't stop propagation for interactive elements - let them handle their own events
              return;
            }
            // For other elements, stop propagation to prevent backdrop clicks
            e.stopPropagation();
          }}
        >
          {/* Tabs */}
          <Box 
            sx={{ 
              borderBottom: 1, 
              borderColor: 'divider', 
              position: 'relative', 
              pointerEvents: 'auto !important',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              overflow: 'visible',
              zIndex: 10,
            }}
          >
            {/* Tab buttons container - flex: 0 prevents expansion beyond panel width (420px) */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0,
                height: '42px',
                padding: 0,
                flex: 0, // Changed from flex: 1 to prevent horizontal scroll in Edit Processor Group panel
                minWidth: 0, // Allows proper shrinking if needed
              }}
            >
              {isProcessor ? (
                <>
                  <ProcessGroupBoxTabButton
                    label="Settings"
                    value={0}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Settings tab"
                  />
                  <ProcessGroupBoxTabButton
                    label="Scheduling"
                    value={1}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Scheduling tab"
                  />
                  <ProcessGroupBoxTabButton
                    label="Properties"
                    value={2}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Properties tab"
                  />
                  <ProcessGroupBoxTabButton
                    label="Relationships"
                    value={3}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Relationships tab"
                  />
                  <ProcessGroupBoxTabButton
                    label="Comments"
                    value={4}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Comments tab"
                  />
                </>
              ) : (
                <>
                  <ProcessGroupBoxTabButton
                    label="Settings"
                    value={0}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Settings tab"
                  />
                  <ProcessGroupBoxTabButton
                    label="Comments"
                    value={1}
                    activeValue={state.configTabValue}
                    onTabChange={handleConfigTabChange}
                    ariaLabel="Comments tab"
                  />
                </>
              )}
            </Box>
            
            {/* Status Dropdown (only for processors) */}
            {isProcessor && (
              <>
                {/* Vertical Divider */}
                <Box
                  sx={{
                    width: '1px',
                    height: '16px',
                    backgroundColor: '#E0E0E0',
                    marginLeft: '4px', // Reduced gap to move closer to Comments tab
                    marginRight: '0px', // Small gap before dropdown
                    alignSelf: 'center',
                  }}
                />
                {/* Status Dropdown */}
                <Box
                  sx={{
                    minWidth: '100px', // Reduced width
                    maxWidth: '100px',
                    marginRight: '0px',
                    marginLeft: '0px',
                    '& .form-field': {
                      marginBottom: 0,
                    },
                    '& .form-field__label': {
                      display: 'none', // Hide label for inline dropdown
                    },
                    '& .MuiFormControl-root': {
                      marginTop: 0,
                    },
                    // Ensure full text is visible in select
                    '& .MuiSelect-select': {
                      paddingRight: '32px !important', // Make room for chevron icon
                      textOverflow: 'clip !important', // Show full text instead of ellipsis
                      overflow: 'visible !important',
                      whiteSpace: 'nowrap',
                    },
                    '& .MuiOutlinedInput-root': {
                      overflow: 'visible !important',
                    },
                  }}
                >
                  <StandardSelectField
                    id="processor-status"
                    value={state.status}
                    onChange={(value: string) => state.setStatus(value)}
                    options={['Invalid', 'Disabled']}
                    placeholder="Status"
                    required={false}
                    disabled={state.status === 'Invalid' || state.status === 'Disabled'}
                  />
                </Box>
              </>
            )}
            
            {/* Divider (only for process groups, not for processors) */}
            {!isProcessor && (
              <Box
                sx={{
                  width: '1px',
                  height: '16px',
                  backgroundColor: '#E0E0E0',
                  marginRight: '0px',
                  marginLeft: '-8px',
                }}
              />
            )}
          </Box>

          {/* Content */}
          <Box sx={{ 
            flex: 1, 
            overflowY: 'auto', 
            padding: '12px', 
            position: 'relative', 
            zIndex: 1,
            pointerEvents: 'auto',
            // Ensure form fields are fully interactive
            // IMPORTANT: Exclude checkbox inputs to prevent text cursor from overriding pointer cursor
            '& input:not([type="checkbox"]), & select, & textarea': {
              pointerEvents: 'auto !important',
              userSelect: 'text !important',
              WebkitUserSelect: 'text !important',
            },
            '& .MuiInputBase-root, & .MuiSelect-root, & .MuiTextField-root': {
              pointerEvents: 'auto !important',
            },
            // Explicitly ensure checkboxes always have pointer cursor
            '& .MuiCheckbox-root, & .MuiCheckbox-root *, & .custom-checkbox-icon, & .custom-checkbox-icon *': {
              cursor: 'pointer !important',
            },
          }}>
            <ProcessGroupBoxConfigurationContent
              isProcessor={isProcessor}
              configTabValue={state.configTabValue}
              state={state}
              configuration={configuration}
              id={id}
              processorType={processorType}
              bundleGroup={bundleGroup}
              bundleArtifact={bundleArtifact}
              bundleVersion={bundleVersion}
              propertiesRowData={propertiesRowData}
              propertiesColumnDefs={propertiesColumnDefs}
              propertiesDefaultColDef={propertiesDefaultColDef}
              propertiesGridOptions={propertiesGridOptions}
              handleVerification={handleVerification}
              relationships={relationships}
            />
          </Box>
            {/* Place ValueDropdownPopover inside the Panel so it shares the same DOM subtree
                as the panel contents. This ensures the Popover can be rendered with
                disablePortal and positioned correctly relative to the clicked cell. */}
            <ValueDropdownPopover
              state={state}
              showEditParameterPanel={state.showEditParameterPanel}
              selectedProperty={state.selectedProperty}
              processorId={id}
            />
        </Box>
        </Panel>,
        document.body
      )}

      {/* Add Property Panel */}
      <ReusablePanel
        isOpen={state.showAddPropertyPanel}
        onClose={() => state.setShowAddPropertyPanel(false)}
        title="Add Property"
        resetButtonLabel="Reset"
        submitButtonLabel="Submit"
        customClassName="edit-parameter-add-property-panel"
        onReset={() => {
          state.setNewPropertyName('');
          state.setNewPropertySensitiveValue('No');
        }}
        onSubmit={async () => {
          // Handle submit - add the new property
          if (!state.newPropertyName.trim()) {
            return;
          }

          const context = {
            newPropertyName: state.newPropertyName,
            isProcessor,
            processorId: id,
            setProperties: state.setProperties,
            setShowAddPropertyPanel: state.setShowAddPropertyPanel,
            setNewPropertyName: state.setNewPropertyName,
            setNewPropertySensitiveValue: state.setNewPropertySensitiveValue,
          };

          if (isProcessor) {
            try {
              await handleAddPropertyForProcessor(context);
            } catch (error: any) {
              console.error('[Add Property] Failed to get property descriptors:', error);
              // Still add the property even if API call fails (for backward compatibility)
              state.setProperties(prev => ({
                ...prev,
                [state.newPropertyName.trim()]: '',
              }));
              state.setShowAddPropertyPanel(false);
              state.setNewPropertyName('');
              state.setNewPropertySensitiveValue('No');
            }
          } else {
            handleAddPropertyForProcessGroup(context);
          }
        }}
        showResetButton={true}
        showSubmitButton={true}
        submitButtonDisabled={!state.newPropertyName.trim()}
        width="500px"
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '0' }}>
          {/* Property Name Field */}
          <Box>
            <FormFieldLabel htmlFor="new-property-name">Property Name</FormFieldLabel>
            <StandardTextField
              id="new-property-name"
              value={state.newPropertyName}
              onChange={(value: string) => state.setNewPropertyName(value)}
              placeholder="Property Name"
              required={true}
            />
          </Box>

          {/* Sensitive Value Radio Buttons */}
          <Box>
            <FormFieldLabel htmlFor="new-property-sensitive-value">Sensitive Value</FormFieldLabel>
            <ProcessGroupBoxRadioGroup
              name="new-property-sensitive-value"
              value={state.newPropertySensitiveValue}
              onChange={state.setNewPropertySensitiveValue}
              disabled={true}
              yesId="new-property-sensitive-yes"
              noId="new-property-sensitive-no"
            />
          </Box>
        </Box>
      </ReusablePanel>

      {/* Edit Parameter Panel */}
      <ReusablePanel
        isOpen={state.showEditParameterPanel}
        onClose={() => state.setShowEditParameterPanel(false)}
        title="Edit Parameter"
        resetButtonLabel="Reset"
        submitButtonLabel="Submit"
        customClassName="edit-parameter-add-property-panel"
        onReset={() => {
          if (state.selectedProperty) {
            state.setParameterName(state.selectedProperty.name);
            state.setParameterValue(state.selectedProperty.value);
            state.setSetEmptyString(false);
            state.setSensitiveValue('No');
            state.setParameterDescription('');
          }
        }}
        onSubmit={() => {
          // Handle submit - update the property
          if (state.selectedProperty) {
            state.setProperties((prev: Record<string, string>) => ({
              ...prev,
              [state.selectedProperty!.name]: state.parameterValue,
            }));
          }
          state.setShowEditParameterPanel(false);
        }}
        showResetButton={true}
        showSubmitButton={true}
        width="500px"
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '24px', padding: '0px' }}>
          {/* Name Field */}
          <Box>
            <FormFieldLabel htmlFor="parameter-name">Name</FormFieldLabel>
            <StandardTextField
              id="parameter-name"
              value={state.parameterName}
              onChange={(value: string) => state.setParameterName(value)}
              placeholder="Enter parameter name"
              required={true}
            />
          </Box>

          {/* Value Field with Info Icon, Up Arrow, and Delete Button */}
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
              <FormFieldLabel htmlFor="parameter-value">Value</FormFieldLabel>
              <React.Suspense fallback={<span />}>
                <IconWithTooltip title="Information about the parameter value" placement="right" icon={(
                  <InformationFilled size={14} style={{ color: '#6c757d', cursor: 'help', transform: 'translateY(1px)' }} />
                )} />
              </React.Suspense>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Box sx={{ flex: 1 }}>
                <StandardTextField
                  id="parameter-value"
                  value={state.parameterValue}
                  onChange={(value: string) => state.setParameterValue(value)}
                  placeholder="Enter parameter value"
                  required={false}
                />
              </Box>
              <ProcessGroupBoxIconButton
                icon={<ArrowUp size={14} style={{ color: '#6c757d' }} />}
                tooltip="Open value editor"
                placement="right"
                onClick={(e: React.MouseEvent) => {
                  // Set up the value dropdown with current parameter data
                  state.setSelectedValueProperty({
                    name: state.parameterName,
                    value: state.parameterValue || ''
                  });
                  state.setValueDropdownText(state.parameterValue || '');
                  state.setValueSetEmptyString(false);
                  state.setValueDropdownAnchor((e.currentTarget as HTMLElement));
                }}
              />
              <ProcessGroupBoxIconButton
                icon={<TrashCan size={14} style={{ color: '#6c757d' }} />}
                tooltip="Delete parameter"
                placement="right"
                onClick={() => {
                  // Delete the parameter from properties
                  if (state.selectedProperty) {
                    state.setProperties((prev: Record<string, string>) => {
                      const newProps = { ...prev };
                      delete newProps[state.selectedProperty!.name];
                      return newProps;
                    });
                    // Close the panel after deletion
                    state.setShowEditParameterPanel(false);
                  }
                }}
              />
            </Box>
          </Box>

          {/* Set empty string checkbox
              Using CustomCheckbox with label prop for better UX:
              - Clicking the text will toggle the checkbox
              - Pointer cursor shows on both checkbox and text
              - Properly associated label for accessibility */}
          <Box>
            <CustomCheckbox
              label="Set empty string"
              checked={state.setEmptyString}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => state.setSetEmptyString(e.target.checked)}
              labelProps={{
                sx: { 
                  cursor: 'pointer',  // Ensure pointer cursor on entire label area
                  userSelect: 'none', // Prevent text selection when clicking
                  '& .MuiFormControlLabel-label': {
                    color: '#4A4E52'  // Maintain original text color
                  }
                }
              }}
            />
          </Box>

          {/* Sensitive Value Radio Buttons */}
          <Box>
            <FormFieldLabel htmlFor="sensitive-value">Sensitive Value</FormFieldLabel>
            <ProcessGroupBoxRadioGroup
              name="sensitive-value"
              value={state.sensitiveValue}
              onChange={state.setSensitiveValue}
              disabled={false}
              yesId="sensitive-yes"
              noId="sensitive-no"
            />
          </Box>

          {/* Description Textarea */}
          <Box>
            <FormFieldLabel htmlFor="parameter-description">Description</FormFieldLabel>
            <MuiTextField
              id="parameter-description"
              fullWidth
              multiline
              rows={4}
              value={state.parameterDescription}
              onChange={(e) => state.setParameterDescription(e.target.value)}
              placeholder="[[Item.Description]]"
              variant="outlined"
              size="small"
              sx={TEXT_FIELD_SX}
            />
          </Box>
        </Box>
      </ReusablePanel>

      {/* Value Dropdown (moved inside the Panel above) */}
    </Box>
  );
};

export default ProcessGroupBox;

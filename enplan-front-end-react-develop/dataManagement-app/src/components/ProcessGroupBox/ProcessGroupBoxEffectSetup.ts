// Effect setup for ProcessGroupBox - extracted to reduce cognitive complexity
import { useEffect, useCallback, useRef } from 'react';
import { handleConfigurationSliderChange, handleLoadConfiguration } from './ProcessGroupBoxEffectUtils';
import { handleTriggerConfigureEffect } from './ProcessGroupBoxTriggerHelpers';
import { createLoadComponentDataHandler } from './ProcessGroupBoxCallbackHelpers';
import { ProcessGroupBoxEffectState, ProcessGroupBoxEffectHandlers } from './ProcessGroupBoxEffectContext';

/**
 * Custom hook to set up all effects for ProcessGroupBox component
 */
export const useProcessGroupBoxEffects = (
  effectState: ProcessGroupBoxEffectState,
  effectHandlers: ProcessGroupBoxEffectHandlers
) => {
  const { state, name, id, isProcessor, triggerConfigure } = effectState;
  const { onConfigurationSliderStateChange, configSetters, processorConfigSetters, handleConfigure } = effectHandlers;
  
  // Use refs to track previous values and store latest handlers to prevent infinite loops
  const prevSliderStateRef = useRef(state.showConfigurationSlider);
  const prevNameRef = useRef(name);
  const configSettersRef = useRef(configSetters);
  const stateRef = useRef(state);
  const onConfigurationSliderStateChangeRef = useRef(onConfigurationSliderStateChange);
  const lastProcessedTriggerRef = useRef(0);
  const handleConfigureRef = useRef(handleConfigure);
  const prevTriggerConfigureRef = useRef(triggerConfigure ?? 0);
  const hasReceivedTriggerRef = useRef(triggerConfigure !== undefined); // Track if this component has ever received triggerConfigure
  
  // Update refs when values change (without triggering effect)
  configSettersRef.current = configSetters;
  stateRef.current = state;
  onConfigurationSliderStateChangeRef.current = onConfigurationSliderStateChange;
  handleConfigureRef.current = handleConfigure;

  // Reset configuration form when slider closes or process group changes
  useEffect(() => {
    const sliderWasOpen = prevSliderStateRef.current;
    const sliderIsOpen = state.showConfigurationSlider;
    const sliderClosed = sliderWasOpen && !sliderIsOpen;
    const nameChanged = prevNameRef.current !== name;
    
    // Only run if slider closed (transition from open to closed) or name changed
    if (sliderClosed || nameChanged) {
      handleConfigurationSliderChange(
        onConfigurationSliderStateChangeRef.current,
        stateRef.current,
        name,
        configSettersRef.current,
        isProcessor,
        false, // skipReset flag
        id // componentId to track apply success
      );
    }
    
    // Reset trigger refs when slider closes to prevent reopening when selecting different processor
    // This ensures that if user cancels and selects a different processor, the panel won't open
    if (sliderClosed) {
      lastProcessedTriggerRef.current = 0;
      // Reset prevTriggerConfigureRef to 0 (not current triggerConfigure) so that when a new component
      // is selected with the same triggerConfigure value, it won't trigger the panel
      // The new component will see prevTrigger=0 and currentTrigger=triggerConfigure, so it will
      // be treated as first receipt and won't open (unless triggerConfigure actually increases later)
      // Note: We don't reset hasReceivedTriggerRef here because the component might still be selected
      // and we want to track that it has received triggerConfigure before. hasReceivedTriggerRef
      // is only reset when the component is deselected (triggerConfigure becomes undefined)
      prevTriggerConfigureRef.current = 0;
    }
    
    // Update refs after processing
    prevSliderStateRef.current = state.showConfigurationSlider;
    prevNameRef.current = name;
  }, [state.showConfigurationSlider, name, isProcessor, triggerConfigure]);

  // Update config name when process group name changes (only on initial load, not while editing)
  // Removed this effect to prevent resetting the field while user is typing
  // The config name will be set when configuration is loaded from API
  // useEffect(() => {
  //   createConfigNameUpdateEffect(state.showConfigurationSlider, name, configuration.setConfigName);
  // }, [name, state.showConfigurationSlider, configuration.setConfigName]);

  // Helper to load component data into state - memoized to avoid recreation
  const loadComponentData = useCallback(
    createLoadComponentDataHandler(name, configSetters, state, id),
    [name, configSetters, state.setInitialValues, id]
  );

  // Track if configuration has been loaded for the current slider open state
  const lastSliderStateRef = useRef(state.showConfigurationSlider);
  const lastIdRef = useRef(id);

  // Load process group or processor configuration when slider opens
  // Only load once when slider opens, not on every render or dependency change
  // This prevents form fields from being reset while user is typing
  useEffect(() => {
    const sliderJustOpened = !lastSliderStateRef.current && state.showConfigurationSlider;
    const idChanged = lastIdRef.current !== id;
    
    // Only load if:
    // 1. Slider just opened (transition from closed to open)
    // 2. OR the component ID changed while slider is open (different component selected)
    if (sliderJustOpened || (state.showConfigurationSlider && idChanged)) {
      console.log('[Load Configuration] Loading configuration - slider opened:', sliderJustOpened, 'id changed:', idChanged, 'id:', id);
      handleLoadConfiguration(state, id, name, isProcessor, processorConfigSetters, loadComponentData);
      lastIdRef.current = id;
    }
    
    // Update slider state ref
    lastSliderStateRef.current = state.showConfigurationSlider;
    
    // Note: We intentionally don't include all dependencies in the dependency array
    // to prevent reloading when name, processorConfigSetters, or loadComponentData change
    // The effect should only run when slider state or id changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.showConfigurationSlider, id]);

  // Helper functions to reduce cognitive complexity
  const handleTriggerReset = (): boolean => {
    if (!hasReceivedTriggerRef.current) return false;
    hasReceivedTriggerRef.current = false;
    prevTriggerConfigureRef.current = 0;
    lastProcessedTriggerRef.current = 0;
    return true;
  };

  const handleFirstReceipt = (currentTrigger: number, prevTrigger: number): boolean => {
    prevTriggerConfigureRef.current = currentTrigger;
    hasReceivedTriggerRef.current = true;
    console.log('[Trigger Configure] First time receiving triggerConfigure for', isProcessor ? 'processor' : 'process group', id, ', initializing to:', currentTrigger, '- NOT opening panel (prevTrigger:', prevTrigger, ')');
    return true;
  };

  const handleTriggerIncrease = (currentTrigger: number, prevTrigger: number, currentPanelState: boolean): void => {
    prevTriggerConfigureRef.current = currentTrigger;
    
    if (!currentPanelState) {
      console.log('[Trigger Configure] Trigger increased for', isProcessor ? 'processor' : 'process group', id, ':', prevTrigger, '->', currentTrigger, '- Opening panel');
      handleTriggerConfigureEffect(
        currentTrigger, 
        handleConfigureRef.current, 
        lastProcessedTriggerRef, 
        currentPanelState
      );
      return;
    }
    
    lastProcessedTriggerRef.current = currentTrigger;
    console.log('[Trigger Configure] Panel already open, updating refs for triggerConfigure:', currentTrigger);
  };

  // Trigger configure when triggerConfigure prop changes (from toolbar)
  // Only trigger when triggerConfigure actually increases (configure button clicked),
  // not when a processor/process group is just selected (which would pass the same triggerConfigure value)
  useEffect(() => {
    // If triggerConfigure is undefined, this component is not selected - reset tracking
    if (triggerConfigure === undefined) {
      handleTriggerReset();
      return;
    }
    
    const currentTrigger = triggerConfigure;
    const prevTrigger = prevTriggerConfigureRef.current;
    const currentPanelState = stateRef.current.showConfigurationSlider;
    
    // Check if this is the first time this component is receiving triggerConfigure
    if (!hasReceivedTriggerRef.current) {
      handleFirstReceipt(currentTrigger, prevTrigger);
      return;
    }
    
    // Only process if triggerConfigure actually increased (configure button was clicked)
    if (currentTrigger > prevTrigger) {
      handleTriggerIncrease(currentTrigger, prevTrigger, currentPanelState);
      return;
    }
    
    if (currentTrigger === prevTrigger) {
      console.log('[Trigger Configure] Same trigger value for', isProcessor ? 'processor' : 'process group', id, '- component selected, not opening panel. triggerConfigure:', currentTrigger);
      return;
    }
    
    // Trigger decreased (shouldn't happen, but handle it)
    if (currentTrigger < prevTrigger) {
      prevTriggerConfigureRef.current = currentTrigger;
      console.log('[Trigger Configure] Trigger decreased (unexpected):', prevTrigger, '->', currentTrigger);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [triggerConfigure, id, isProcessor]); // Include id and isProcessor for logging
};


import React, { useMemo, useEffect, useState } from 'react';
import { Box, Popover, Button, TextField as MuiTextField } from '@mui/material';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';


import { nifiApiService } from '../../api/nifi/nifiApiService';
import StandardSelectField from './StandardSelectField';

interface ValueDropdownPopoverProps {
  state: ProcessGroupBoxState;
  onValueUpdate?: (propertyName: string, value: string) => void;
  showEditParameterPanel?: boolean;
  selectedProperty?: { name: string; value: string } | null;
  processorId?: string; // optional processor id to fetch descriptors
  controllerServiceId?: string; // optional controller service id to fetch descriptors
}

/**
 * Shared Value Dropdown Popover component
 * Extracted to reduce duplication between ProcessGroupBoxClean and ProcessGroupBox
 */
export const ValueDropdownPopover: React.FC<ValueDropdownPopoverProps> = ({
  state,
  onValueUpdate,
  showEditParameterPanel = false,
  selectedProperty = null,
  processorId,
  controllerServiceId,
}) => {
  const handleClose = () => {
    state.setValueDropdownAnchor(null);
    state.setSelectedValueProperty(null);
    state.setValueDropdownText('');
  };

  const handleCancel = () => {
    handleClose();
  };

  const optionValueMapRef = React.useRef<Map<string, string> | null>(null);

  const handleOk = () => {
    const prop = state.selectedValueProperty;
    if (!prop) {
      handleClose();
      return;
    }
    // Use optional chaining for conciseness
    let finalValue = optionValueMapRef.current?.get(state.valueDropdownText) ?? state.valueDropdownText;

    // Update properties state
    state.setProperties((prev: Record<string, string>) => ({
      ...prev,
      [prop.name]: finalValue,
    }));

    // If Edit Parameter panel is open and this is the same parameter, update the panel value
    if (showEditParameterPanel && selectedProperty?.name === prop.name) {
      state.setParameterValue(finalValue);
    }

    // Call custom update handler if provided (for ProcessGroupBoxClean which needs grid update)
    onValueUpdate?.(prop.name, finalValue);
    handleClose();
  };

  // Calculate anchor position only once when anchor changes - use useMemo to prevent recalculation
  // This ensures the popover position stays fixed even when content inside changes (e.g., textarea expansion)
  // Position is always below the anchor - panel has scroll so overflow is acceptable
  const { anchorPosition, transformOrigin } = useMemo(() => {
    let position: { top: number; left: number } | undefined = undefined;
    let origin: { vertical: 'top' | 'bottom' | 'center', horizontal: 'left' | 'right' | 'center' } = { vertical: 'top', horizontal: 'left' };
    
    if (typeof window !== 'undefined' && state.valueDropdownAnchor) {
      try {
        const anchorRect = state.valueDropdownAnchor.getBoundingClientRect();
        const panel = document.querySelector('.process-group-config-panel');
        const viewportTop = window.scrollY ?? 0;
        const viewportLeft = window.scrollX ?? 0;

        // Always position below the anchor element, aligned to its left
        let desiredTop = anchorRect.bottom + viewportTop;
        let desiredLeft = anchorRect.left + viewportLeft;

        if (panel) {
          const panelRect = panel.getBoundingClientRect();
          const panelLeft = panelRect.left + (window.scrollX ?? 0);
          const panelRight = panelLeft + panelRect.width;

          // Only clamp horizontal position to remain within panel width (with padding)
          // Allow vertical overflow since panel has scroll
          const padding = 12;
          if (desiredLeft < panelLeft + padding) {
            desiredLeft = panelLeft + padding;
          }
          const popoverWidth = 420; // approximate popover width
          if (desiredLeft + popoverWidth > panelRight - padding) {
            desiredLeft = Math.max(panelLeft + padding, panelRight - popoverWidth - padding);
          }
        }

        position = { top: Math.round(desiredTop), left: Math.round(desiredLeft) };
      } catch (err) {
        // fallback: leave position undefined
        console.warn('[ValueDropdownPopover] failed to compute anchorPosition', err);
      }
    }
    
    return { anchorPosition: position, transformOrigin: origin };
  }, [state.valueDropdownAnchor]); // Only recalculate when anchor element changes

  // Allowable values state and mapping (display -> actual value)
  const [allowableOptions, setAllowableOptions] = useState<string[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Helper to extract allowable options from descriptor
  const extractAllowableOptions = (allowable: any[]): [string[], Map<string, string>] => {
    const map = new Map<string, string>();
    const options: string[] = allowable.map((av: any) => {
      let valueObj;
      if (av && typeof av === 'object' && 'allowableValue' in av) {
        valueObj = av.allowableValue;
      } else {
        valueObj = av;
      }
      // Extract display and value separately to avoid nested ternary
      let display;
      if (valueObj.displayName) {
        display = valueObj.displayName;
      } else if (valueObj.value) {
        display = valueObj.value;
      } else {
        display = String(valueObj);
      }
      let value;
      if (valueObj.value) {
        value = valueObj.value;
      } else if (valueObj.displayName) {
        value = valueObj.displayName;
      } else {
        value = display;
      }
      map.set(display, value);
      return display;
    });
    return [options, map];
  };

  // Helper to extract controller service options
  const extractControllerServiceOptions = (services: any[]): [string[], Map<string, string>] => {
    const map = new Map<string, string>();
    const options: string[] = services.map((s: any) => {
      const id = s?.component?.id ?? s?.id ?? 'unknown';
      const name = s?.component?.name ?? s?.name ?? id;
      map.set(name, id);
      return name;
    });
    return [options, map];
  };

  // Helper to handle controller service descriptor fetching and processing
  const handleControllerServiceIdFetch = async (csId: string, propName: string, value: string): Promise<boolean> => {
    try {
      const descResp = await nifiApiService.getControllerServicePropertyDescriptors(
        csId,
        propName,
        false
      );

      const propDesc = descResp?.propertyDescriptor ?? descResp?.component?.descriptors?.[propName];
      const allowable = propDesc?.allowableValues;

      if (Array.isArray(allowable) && allowable.length > 0) {
        processAllowableValues(allowable, value);
        return true;
      }

      // No allowable values on controller service property
      setAllowableOptions(null);
      return false;
    } catch (err) {
      console.warn('[ValueDropdownPopover] failed to load controller service descriptors', err);
      setAllowableOptions(null);
      return false;
    }
  };

  // Helper to process processor-based descriptors
  const handleProcessorDescriptors = async (procId: string, propName: string, value: string): Promise<boolean> => {
    try {
      const response = await nifiApiService.getProcessor(procId.trim());
      const descriptors = response?.component?.config?.descriptors;
      const propDesc = descriptors?.[propName];
      const allowable = propDesc?.allowableValues;

      if (Array.isArray(allowable) && allowable.length > 0) {
        processAllowableValues(allowable, value);
        return true;
      }

      // If this property identifies a controller service, delegate
      if (propDesc && isControllerServiceProperty(propDesc)) {
        const processed = await processControllerService(procId, value);
        if (processed) return true;
      }

      return false;
    } catch (err) {
      console.warn('[ValueDropdownPopover] failed to load processor descriptors', err);
      return false;
    }
  };

  // Helper to check if property identifies a controller service
  const isControllerServiceProperty = (propDesc: any): boolean => {
    return Boolean(
      propDesc?.identifiesControllerService ||
      propDesc?.controllerServiceDefinition ||
      propDesc?.controllerService
    );
  };

  // Helper to fetch and process controller services
  const fetchControllerServices = async (processorId: string): Promise<[string[], Map<string, string>] | null> => {
    const proc = await nifiApiService.getProcessor(processorId.trim());
    const parentGroupId = proc?.component?.parentGroupId ?? proc?.component?.processGroupId ?? proc?.component?.parentGroup;
    const services = (await nifiApiService.getControllerServices(undefined, parentGroupId))?.controllerServices ?? [];
    if (!Array.isArray(services) || services.length === 0) {
      return null;
    }
    return extractControllerServiceOptions(services);
  };

  // Helper to process property descriptors with allowable values
  const processAllowableValues = (
    allowable: any[],
    value: string
  ) => {
    const [options, map] = extractAllowableOptions(allowable);
    optionValueMapRef.current = map;
    setAllowableOptions(options);
    const foundDisplay = [...map.entries()].find(([, v]) => v === value)?.[0];
    if (foundDisplay) state.setValueDropdownText(foundDisplay);
  };

  // Helper to process controller service properties
  const processControllerService = async (
    processorId: string,
    value: string
  ): Promise<boolean> => {
    try {
      const result = await fetchControllerServices(processorId);
      if (result) {
        const [options, map] = result;
        optionValueMapRef.current = map;
        setAllowableOptions(options);
        const foundDisplay = [...map.entries()].find(([, v]) => v === value)?.[0];
        if (foundDisplay) state.setValueDropdownText(foundDisplay);
        return true;
      }
    } catch (svcErr) {
      console.warn('[ValueDropdownPopover] failed to load controller services', svcErr);
    }
    return false;
  };

  useEffect(() => {
    let cancelled = false;
    optionValueMapRef.current = null;
    setAllowableOptions(null);
    setIsLoading(true);

    // use outer helpers: isControllerServiceProperty, fetchControllerServices,
    // processAllowableValues, processControllerService

    const fetchDescriptors = async () => {
      try {
        if (!state.selectedValueProperty) {
          setIsLoading(false);
          return;
        }

        // If editing a controller service directly, fetch its descriptors
        if (controllerServiceId) {
          const handled = await handleControllerServiceIdFetch(controllerServiceId.trim(), state.selectedValueProperty.name, state.selectedValueProperty.value);
          if (cancelled) return;
          if (handled) return;
          // Ensure we clear options when nothing was found
          setAllowableOptions(null);
          return;
        }

        // Default: processor descriptors (existing behavior)
        if (!processorId) {
          setIsLoading(false);
          return;
        }

        const processed = await handleProcessorDescriptors(processorId, state.selectedValueProperty.name, state.selectedValueProperty.value);
        if (cancelled) return;
        if (processed) return;

        setAllowableOptions(null);
      } catch (err) {
        console.warn('[ValueDropdownPopover] failed to load descriptors', err);
        setAllowableOptions(null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchDescriptors();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [processorId, controllerServiceId, state.selectedValueProperty]);

  // Prevent popover from closing when clicking inside it
  const handlePopoverClose = (_event: {}, reason: 'backdropClick' | 'escapeKeyDown') => {
    // Only close on escape key, not on backdrop click
    if (reason === 'escapeKeyDown') {
      handleClose();
    }
  };

  // Utility to detect interactive targets (so we don't block their events)
  // Allow any event that originates from inside the popover DOM so MUI selects/menus can receive events.
  const isInteractiveElement = (target: EventTarget | null) => {
    try {
      const el = (target as HTMLElement) ?? null;
      if (!el) return false;

      // If the event target is inside the popover content, treat it as interactive
      if (el.closest?.('.value-dropdown-popover, .MuiPopover-paper, .MuiPopover-root')) return true;

      // Check for all common interactive elements including MUI select/input roots
      return Boolean(
        el.closest?.('button, a, input, textarea, select, [role="button"], [role="textbox"], [role="checkbox"], [role="combobox"], [role="listbox"], .MuiButton-root, .MuiCheckbox-root, .MuiSwitchBase-root, .custom-checkbox-icon, .MuiSelect-root, .MuiInputBase-root, .SelectField-root, .select-field') ||
        el.classList?.contains('MuiCheckbox-root') ||
        el.classList?.contains('MuiSwitchBase-root') ||
        el.classList?.contains('custom-checkbox-icon') ||
        el.getAttribute('role') === 'checkbox'
      );
    } catch (err) {
      return false;
    }
  };

  // Don't render anything if still loading
  if (!state.valueDropdownAnchor) return null;

  // Determine if we should render dropdown or textarea
  const hasDropdownOptions = !isLoading && Array.isArray(allowableOptions) && allowableOptions.length > 0;

  // Single Popover with conditional content - prevents both from appearing
  return (
    <Popover
      open={Boolean(state.valueDropdownAnchor)}
      anchorReference="anchorPosition"
      anchorPosition={anchorPosition}
      onClose={handlePopoverClose}
      transformOrigin={transformOrigin}
      disablePortal={false}
      disableEscapeKeyDown={false}
      disableAutoFocus={true}
      disableEnforceFocus={true}
      disableRestoreFocus={true}
      className="value-dropdown-popover"
      slotProps={{
        root: {
          sx: {
            zIndex: '100000 !important',
            pointerEvents: 'auto !important',
          },
          onClick: (e: React.MouseEvent) => {
            if (isInteractiveElement(e.target)) return;
            e.stopPropagation();
          },
          onMouseDownCapture: (e: React.MouseEvent) => {
            if (isInteractiveElement(e.target)) return;
            e.stopPropagation();
          },
        },
        backdrop: {
          sx: {
            display: 'none !important',
            pointerEvents: 'none !important',
          },
          onClick: (e: React.MouseEvent) => {
            if (isInteractiveElement(e.target)) return;
            e.stopPropagation();
          },
        },
        paper: {
          sx: {
            minWidth: '400px',
            maxWidth: '500px',
            padding: '16px',
            borderRadius: '4px',
            boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: '100000 !important',
            position: 'fixed',
            pointerEvents: 'auto',
            transform: 'none',
          },
          onClick: (e: React.MouseEvent) => {
            if (isInteractiveElement(e.target)) return;
            e.stopPropagation();
          },
          onMouseDownCapture: (e: React.MouseEvent) => {
            if (isInteractiveElement(e.target)) return;
            e.stopPropagation();
          },
        }
      }}
      sx={{
        zIndex: '100000 !important',
        pointerEvents: 'auto !important',
        '& .MuiPopover-root': {
          zIndex: '100000 !important',
          pointerEvents: 'auto !important',
        },
        '& .MuiPopover-paper': {
          zIndex: '100000 !important',
          pointerEvents: 'auto !important',
        },
        '& .MuiBackdrop-root': {
          display: 'none !important',
          pointerEvents: 'none !important',
        }
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {(() => {
          let content;
          if (isLoading) {
            content = (
              <Box sx={{ textAlign: 'center', padding: '20px' }}>Loading...</Box>
            );
          } else if (hasDropdownOptions) {
            content = (
              <>
                <StandardSelectField
                  id="value-dropdown-select"
                  value={state.valueDropdownText}
                  onChange={(value: string) => state.setValueDropdownText(value)}
                  options={allowableOptions}
                  placeholder="Select a value"
                  required={false}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                  <Button onClick={handleCancel}>Cancel</Button>
                  <Button onClick={handleOk} variant="contained">Ok</Button>
                </Box>
              </>
            );
          } else {
            content = (
              <>
                <MuiTextField
                  fullWidth
                  multiline
                  rows={6}
                  value={state.valueDropdownText}
                  onChange={(e) => state.setValueDropdownText(e.target.value)}
                  placeholder="No value set"
                  variant="outlined"
                  size="small"
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      fontSize: '12px',
                      fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                    }
                  }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                  <Button onClick={handleCancel}>Cancel</Button>
                  <Button onClick={handleOk} variant="contained">Ok</Button>
                </Box>
              </>
            );
          }
          return content;
        })()}
      </Box>
    </Popover>
  );
};


import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  InputAdornment,
  Tooltip,
} from '@mui/material';
import TextField from 'commonApp/TextField';
// Centralized section heading component for consistent styling across all modules
import FormSection from 'commonApp/FormSection';
import FormFieldLabel from '../ProcessGroupBox/FormFieldLabel';
import FormFieldWithTooltip from '../ProcessGroupBox/FormFieldWithTooltip';
import StandardTextField from '../ProcessGroupBox/StandardTextField';
import StandardSelectField from '../ProcessGroupBox/StandardSelectField';
import ReusablePanel from '../common/ReusablePanel';
import { Copy, SubtractAlt, Add } from '@carbon/icons-react';
import ActionButton from 'commonApp/ActionButton';
// Import tooltip defaults (enter/leave delays etc.) and small helpers
import { TOOLTIP_CONFIG } from '../../constants/tooltipStyles';
import { formatBundleString } from './bundleStringUtils';
import './CreateConnectionModal.scss';

interface CreateConnectionModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onAdd: (relationships: string[]) => void;
  readonly fromProcessor: {
    id: string;
    name: string;
    processorType?: string;
    bundleGroup?: string;
    bundleArtifact?: string;
    bundleVersion?: string;
  } | null;
  readonly toProcessor: {
    id: string;
    name: string;
    processorType?: string;
    bundleGroup?: string;
    bundleArtifact?: string;
    bundleVersion?: string;
  } | null;
  readonly groupName: string;
}

interface TabPanelProps {
  readonly children?: React.ReactNode;
  readonly index: number;
  readonly value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`connection-tabpanel-${index}`}
      aria-labelledby={`connection-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const CreateConnectionModal: React.FC<CreateConnectionModalProps> = ({
  open,
  onClose,
  onAdd,
  fromProcessor,
  toProcessor,
  groupName,
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedRelationship, setSelectedRelationship] = useState<string>('');
  
  // Settings tab state
  const [connectionName, setConnectionName] = useState('');
  const [connectionId, setConnectionId] = useState('No value set');
  const [copyTooltipText, setCopyTooltipText] = useState<'Copy ID' | 'Copied'>('Copy ID');
  const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [flowFileExpiration, setFlowFileExpiration] = useState('0 sec');
  const [backPressureObjectThreshold, setBackPressureObjectThreshold] = useState('10000');
  const [sizeThreshold, setSizeThreshold] = useState('1 GB');
  const [loadBalanceStrategy, setLoadBalanceStrategy] = useState('Do not load balance');
  // All available prioritizers
  const allPrioritizers = [
    'FirstInFirstOutPrioritizer',
    'OldestFlowFileFirstPrioritizer',
    'NewestFlowFileFirstPrioritizer',
    'PriorityAttributePrioritizer'
  ];
  
  const [selectedPrioritizers, setSelectedPrioritizers] = useState<string[]>([]);
  
  // Get available prioritizers (all prioritizers not in selected list)
  const availablePrioritizers = allPrioritizers.filter(p => !selectedPrioritizers.includes(p));

  // Cleanup copy tooltip timeout on unmount
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const handleTabChange = (newValue: number) => {
    setActiveTab(newValue);
  };

  const handleRelationshipChange = (relationship: string) => {
    setSelectedRelationship(relationship);
  };

  const handleAdd = () => {
    if (selectedRelationship) {
      onAdd([selectedRelationship]);
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedRelationship('');
    setActiveTab(0);
    // Reset Settings tab fields
    setConnectionName('');
    setConnectionId('No value set');
    setFlowFileExpiration('0 sec');
    setBackPressureObjectThreshold('10000');
    setSizeThreshold('1 GB');
    setLoadBalanceStrategy('Do not load balance');
    setSelectedPrioritizers([]);
    onClose();
  };

  const handleMovePrioritizerToSelected = (prioritizer: string) => {
    setSelectedPrioritizers(prev => [...prev, prioritizer]);
  };

  const handleMovePrioritizerToAvailable = (prioritizer: string) => {
    setSelectedPrioritizers(prev => prev.filter(p => p !== prioritizer));
  };

  const handleCopyId = () => {
    if (connectionId && connectionId !== 'No value set') {
      navigator.clipboard.writeText(connectionId);
      
      // Clear any existing timeout
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }

      // Change tooltip to "Copied" and keep it visible for 3 seconds
      setCopyTooltipText('Copied');

      // Set timeout to revert back to "Copy ID" after 3 seconds
                          copyTimeoutRef.current = setTimeout(() => {
            setCopyTooltipText('Copy ID');
            copyTimeoutRef.current = null;
          }, 500);
    }
  };

  const handleCopyMouseEnter = () => {
    if (copyTooltipText === 'Copied') {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }
      setCopyTooltipText('Copy ID');
    }
  };

  const loadBalanceOptions = [
    'Do not load balance',
    'Partition by attribute',
    'Round robin',
    'Single node'
  ];

  const isAddDisabled = !selectedRelationship;
  
  // Ref to track the relationship select field
  const relationshipSelectRef = useRef<HTMLDivElement>(null);

  // Effect to match dropdown menu width to input field width dynamically
  useEffect(() => {
    if (!open) return;

    const updateMenuWidth = () => {
      const selectWrapper = relationshipSelectRef.current;
      if (!selectWrapper) return;

      // Find the FormControl element to get its actual width
      const formControl = selectWrapper.querySelector('.MuiFormControl-root') as HTMLElement;
      if (!formControl) return;

      const inputWidth = formControl.offsetWidth;
      if (!inputWidth || inputWidth === 0) return;
      
      // Find all menu papers (MUI renders in portal)
      const menuPapers = document.querySelectorAll('.form-field__menu-paper');
      menuPapers.forEach((menuPaper) => {
        const paper = menuPaper as HTMLElement;
        
        // Check if this menu is visible
        const styles = window.getComputedStyle(paper);
        const isVisible = styles.display !== 'none' && 
                         styles.visibility !== 'hidden' &&
                         paper.offsetParent !== null;
        
        if (!isVisible) return;
        
        // Check if menu is positioned near the field
        const rect = paper.getBoundingClientRect();
        const fieldRect = formControl.getBoundingClientRect();
        
        // If menu is positioned near the field, it's our menu
        const horizontalDistance = Math.abs(rect.left - fieldRect.left);
        const verticalDistance = Math.abs(rect.top - (fieldRect.bottom + 4));
        
        // If it's within reasonable distance, update the width
        if (horizontalDistance < 100 && verticalDistance < 200) {
          // Set width without !important
          paper.style.minWidth = `${inputWidth}px`;
          paper.style.width = `${inputWidth}px`;
          paper.style.maxWidth = `${inputWidth}px`;
        }
      });
    };

    const checkIfMenuNode = (node: Node): boolean => {
      if (node.nodeType !== 1) return false;
      const element = node as HTMLElement;
      return !!(element.classList?.contains('form-field__menu-paper') || 
             element.querySelector?.('.form-field__menu-paper') ||
             element.classList?.contains('MuiMenu-root'));
    };

    const handleMutations = (mutations: MutationRecord[]) => {
      let shouldUpdate = false;
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (checkIfMenuNode(node)) {
            shouldUpdate = true;
            break;
          }
        }
        if (shouldUpdate) break;
      }
      if (shouldUpdate) {
        // Use multiple timeouts to catch the menu at different stages
        setTimeout(updateMenuWidth, 0);
        setTimeout(updateMenuWidth, 50);
        setTimeout(updateMenuWidth, 100);
      }
    };

    // Update when menu opens (observe for menu appearance)
    const observer = new MutationObserver(handleMutations);

    // Observe body for menu additions
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Also use interval as fallback
    const interval = setInterval(updateMenuWidth, 200);

    // Listen for click events on the select to catch when it opens
    const handleClick = () => {
      setTimeout(updateMenuWidth, 0);
      setTimeout(updateMenuWidth, 50);
      setTimeout(updateMenuWidth, 100);
    };

    const selectWrapper = relationshipSelectRef.current;
    const selectElement = selectWrapper?.querySelector('.MuiSelect-root');
    if (selectElement) {
      selectElement.addEventListener('click', handleClick);
    }

    return () => {
      observer.disconnect();
      clearInterval(interval);
      if (selectElement) {
        selectElement.removeEventListener('click', handleClick);
      }
    };
  }, [open, selectedRelationship]);

  return (
    <ReusablePanel
      isOpen={open}
      onClose={handleClose}
      title="Create Connection"
      width="900px"
      customClassName="create-connection-panel"
      submitButtonLabel="Add"
      resetButtonLabel="Cancel"
      showResetButton={true}
      showSubmitButton={true}
      submitButtonDisabled={isAddDisabled}
      onSubmit={handleAdd}
      onReset={handleClose}
    >
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0,
            height: '40px',
            padding: 0,
          }}
        >
          <button
            type="button"
            className={`panel-tab-button ${activeTab === 0 ? 'active' : ''}`}
            onClick={() => handleTabChange(0)}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTabChange(0);
              }
            }}
            aria-label="Details tab"
          >
            Details
          </button>
          <button
            type="button"
            className={`panel-tab-button ${activeTab === 1 ? 'active' : ''}`}
            onClick={() => handleTabChange(1)}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleTabChange(1);
              }
            }}
            aria-label="Settings tab"
          >
            Settings
          </button>
        </Box>
      </Box>

        <TabPanel value={activeTab} index={0}>
          <Box sx={{ padding: '0 24px 24px', display: 'flex', gap: '24px' }}>
            {/* Left Column - From Processor */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Section heading using shared FormSection component from common-app */}
              <FormSection title="From Processor" marginBottom={0}>
              
              {/* From Processor Name */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="from-processor-name">Name</FormFieldLabel>
                <TextField
                  id="from-processor-name"
                  label=""
                  value={fromProcessor?.name ?? ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* From Processor Id */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="from-processor-id">Id</FormFieldLabel>
                <TextField
                  id="from-processor-id"
                  label=""
                  value={fromProcessor?.id ?? ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* From Processor Type */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="from-processor-type">Type</FormFieldLabel>
                <TextField
                  id="from-processor-type"
                  label=""
                  value={fromProcessor?.processorType ?? ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* From Processor Bundle */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="from-processor-bundle">Bundle</FormFieldLabel>
                <TextField
                  id="from-processor-bundle"
                  label=""
                  value={fromProcessor ? formatBundleString(fromProcessor.bundleGroup, fromProcessor.bundleArtifact) : ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* Within Group (From) */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="within-group-from">Within Group</FormFieldLabel>
                <TextField
                  id="within-group-from"
                  label=""
                  value={groupName}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>
              </FormSection>
            </Box>

            {/* Right Column - To Processor */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Section heading using shared FormSection component from common-app */}
              <FormSection title="To Processor" marginBottom={0}>
              
              {/* To Processor Name */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="to-processor-name">Name</FormFieldLabel>
                <TextField
                  id="to-processor-name"
                  label=""
                  value={toProcessor?.name ?? ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* To Processor Id */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="to-processor-id">Id</FormFieldLabel>
                <TextField
                  id="to-processor-id"
                  label=""
                  value={toProcessor?.id ?? ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* To Processor Type */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="to-processor-type">Type</FormFieldLabel>
                <TextField
                  id="to-processor-type"
                  label=""
                  value={toProcessor?.processorType ?? ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* To Processor Bundle */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="to-processor-bundle">Bundle</FormFieldLabel>
                <TextField
                  id="to-processor-bundle"
                  label=""
                  value={toProcessor ? formatBundleString(toProcessor.bundleGroup, toProcessor.bundleArtifact) : ''}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>

              {/* Within Group (To) */}
              <Box sx={{ marginBottom: '16px' }}>
                <FormFieldLabel htmlFor="within-group-to">Within Group</FormFieldLabel>
                <TextField
                  id="within-group-to"
                  label=""
                  value={groupName}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                />
              </Box>
              </FormSection>
            </Box>
          </Box>

          {/* Relationships Section - Outside the columns */}
          <Box sx={{ padding: '0 24px 24px' }}>
            {/* Relationships */}
            <Box>
              <FormFieldLabel htmlFor="relationships">Relationships</FormFieldLabel>
              <Box 
                ref={relationshipSelectRef}
                sx={{ marginTop: '8px' }} 
                className="relationship-select-wrapper"
              >
                <StandardSelectField
                  value={selectedRelationship}
                  onChange={handleRelationshipChange}
                  options={['success', 'failure']}
                  placeholder="Select relationship"
                  required={true}
                />
              </Box>
            </Box>
          </Box>
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <Box sx={{ padding: '0 24px 24px', display: 'flex', gap: '24px' }}>
            {/* Left Column */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Name */}
              <Box sx={{ marginBottom: '24px' }}>
                <FormFieldLabel htmlFor="connection-name">Name</FormFieldLabel>
                <StandardTextField
                  id="connection-name"
                  value={connectionName}
                  onChange={(value: string) => setConnectionName(value)}
                  placeholder="Name"
                  required={false}
                />
              </Box>

              {/* Id */}
              <Box sx={{ marginBottom: '24px' }}>
                <FormFieldLabel htmlFor="connection-id">Id</FormFieldLabel>
                <TextField
                  id="connection-id"
                  label=""
                  value={connectionId}
                  onChange={() => {}}
                  placeholder=""
                  readOnly={true}
                  required={false}
                  fullWidth={true}
                  size="small"
                  InputProps={{
                    endAdornment: connectionId && connectionId !== 'No value set' ? (
                      <InputAdornment position="end">
                        {/* Controlled Tooltip: when copyTooltipText === 'Copied' we
                            force the tooltip open and disable hover/focus so it
                            remains visible for the short confirmation period. */}
                        <Tooltip 
                          {...TOOLTIP_CONFIG}
                          title={copyTooltipText} 
                          placement="top"
                          open={copyTooltipText === 'Copied' ? true : undefined}
                          disableHoverListener={copyTooltipText === 'Copied'}
                          disableFocusListener={copyTooltipText === 'Copied'}
                          enterDelay={copyTooltipText === 'Copied' ? 0 : TOOLTIP_CONFIG.enterDelay}
                        >
                            <ActionButton
                              icon={<Copy size={16} style={{ color: '#6c757d' }} />}
                              onClick={handleCopyId}
                              onMouseEnter={handleCopyMouseEnter}
                              aria-label="Copy ID"
                              disableRipple={true}
                              sx={{
                                padding: '4px',
                                minWidth: '24px',
                                width: '24px',
                                height: '24px',
                                '&:hover': { backgroundColor: 'transparent' },
                              }}
                              contentSx={{ gap: 0 }}
                            />
                        </Tooltip>
                      </InputAdornment>
                    ) : undefined,
                  }}
                />
              </Box>

              {/* FlowFile Expiration */}
              <FormFieldWithTooltip
                htmlFor="flowfile-expiration"
                label="FlowFile Expiration"
                tooltipTitle="The maximum amount of time an object may be in the flow before it will be automatically aged out of the flow."
              >
                <StandardTextField
                  id="flowfile-expiration"
                  value={flowFileExpiration}
                  onChange={(value: string) => setFlowFileExpiration(value)}
                  placeholder="0 sec"
                  required={true}
                />
              </FormFieldWithTooltip>

              {/* Back Pressure Object Threshold */}
              <FormFieldWithTooltip
                htmlFor="back-pressure-threshold"
                label="Back Pressure Object Threshold"
                tooltipTitle="The maximum number of objects that can be queued before back pressure is applied. Must be a non-negative integer."
              >
                <StandardTextField
                  id="back-pressure-threshold"
                  value={backPressureObjectThreshold}
                  onChange={(value: string) => setBackPressureObjectThreshold(value)}
                  placeholder="10000"
                  required={true}
                />
              </FormFieldWithTooltip>

              {/* Back Pressure Size Threshold */}
              <FormFieldWithTooltip
                htmlFor="size-threshold"
                label="Back Pressure Size Threshold"
                tooltipTitle="The maximum data size of objects that can be queued before back pressure is applied."
              >
                <StandardTextField
                  id="size-threshold"
                  value={sizeThreshold}
                  onChange={(value: string) => setSizeThreshold(value)}
                  placeholder="1 GB"
                  required={true}
                />
              </FormFieldWithTooltip>

              {/* Load Balance Strategy */}
              <FormFieldWithTooltip
                htmlFor="load-balance-strategy"
                label="Load Balance Strategy"
                tooltipTitle="How to load balance the data in this Connection across the nodes in the cluster."
              >
                <StandardSelectField
                  id="load-balance-strategy"
                  value={loadBalanceStrategy}
                  onChange={(value: string) => setLoadBalanceStrategy(value)}
                  options={loadBalanceOptions}
                  placeholder="Load Balance Strategy"
                  required={true}
                />
              </FormFieldWithTooltip>
            </Box>

            {/* Right Column - Prioritizers */}
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {/* Available Prioritizers */}
              <FormFieldWithTooltip
                htmlFor="available-prioritizers"
                label="Available Prioritizers"
                tooltipTitle="Prioritizers that are available to reprioritize FlowFiles in this processors work queue."
              >
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '8px',
                  marginTop: '8px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                }}>
                  {availablePrioritizers.map((prioritizer) => (
                    <Box
                      key={prioritizer}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '4px',
                        border: '1px solid #e0e0e0',
                        '&:hover': {
                          backgroundColor: '#eeeeee',
                        },
                      }}
                    >
                      <Box
                        onClick={() => handleMovePrioritizerToSelected(prioritizer)}
                        sx={{
                          fontSize: '12px',
                          color: '#5F6368',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          flex: 1,
                          cursor: 'pointer',
                        }}
                      >
                        {prioritizer}
                      </Box>
                      <ActionButton
                        icon={<Add size={16} style={{ color: '#6c757d' }} />}
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation();
                          handleMovePrioritizerToSelected(prioritizer);
                        }}
                        aria-label="Add prioritizer"
                        disableRipple={true}
                        sx={{
                          padding: '4px',
                          marginLeft: '8px',
                          minWidth: '24px',
                          width: '24px',
                          height: '24px',
                          '&:hover': {
                            backgroundColor: 'transparent',
                          },
                        }}
                        contentSx={{ gap: 0 }}
                      />
                    </Box>
                  ))}
                  {availablePrioritizers.length === 0 && (
                    <Box
                      sx={{
                        padding: '8px 12px',
                        color: '#9e9e9e',
                        fontSize: '14px',
                        fontStyle: 'italic',
                      }}
                    >
                      No available prioritizers
                    </Box>
                  )}
                </Box>
              </FormFieldWithTooltip>

              {/* Selected Prioritizers */}
              <FormFieldWithTooltip
                htmlFor="selected-prioritizers"
                label="Selected Prioritizers"
                tooltipTitle="Prioritizers that have been selected to reprioritize FlowFiles in this processors work queue. Multiple selected prioritizers will be considered in order from top to bottom."
              >
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '8px',
                  marginTop: '8px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                }}>
                  {selectedPrioritizers.map((prioritizer) => (
                    <Box
                      key={prioritizer}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 12px',
                        backgroundColor: '#f5f5f5',
                        borderRadius: '4px',
                        border: '1px solid #e0e0e0',
                        '&:hover': {
                          backgroundColor: '#eeeeee',
                        },
                      }}
                    >
                      <Box
                        onClick={() => handleMovePrioritizerToAvailable(prioritizer)}
                        sx={{
                          fontSize: '14px',
                          color: '#262626',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          flex: 1,
                          cursor: 'pointer',
                        }}
                      >
                        {prioritizer}
                      </Box>
                      <ActionButton
                        icon={<SubtractAlt size={16} style={{ color: '#6c757d' }} />}
                        onClick={(e: React.MouseEvent) => {
                          e.stopPropagation();
                          handleMovePrioritizerToAvailable(prioritizer);
                        }}
                        aria-label="Remove prioritizer"
                        disableRipple={true}
                        sx={{
                          padding: '4px',
                          marginLeft: '8px',
                          minWidth: '24px',
                          width: '24px',
                          height: '24px',
                          '&:hover': {
                            backgroundColor: 'transparent',
                          },
                        }}
                        contentSx={{ gap: 0 }}
                      />
                    </Box>
                  ))}
                  {selectedPrioritizers.length === 0 && (
                    <Box
                      sx={{
                        padding: '8px 12px',
                        color: '#5F6368',
                        fontSize: '12px',
                        fontWeight: 400,
                        fontFamily: 'Inter-t, sans-serif',
                      }}
                    >
                      No prioritizers selected
                    </Box>
                  )}
                </Box>
              </FormFieldWithTooltip>
            </Box>
          </Box>
        </TabPanel>
    </ReusablePanel>
  );
};

export default CreateConnectionModal;


// ProcessGroupBoxConfigPanel.tsx - Configuration panel component
import React from 'react';
import { Box, Tabs, Tab, TextField as MuiTextField } from '@mui/material';
import Panel from 'commonApp/Panel';
import { TEXT_FIELD_SX } from './processGroupConfigUtils';
import FormFieldLabel from './FormFieldLabel';
import StandardTextField from './StandardTextField';
import ProcessGroupCommonFields from './ProcessGroupCommonFields';

interface ProcessGroupBoxConfigPanelProps {
  isOpen: boolean;
  onClose: () => void;
  configTabValue: number;
  onTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  configName: string;
  onConfigNameChange: (value: string) => void;
  parameterContext: string;
  onParameterContextChange: (value: string) => void;
  applyRecursively: boolean;
  onApplyRecursivelyChange: (checked: boolean) => void;
  executionEngine: string;
  onExecutionEngineChange: (value: string) => void;
  flowFileConcurrency: string;
  onFlowFileConcurrencyChange: (value: string) => void;
  defaultFlowFileExpiration: string;
  onDefaultFlowFileExpirationChange: (value: string) => void;
  defaultBackPressureObjectThreshold: string;
  onDefaultBackPressureObjectThresholdChange: (value: string) => void;
  comments: string;
  onCommentsChange: (value: string) => void;
  onReset: () => void;
  onApply: () => void;
  isApplyDisabled: boolean;
  isResetDisabled: boolean; // Controls whether reset button is disabled (true when no changes made)
}

const ProcessGroupBoxConfigPanel: React.FC<ProcessGroupBoxConfigPanelProps> = ({
  isOpen,
  onClose,
  configTabValue,
  onTabChange,
  configName,
  onConfigNameChange,
  parameterContext,
  onParameterContextChange: _onParameterContextChange, // Intentionally unused - field is read-only
  applyRecursively,
  onApplyRecursivelyChange,
  executionEngine,
  onExecutionEngineChange,
  flowFileConcurrency,
  onFlowFileConcurrencyChange,
  defaultFlowFileExpiration,
  onDefaultFlowFileExpirationChange,
  defaultBackPressureObjectThreshold,
  onDefaultBackPressureObjectThresholdChange,
  comments,
  onCommentsChange,
  onReset,
  onApply,
  isApplyDisabled,
  isResetDisabled,
}) => {
  return (
    <Panel
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Processor Group"
      resetButtonLabel="Reset"
      submitButtonLabel="Apply"
      onReset={onReset}
      onSubmit={onApply}
      showResetButton={true}
      showSubmitButton={true}
      submitButtonDisabled={isApplyDisabled}
      resetButtonDisabled={isResetDisabled} // Pass reset disabled state to Panel component
    >
      {/* Outer container with overflow hidden to prevent horizontal scroll */}
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', flexShrink: 0 }}>
          <Tabs
            value={configTabValue}
            onChange={onTabChange}
            aria-label="Process group configuration tabs"
            sx={{
              minHeight: '42px',
              width: '100%', // Constrain tabs to panel width
              '& .MuiTab-root': {
                textTransform: 'none',
                fontSize: '12px',
                fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                fontWeight: 400,
                minHeight: '42px',
                padding: '8px 16px',
                color: '#5F6368',
                minWidth: 0, // Allow tabs to shrink below default minimum width
                flex: '1 1 0', // Make tabs share space equally (50% each)
                '&.Mui-selected': {
                  color: '#006fe6',
                  fontWeight: 600,
                },
              },
              '& .MuiTabs-indicator': {
                backgroundColor: '#006fe6',
              },
              '& .MuiTabs-flexContainer': {
                width: '100%', // Ensure flex container respects parent width
              },
            }}
          >
            <Tab label="Settings" />
            <Tab label="Comments" />
          </Tabs>
        </Box>

        {/* Content - overflowX: 'hidden' prevents horizontal scroll from child elements */}
        <Box sx={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '12px' }}>
          {/* Settings Tab */}
          {configTabValue === 0 && (
            <Box>
              {/* Name Field - Mandatory */}
              <Box sx={{ marginBottom: '24px' }}>
                <FormFieldLabel htmlFor="config-name">Name</FormFieldLabel>
                <StandardTextField
                  id="config-name"
                  value={configName}
                  onChange={onConfigNameChange}
                  placeholder="Name"
                  required={true}
                />
              </Box>

              {/* Common Process Group Fields */}
              <ProcessGroupCommonFields
                parameterContext={parameterContext}
                applyRecursively={applyRecursively}
                onApplyRecursivelyChange={onApplyRecursivelyChange}
                executionEngine={executionEngine}
                onExecutionEngineChange={onExecutionEngineChange}
                flowFileConcurrency={flowFileConcurrency}
                onFlowFileConcurrencyChange={onFlowFileConcurrencyChange}
                defaultFlowFileExpiration={defaultFlowFileExpiration}
                onDefaultFlowFileExpirationChange={onDefaultFlowFileExpirationChange}
                defaultBackPressureObjectThreshold={defaultBackPressureObjectThreshold}
                onDefaultBackPressureObjectThresholdChange={onDefaultBackPressureObjectThresholdChange}
                useFormFieldWithTooltip={true}
              />
            </Box>
          )}

          {/* Comments Tab */}
          {configTabValue === 1 && (
            <Box>
              <FormFieldLabel htmlFor="comments-textfield">Comments</FormFieldLabel>
              <MuiTextField
                id="comments-textfield"
                fullWidth
                multiline
                rows={10}
                value={comments}
                onChange={(e) => onCommentsChange(e.target.value)}
                placeholder="Enter comments"
                variant="outlined"
                size="small"
                sx={TEXT_FIELD_SX}
              />
            </Box>
          )}
        </Box>
      </Box>
    </Panel>
  );
};

export default ProcessGroupBoxConfigPanel;




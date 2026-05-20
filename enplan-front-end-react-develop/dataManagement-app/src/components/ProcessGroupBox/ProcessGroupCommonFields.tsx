// ProcessGroupCommonFields.tsx - Shared fields for process group configuration
// Extracted to reduce code duplication between ProcessGroupBoxConfigPanel and ProcessGroupBoxConfigurationContent
import React from 'react';
import { Box } from '@mui/material';
import { Add, InformationFilled } from '@carbon/icons-react';
import CustomCheckbox from 'commonApp/CustomCheckbox';
import CustomTooltip from 'commonApp/CustomTooltip';
import ActionButton from 'commonApp/ActionButton';
import TextField from 'commonApp/TextField';
import { LABEL_STYLE } from './processGroupConfigUtils';
import { TOOLTIP_CONFIG } from '../../constants/tooltipStyles';
import FormFieldLabel from './FormFieldLabel';
import FormFieldWithTooltip from './FormFieldWithTooltip';
import StandardTextField from './StandardTextField';
import StandardSelectField from './StandardSelectField';

const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));

interface ProcessGroupCommonFieldsProps {
  parameterContext: string;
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
  useFormFieldWithTooltip?: boolean; // Use FormFieldWithTooltip or FieldLabelWithTooltip variant
}

export const ProcessGroupCommonFields: React.FC<ProcessGroupCommonFieldsProps> = ({
  parameterContext,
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
  useFormFieldWithTooltip = true,
}) => {
  return (
    <>
      {/* Parameter Context */}
      <Box sx={{ marginBottom: '24px' }}>
        <FormFieldLabel htmlFor="parameter-context">Parameter Context</FormFieldLabel>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TextField
              id="parameter-context"
              label=""
              value={parameterContext}
              onChange={() => {}}
              placeholder="Parameter Context"
              required={false}
              fullWidth={true}
              size="small"
              readOnly={true}
            />
          </Box>
          <CustomTooltip
            title="Add Parameter Context"
            placement="top"
            slotProps={{
              ...TOOLTIP_CONFIG.slotProps,
              tooltip: {
                sx: {
                  ...(TOOLTIP_CONFIG.slotProps?.tooltip?.sx ?? {}),
                  borderRadius: '7px',
                },
              },
            }}
          >
            <span style={{ display: 'inline-block' }}>
              <ActionButton
                icon={<Add size={25} style={{ color: '#666' }} />}
                onClick={() => {}}
                disabled={true}
                text={null}
                sx={{ height: '30px', marginTop: '3px', minWidth: 'auto', width: 'auto', padding: 0, cursor: 'not-allowed', opacity: 0.4 }}
                contentSx={{ width: 'auto' }}
                disableRipple
              />
            </span>
          </CustomTooltip>
        </Box>
      </Box>

      {/* Apply Recursively */}
      <Box sx={{ marginBottom: '24px' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '2px', marginLeft: '1px' }}>
          <CustomCheckbox
            checked={applyRecursively}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onApplyRecursivelyChange(e.target.checked)}
          />
          <span style={LABEL_STYLE}>
            Apply Recursively
          </span>
          <React.Suspense fallback={<span />}>
            <IconWithTooltip
              title="When checked Parameter Context will be applied to the Process Group and all the embedded Process Groups recursively, if the user has the proper permissions on all the respective components. If the user does not have the proper permissions on any embedded Process Group, then the Parameter Context will not be applied for any components."
              placement="top"
              icon={(
                <Box 
                  component="button"
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    cursor: 'pointer', 
                    marginLeft: '2px',
                    justifyContent: 'center',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    '&:hover svg': {
                      color: '#87ceeb !important',
                      transition: 'color 0.1s ease'
                    },
                    '& svg': {
                      color: '#6c757d',
                      transition: 'color 0.1s ease',
                      pointerEvents: 'none'
                    }
                  }}
                >
                  <InformationFilled size={14} />
                </Box>
              )}
            />
          </React.Suspense>
        </Box>
      </Box>

      {/* Execution Engine - Mandatory */}
      <Box sx={{ marginBottom: '24px' }}>
        <FormFieldLabel htmlFor="execution-engine">Execution Engine</FormFieldLabel>
        <StandardSelectField
          id="execution-engine"
          value={executionEngine}
          onChange={onExecutionEngineChange}
          options={['Inherited', 'Standard', 'Stateless']}
          placeholder="Execution Engine"
          required={true}
        />
      </Box>

      {/* Process Group FlowFile Concurrency - Mandatory */}
      <Box sx={{ marginBottom: '24px' }}>
        <FormFieldLabel htmlFor="flowfile-concurrency">Process Group FlowFile Concurrency</FormFieldLabel>
        <StandardSelectField
          id="flowfile-concurrency"
          value={flowFileConcurrency}
          onChange={onFlowFileConcurrencyChange}
          options={['Single FlowFile Per Node', 'Single Batch Per Node', 'Unbounded']}
          placeholder="Process Group FlowFile Concurrency"
          required={true}
        />
      </Box>

      {/* Default FlowFile Expiration - Mandatory */}
      {useFormFieldWithTooltip ? (
        <FormFieldWithTooltip
          htmlFor="default-flowfile-expiration"
          label="Default FlowFile Expiration"
          tooltipTitle="This setting applies as the default FlowFile expiration for any new connection. Configuration of existing connections is unaffected."
        >
          <StandardTextField
            id="default-flowfile-expiration"
            value={defaultFlowFileExpiration}
            onChange={onDefaultFlowFileExpirationChange}
            placeholder="0 Sec"
            required={true}
          />
        </FormFieldWithTooltip>
      ) : (
        <Box sx={{ marginBottom: '24px' }}>
          <FormFieldLabel htmlFor="default-flowfile-expiration">Default FlowFile Expiration</FormFieldLabel>
          <StandardTextField
            id="default-flowfile-expiration"
            value={defaultFlowFileExpiration}
            onChange={onDefaultFlowFileExpirationChange}
            placeholder="0 Sec"
            required={true}
          />
        </Box>
      )}

      {/* Default Back Pressure Object Threshold - Mandatory */}
      {useFormFieldWithTooltip ? (
        <FormFieldWithTooltip
          htmlFor="default-back-pressure-threshold"
          label="Default Back Pressure Object Threshold"
          tooltipTitle="This setting applies as the default back pressure object count for any new connection. Configuration of existing connections is unaffected."
        >
          <StandardTextField
            id="default-back-pressure-threshold"
            value={defaultBackPressureObjectThreshold}
            onChange={onDefaultBackPressureObjectThresholdChange}
            placeholder="10000"
            required={true}
          />
        </FormFieldWithTooltip>
      ) : (
        <Box sx={{ marginBottom: '24px' }}>
          <FormFieldLabel htmlFor="default-back-pressure-threshold">Default Back Pressure Object Threshold</FormFieldLabel>
          <StandardTextField
            id="default-back-pressure-threshold"
            value={defaultBackPressureObjectThreshold}
            onChange={onDefaultBackPressureObjectThresholdChange}
            placeholder="10000"
            required={true}
          />
        </Box>
      )}
    </>
  );
};

export default ProcessGroupCommonFields;

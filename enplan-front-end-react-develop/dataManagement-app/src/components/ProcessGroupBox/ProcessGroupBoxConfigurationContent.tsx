// Component to render configuration panel content - extracted to reduce cognitive complexity
import React from 'react';
import { Box, Typography } from '@mui/material';
import FormSection from 'commonApp/FormSection';
import { InformationFilled } from '@carbon/icons-react';
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip'));
import CustomCheckbox from 'commonApp/CustomCheckbox';
import { ReadOnlyTextField, ConfigNameField, CommentsField } from './ProcessGroupBoxFormFields';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';
import { useWrappedSetter } from './ProcessGroupBoxSharedComponents';
import { VerificationResult } from './VerificationResult';
import { VerificationButton } from './VerificationButton';
import { AddPropertyButton } from './AddPropertyButton';
import { PropertiesGridContainer } from './PropertiesGridContainer';
import FormFieldWithTooltip from './FormFieldWithTooltip';
import StandardTextField from './StandardTextField';
import StandardSelectField from './StandardSelectField';
import ProcessGroupCommonFields from './ProcessGroupCommonFields';
import { LABEL_STYLE } from './processGroupConfigUtils';

interface ProcessGroupBoxConfigurationContentProps {
  isProcessor: boolean;
  configTabValue: number;
  state: ProcessGroupBoxState;
  configuration: ConfigurationHandlers;
  id: string;
  processorType: string;
  bundleGroup: string;
  bundleArtifact: string;
  bundleVersion: string;
  propertiesRowData: Array<{ id: number; property: string; value: string; propertyName: string }>;
  propertiesColumnDefs: Array<any>;
  propertiesDefaultColDef: any;
  propertiesGridOptions: any;
  handleVerification: () => void;
  relationships?: Array<{
    name: string;
    description: string;
    autoTerminate: boolean;
    retry: boolean;
  }>;
}

// Render processor settings tab content
interface ProcessorBundleInfo {
  processorType: string;
  bundleGroup: string;
  bundleArtifact: string;
  bundleVersion: string;
}

const renderProcessorSettingsTab = (
  configName: string,
  setConfigName: (name: string) => void,
  id: string,
  state: ProcessGroupBoxState,
  bundleInfo: ProcessorBundleInfo,
  wrappedSetters?: {
    setPenaltyDuration?: (value: string) => void;
    setYieldDuration?: (value: string) => void;
    setBulletinLevel?: (value: string) => void;
  }
) => (
  <Box>
    <ConfigNameField value={configName} onChange={setConfigName} />
    <ReadOnlyTextField
      id="processor-id"
      label="Id"
      value={id}
      onCopy={(value) => {
        navigator.clipboard.writeText(value);
        state.setIdCopied(true);
        setTimeout(() => state.setIdCopied(false), 2000);
      }}
      copied={state.idCopied}
    />
    <ReadOnlyTextField
      id="processor-type"
      label="Type"
      value={bundleInfo.processorType ? `${bundleInfo.processorType} ${bundleInfo.bundleVersion || ''}`.trim() : ''}
    />
    <ReadOnlyTextField
      id="processor-bundle"
      label="Bundle"
      value={bundleInfo.bundleGroup && bundleInfo.bundleArtifact ? `${bundleInfo.bundleGroup} - ${bundleInfo.bundleArtifact}` : ''}
    />
    {/*
      Penalty Duration and Yield Duration fields are rendered as read-only fields.
      They are intentionally not editable by the user (disabled for editing),
      but their values are still displayed for informational purposes.
    */}
    <FormFieldWithTooltip
      htmlFor="penalty-duration"
      label="Penalty Duration"
      tooltipTitle="Penalty duration for this processor"
    >
      <ReadOnlyTextField
        id="penalty-duration"
        label=""
        value={state.penaltyDuration}
      />
    </FormFieldWithTooltip>
    {/* Yield Duration is also rendered as a read-only field (disabled for editing). */}
    <FormFieldWithTooltip
      htmlFor="yield-duration"
      label="Yield Duration"
      tooltipTitle="Yield duration for this processor"
    >
      <ReadOnlyTextField
        id="yield-duration"
        label=""
        value={state.yieldDuration}
      />
    </FormFieldWithTooltip>
    <Box sx={{ marginBottom: '24px' }}>
      <FormFieldWithTooltip
        htmlFor="bulletin-level"
        label="Bulletin Level"
        tooltipTitle="Bulletin level for this processor"
      >
        <StandardSelectField
          id="bulletin-level"
          value={state.bulletinLevel}
          onChange={wrappedSetters?.setBulletinLevel || /* istanbul ignore next */ ((value: string) => state.setBulletinLevel(value))}
          options={['WARN', 'INFO', 'DEBUG', 'ERROR', 'NONE']}
          placeholder="Bulletin Level"
          required={false}
        />
      </FormFieldWithTooltip>
    </Box>
  </Box>
);

// Render processor scheduling tab content
const renderProcessorSchedulingTab = (
  state: ProcessGroupBoxState,
  wrappedSetters?: {
    setSchedulingStrategy?: (value: string) => void;
    setConcurrentTasks?: (value: string) => void;
    setRunSchedule?: (value: string) => void;
    setExecution?: (value: string) => void;
  }
) => (
  <Box>
    <FormFieldWithTooltip
      htmlFor="scheduling-strategy"
      label="Scheduling Strategy"
      tooltipTitle="Scheduling strategy for this processor"
    >
      <StandardSelectField
        id="scheduling-strategy"
        value={state.schedulingStrategy}
        onChange={wrappedSetters?.setSchedulingStrategy || /* istanbul ignore next */ ((value: string) => state.setSchedulingStrategy(value))}
        options={['Timer driven', 'Event driven', 'CRON driven', 'Primary node only']}
        placeholder="Scheduling Strategy"
        required={true}
      />
    </FormFieldWithTooltip>
    <FormFieldWithTooltip
      htmlFor="concurrent-tasks"
      label="Concurrent Tasks"
      tooltipTitle="Number of concurrent tasks for this processor"
    >
      <StandardTextField
        id="concurrent-tasks"
        value={state.concurrentTasks}
        onChange={wrappedSetters?.setConcurrentTasks || /* istanbul ignore next */ ((value: string) => state.setConcurrentTasks(value))}
        placeholder="1"
        required={true}
      />
    </FormFieldWithTooltip>
    <FormFieldWithTooltip
      htmlFor="run-schedule"
      label="Run Schedule"
      tooltipTitle="Run schedule for this processor"
    >
      <StandardTextField
        id="run-schedule"
        value={state.runSchedule}
        onChange={wrappedSetters?.setRunSchedule || /* istanbul ignore next */ ((value: string) => state.setRunSchedule(value))}
        placeholder="0 Sec"
        required={true}
      />
    </FormFieldWithTooltip>
    <Box sx={{ marginBottom: '24px' }}>
      <FormFieldWithTooltip
        htmlFor="execution"
        label="Execution"
        tooltipTitle="Execution mode for this processor"
      >
        <StandardSelectField
          id="execution"
          value={state.execution}
          onChange={wrappedSetters?.setExecution || /* istanbul ignore next */ ((value: string) => state.setExecution(value))}
          options={['All nodes', 'Primary node only']}
          placeholder="Execution"
          required={true}
        />
      </FormFieldWithTooltip>
    </Box>
  </Box>
);


// Render processor properties tab content
const renderProcessorPropertiesTab = (
  state: ProcessGroupBoxState,
  propertiesRowData: Array<{ id: number; property: string; value: string; propertyName: string }>,
  propertiesColumnDefs: Array<any>,
  propertiesDefaultColDef: any,
  propertiesGridOptions: any,
  handleVerification: () => void
) => (
  <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', marginBottom: '12px', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {/* Section heading using shared FormSection component from common-app */}
          <FormSection title="Required field" marginBottom={0} />
          <AddPropertyButton
            onClick={() => {
              state.setNewPropertyName('');
              state.setNewPropertySensitiveValue('No');
              state.setShowAddPropertyPanel(true);
            }}
          />

          <Box sx={{ marginLeft: '12px' }}>
            <FormSection title="Verification" marginBottom={0} />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <VerificationButton onClick={handleVerification} disabled={state.isVerifying} />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <Box className="process-group-properties-table" sx={{ width: '314px', border: '1px solid #E0E0E0', borderRadius: '8px', overflow: 'hidden' }}>
          <PropertiesGridContainer
            state={state}
            propertiesRowData={propertiesRowData}
            propertiesColumnDefs={propertiesColumnDefs}
            propertiesDefaultColDef={propertiesDefaultColDef}
            propertiesGridOptions={propertiesGridOptions}
          />
        </Box>

        <Box className="process-group-verification" sx={{ width: '240px', display: 'flex', flexDirection: 'column', gap: '12px', flexShrink: 0 }}>
          <Box sx={{ padding: '16px', backgroundColor: '#ffffff', border: '1px solid #E0E0E0', borderRadius: '8px', flex: 1, minHeight: 0 }}>
            <VerificationResult state={state} />
          </Box>
        </Box>
      </Box>
  </Box>
);

// Render processor relationships tab content
const renderProcessorRelationshipsTab = (
  state: ProcessGroupBoxState,
  relationships: Array<{
    name: string;
    description: string;
    autoTerminate: boolean;
    retry: boolean;
  }> = []
) => (
  <Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '24px' }}>
      {/* Not a section heading - has info icon, using LABEL_STYLE */}
      <Typography style={LABEL_STYLE}>
        Automatically Terminate/Retry Relationships
      </Typography>
      <React.Suspense fallback={<span />}>
        <IconWithTooltip
          title="Configure how flow files are handled for each relationship"
          placement="top"
          icon={(
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                cursor: 'pointer',
                justifyContent: 'center',
                color: '#6c757d',
                transition: 'color 150ms ease-in-out',
                '&:hover, &:focus': { color: '#87CEEB' }
              }}
              tabIndex={0}
              aria-label="Configure Automatically Terminate/Retry Relationships"
            >
              <InformationFilled size={14} style={{ transform: 'translateY(1px)' }} />
            </Box>
          )}
        />
      </React.Suspense>
    </Box>
    {relationships.map((relationship, index) => (
      <Box key={relationship.name} sx={{ marginBottom: index < relationships.length - 1 ? '32px' : '0' }}>
        {/* Not a section heading - relationship names use LABEL_STYLE */}
        <Typography style={{ ...LABEL_STYLE, marginBottom: '12px', textTransform: 'capitalize' }}>
          {relationship.name}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '8px' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomCheckbox
              checked={state.relationshipsTerminate[relationship.name] || false}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                state.setRelationshipsTerminate({
                  ...state.relationshipsTerminate,
                  [relationship.name]: e.target.checked
                })
              }
            />
            <Typography sx={{ fontSize: '12px', color: '#5F6368' }}>Terminate</Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CustomCheckbox
              checked={state.relationshipsRetry[relationship.name] || false}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
                state.setRelationshipsRetry({
                  ...state.relationshipsRetry,
                  [relationship.name]: e.target.checked
                })
              }
            />
            <Typography sx={{ fontSize: '12px', color: '#5F6368' }}>Retry</Typography>
          </Box>
        </Box>
        <Typography sx={{ fontSize: '12px', color: '#5F6368', fontStyle: 'italic' }}>
          {relationship.description}
        </Typography>
      </Box>
    ))}
  </Box>
);

// Render process group settings tab content
const renderProcessGroupSettingsTab = (
  configName: string,
  setConfigName: (name: string) => void,
  configuration: ConfigurationHandlers,
  wrappedSetters?: {
    setParameterContext?: (value: string) => void;
    setExecutionEngine?: (value: string) => void;
    setFlowFileConcurrency?: (value: string) => void;
    setDefaultFlowFileExpiration?: (value: string) => void;
    setDefaultBackPressureObjectThreshold?: (value: string) => void;
  }
) => (
  <Box>
    <ConfigNameField value={configName} onChange={setConfigName} />
    {/* Common Process Group Fields */}
    <ProcessGroupCommonFields
      parameterContext={configuration.parameterContext}
      applyRecursively={configuration.applyRecursively}
      onApplyRecursivelyChange={configuration.setApplyRecursively}
      executionEngine={configuration.executionEngine}
      onExecutionEngineChange={wrappedSetters?.setExecutionEngine || ((value: string) => configuration.setExecutionEngine(value))}
      flowFileConcurrency={configuration.flowFileConcurrency}
      onFlowFileConcurrencyChange={wrappedSetters?.setFlowFileConcurrency || ((value: string) => configuration.setFlowFileConcurrency(value))}
      defaultFlowFileExpiration={configuration.defaultFlowFileExpiration}
      onDefaultFlowFileExpirationChange={wrappedSetters?.setDefaultFlowFileExpiration || ((value: string) => configuration.setDefaultFlowFileExpiration(value))}
      defaultBackPressureObjectThreshold={configuration.defaultBackPressureObjectThreshold}
      onDefaultBackPressureObjectThresholdChange={wrappedSetters?.setDefaultBackPressureObjectThreshold || ((value: string) => configuration.setDefaultBackPressureObjectThreshold(value))}
      useFormFieldWithTooltip={false}
    />
  </Box>
);

export const ProcessGroupBoxConfigurationContent: React.FC<ProcessGroupBoxConfigurationContentProps> = ({
  isProcessor,
  configTabValue,
  state,
  configuration,
  id,
  processorType,
  bundleGroup,
  bundleArtifact,
  bundleVersion,
  propertiesRowData,
  propertiesColumnDefs,
  propertiesDefaultColDef,
  propertiesGridOptions,
  handleVerification,
  relationships = [],
}) => {
  const { configName, setConfigName, comments, setComments } = configuration;
  
  // Import function to mark user has edited
  const { markUserHasEdited } = require('./ProcessGroupBoxComponentDataUtils');
  
  // Wrapper functions that mark editing and then call the original setter
  const wrappedSetConfigName = useWrappedSetter(id, setConfigName, markUserHasEdited);
  const wrappedSetComments = useWrappedSetter(id, setComments, markUserHasEdited);
  const wrappedSetParameterContext = useWrappedSetter(id, configuration.setParameterContext, markUserHasEdited);
  const wrappedSetExecutionEngine = useWrappedSetter(id, configuration.setExecutionEngine, markUserHasEdited);
  const wrappedSetFlowFileConcurrency = useWrappedSetter(id, configuration.setFlowFileConcurrency, markUserHasEdited);
  const wrappedSetDefaultFlowFileExpiration = useWrappedSetter(id, configuration.setDefaultFlowFileExpiration, markUserHasEdited);
  const wrappedSetDefaultBackPressureObjectThreshold = useWrappedSetter(id, configuration.setDefaultBackPressureObjectThreshold, markUserHasEdited);
  
  // Wrapper for processor state setters
  const wrappedSetPenaltyDuration = useWrappedSetter(id, state.setPenaltyDuration, markUserHasEdited);
  const wrappedSetYieldDuration = useWrappedSetter(id, state.setYieldDuration, markUserHasEdited);
  const wrappedSetBulletinLevel = useWrappedSetter(id, state.setBulletinLevel, markUserHasEdited);
  const wrappedSetSchedulingStrategy = useWrappedSetter(id, state.setSchedulingStrategy, markUserHasEdited);
  const wrappedSetConcurrentTasks = useWrappedSetter(id, state.setConcurrentTasks, markUserHasEdited);
  const wrappedSetRunSchedule = useWrappedSetter(id, state.setRunSchedule, markUserHasEdited);
  const wrappedSetExecution = useWrappedSetter(id, state.setExecution, markUserHasEdited);

  // Create wrapped setters object to pass to render functions
  const processorWrappedSetters = {
    setPenaltyDuration: wrappedSetPenaltyDuration,
    setYieldDuration: wrappedSetYieldDuration,
    setBulletinLevel: wrappedSetBulletinLevel,
    setSchedulingStrategy: wrappedSetSchedulingStrategy,
    setConcurrentTasks: wrappedSetConcurrentTasks,
    setRunSchedule: wrappedSetRunSchedule,
    setExecution: wrappedSetExecution,
  };
  
  const processGroupWrappedSetters = {
    setParameterContext: wrappedSetParameterContext,
    setExecutionEngine: wrappedSetExecutionEngine,
    setFlowFileConcurrency: wrappedSetFlowFileConcurrency,
    setDefaultFlowFileExpiration: wrappedSetDefaultFlowFileExpiration,
    setDefaultBackPressureObjectThreshold: wrappedSetDefaultBackPressureObjectThreshold,
  };

  if (isProcessor) {
    if (configTabValue === 0) {
      return renderProcessorSettingsTab(configName, wrappedSetConfigName, id, state, {
        processorType,
        bundleGroup,
        bundleArtifact,
        bundleVersion,
      }, processorWrappedSetters);
    }
    if (configTabValue === 1) {
      return renderProcessorSchedulingTab(state, processorWrappedSetters);
    }
    if (configTabValue === 2) {
      return renderProcessorPropertiesTab(state, propertiesRowData, propertiesColumnDefs, propertiesDefaultColDef, propertiesGridOptions, handleVerification);
    }
    if (configTabValue === 3) {
      return renderProcessorRelationshipsTab(state, relationships);
    }
    if (configTabValue === 4) {
      return <CommentsField value={comments} onChange={wrappedSetComments} />;
    }
    return null;
  }

  if (configTabValue === 0) {
    return renderProcessGroupSettingsTab(configName, wrappedSetConfigName, configuration, processGroupWrappedSetters);
  }
  if (configTabValue === 1) {
    return <CommentsField value={comments} onChange={wrappedSetComments} />;
  }
  return null;
};


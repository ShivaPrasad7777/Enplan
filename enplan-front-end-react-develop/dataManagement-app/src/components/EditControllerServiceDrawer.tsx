import React, { useState, useEffect } from 'react';
import { Tabs, Tab, Box, TextField as MuiTextField } from '@mui/material';
import { InformationFilled } from '@carbon/icons-react';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { generateUUID } from '../utils/uuidUtils';
import './EditControllerServiceDrawer.scss';
import CopyIconWithTooltip from './CopyIconWithTooltip';

// Import CustomTooltip from common-app with fallback
const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip').catch(err => {
  console.error('Failed to load CustomTooltip from common-app:', err);
  return { 
    default: ({ children, title }: any) => <div title={title}>{children}</div>
  };
}));

import FormSection from 'commonApp/FormSection';
import ReusablePanel from './common/ReusablePanel';
import FormFieldLabel from './ProcessGroupBox/FormFieldLabel';
import StandardTextField from './ProcessGroupBox/StandardTextField';
import { ProcessGroupBoxRadioGroup } from './ProcessGroupBox/ProcessGroupBoxRadioGroup';
import { AddPropertyButton } from './ProcessGroupBox/AddPropertyButton';
import { PropertiesGridContainer } from './ProcessGroupBox/PropertiesGridContainer';
import { ValueDropdownPopover } from './ProcessGroupBox/ValueDropdownPopover';
import { VerificationButton } from './ProcessGroupBox/VerificationButton';
import { VerificationResult } from './ProcessGroupBox/VerificationResult';
import {
  createPropertiesRowData,
  createPropertiesColumnDefs,
  createPropertiesDefaultColDef,
  createPropertiesGridOptions,
  createCellRenderers
} from './ProcessGroupBox/ProcessGroupBoxGridHelpers';

// Import TextField and SelectField from common-app
const TextField = React.lazy(() => import('commonApp/TextField').catch(err => {
  console.error('Failed to load TextField from common-app:', err);
  return { default: () => <div>TextField failed to load</div> };
}));

const SelectField = React.lazy(() => import('commonApp/SelectField').catch(err => {
  console.error('Failed to load SelectField from common-app:', err);
  return { default: () => <div>SelectField failed to load</div> };
}));

// NOTE: use ReusablePanel (wrapper) instead of importing Panel directly
// ReusablePanel is imported below and allows custom widths via CSS variable

// Import ActionButton from common-app (icon-only action button)
const ActionButton = React.lazy(() => import('commonApp/ActionButton').catch(err => {
  console.error('Failed to load ActionButton from common-app:', err);
  return {
    default: (props: any) => <button {...props}>{props.icon ?? props.children}</button>
  };
}));
// Lazy load shared IconWithTooltip to standardize info icons
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip').catch(err => {
  console.error('Failed to load IconWithTooltip from common-app:', err);
  return { default: ({ title, icon }: any) => <span title={title}>{icon}</span> };
}));
interface EditControllerServiceDrawerProps {
  open: boolean;
  onClose: () => void;
  service: {
    id: string;
    name: string;
    state: string;
  } | null;
  onConfirm: () => void;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`edit-controller-service-tabpanel-${index}`}
      aria-labelledby={`edit-controller-service-tab-${index}`}
      className="edit-controller-service-drawer__tab-panel"
    >
      {value === index && <Box sx={{ p: 0 }}>{children}</Box>}
    </div>
  );
};

const EditControllerServiceDrawer: React.FC<EditControllerServiceDrawerProps> = ({
  open,
  onClose,
  service,
  onConfirm
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [serviceDetails, setServiceDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form state
  // For bulletinLevel, we want to default to 'NONE' in the form if it's missing or empty in the API, but we want to keep the original value as-is for change detection (only default the displayed value, not the original value)
  const [serviceName, setServiceName] = useState('');
  const [bulletinLevel, setBulletinLevel] = useState('');
  const [properties, setProperties] = useState<Record<string, string>>({});
  const originalPropertiesRef = React.useRef<Record<string, any>>({});
  const [comments, setComments] = useState('');
  const [propertiesChanged, setPropertiesChanged] = useState(false); // Track if properties were modified (not used anymore since properties are read-only)
  
  // Track original values and changes for Apply button state
  const [originalServiceName, setOriginalServiceName] = useState('');
  const [originalBulletinLevel, setOriginalBulletinLevel] = useState('');
  const [originalComments, setOriginalComments] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  // Properties tab additional state to mirror Processor UI
  const propertiesGridRef = React.useRef<any>(null);
  const [selectedValueProperty, setSelectedValueProperty] = useState<{ name: string; value: string } | null>(null);
  const [valueDropdownAnchor, setValueDropdownAnchor] = useState<HTMLElement | null>(null);
  const [valueDropdownText, setValueDropdownText] = useState('');
  const [valueSetEmptyString, setValueSetEmptyString] = useState(false);
  const [showAddPropertyPanel, setShowAddPropertyPanel] = useState(false);
  const [newPropertyName, setNewPropertyName] = useState('');
  const [newPropertySensitiveValue, setNewPropertySensitiveValue] = useState<'Yes' | 'No'>('No');
  const [showEditParameterPanel, setShowEditParameterPanel] = useState(false);
  const [parameterName, setParameterName] = useState('');
  const [parameterValue, setParameterValue] = useState('');
  
  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  // Reset state when drawer closes
  useEffect(() => {
    if (!open) {
      setTabValue(0);
      setError(null);
      setServiceDetails(null);
      setServiceName('');
      setBulletinLevel('');
      setProperties({});
      setComments('');
      setPropertiesChanged(false);
      // Reset original values and change tracking
      setOriginalServiceName('');
      setOriginalBulletinLevel('');
      setOriginalComments('');
      originalPropertiesRef.current = {};
      setHasChanges(false);
      // Reset verification state
      setIsVerifying(false);
      setVerificationResult(null);
    }
  }, [open]);

  // Fetch service details when drawer opens
  useEffect(() => {
    if (open && service?.id) {
      fetchServiceDetails();
    }
  }, [open, service?.id]);

  const fetchServiceDetails = async () => {
    if (!service?.id) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const details = await nifiApiService.getControllerService(service.id);
      setServiceDetails(details);
      
      // Set form values from details
      if (details.component) {
        // Extract service name, bulletinLevel, and comments
        const initialServiceName = details.component.name || '';
        const initialBulletinLevel = details.component.bulletinLevel ?? '';
        const initialComments = details.component.comments || '';
        
        // Set form state with values from API
        setServiceName(initialServiceName);
        setBulletinLevel(initialBulletinLevel);
        setComments(initialComments);
        
        // Store original values for change detection
        setOriginalServiceName(initialServiceName);
        setOriginalBulletinLevel(initialBulletinLevel);
        setOriginalComments(initialComments);
        
        // Extract properties - NiFi API returns properties as { key: { value: string } }
        const props: Record<string, string> = {};
        if (details.component.properties) {
          Object.keys(details.component.properties).forEach(key => {
            const propValue = details.component.properties[key];
            // Handle both formats: { value: string } or just string
            props[key] = typeof propValue === 'object' && propValue !== null 
              ? (propValue.value || '') 
              : (propValue || '');
          });
        }
        setProperties(props);
        // Capture original properties (preserve nulls/objects if present)
        originalPropertiesRef.current = details.component.properties || {};
        
        // Reset change tracking
        setHasChanges(false);
      }
    } catch (err: any) {
      console.error('Failed to fetch controller service details:', err);
      setError(err.message || 'Failed to fetch controller service details');
    } finally {
      setIsLoading(false);
    }
  };

  // Detect changes to enable/disable Apply button
  useEffect(() => {
    // Compare current values with original values
    const serviceNameChanged = serviceName !== originalServiceName;
    const bulletinLevelChanged = bulletinLevel !== originalBulletinLevel;
    const commentsChanged = comments !== originalComments;
    
    // Compare properties
    const currentKeys = Object.keys(properties);
    const originalKeys = Object.keys(originalPropertiesRef.current);
    
    let propertiesHaveChanged = false;
    
    // Check if number of properties changed
    if (currentKeys.length !== originalKeys.length) {
      propertiesHaveChanged = true;
    } else {
      // Check if any property value changed
      for (const key of currentKeys) {
        const currentVal = properties[key];
        const originalProp = originalPropertiesRef.current[key];
        const originalVal = typeof originalProp === 'object' && originalProp !== null 
          ? (originalProp.value || '') 
          : (originalProp || '');
        
        if (currentVal !== originalVal) {
          propertiesHaveChanged = true;
          break;
        }
      }
    }
    
    // If name, bulletin level, or comments changed, or if properties have changed, enable Apply button
    const anyChanges = serviceNameChanged || bulletinLevelChanged || commentsChanged || propertiesHaveChanged;
    setHasChanges(anyChanges);
  }, [serviceName, bulletinLevel, comments, properties, originalServiceName, originalBulletinLevel, originalComments]);

  // Properties grid helpers
  const handleValueClick = (e: React.MouseEvent, propertyName: string, value: string) => {
    e.stopPropagation();
    setSelectedValueProperty({ name: propertyName, value: value || '' });
    setValueDropdownText(value || '');
    setValueSetEmptyString(false);
    setValueDropdownAnchor(e.currentTarget as HTMLElement);
  };

  const handleEditClick = (e: React.MouseEvent, propertyName: string, value: string) => {
    e.stopPropagation();
    setParameterName(propertyName);
    setParameterValue(value || '');
    setShowEditParameterPanel(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, propertyName: string) => {
    e.stopPropagation();
    setProperties(prev => {
      const newProps = { ...prev };
      delete newProps[propertyName];
      return newProps;
    });
    setPropertiesChanged(true);
  };

  const handleAddProperty = async () => {
    setShowAddPropertyPanel(true);
  };

  // Create grid data/defs using shared helpers
  const propertiesRowData = React.useMemo(() => createPropertiesRowData(properties), [properties]);
  const cellRenderers = React.useMemo(() => createCellRenderers(handleValueClick, handleEditClick, handleDeleteClick), []);
  const propertiesColumnDefs = React.useMemo(() => createPropertiesColumnDefs(cellRenderers.propertyCellRenderer, cellRenderers.valueCellRenderer, cellRenderers.actionsCellRenderer), [cellRenderers]);
  const propertiesDefaultColDef = React.useMemo(() => createPropertiesDefaultColDef(), []);
  const propertiesGridOptions = React.useMemo(() => createPropertiesGridOptions(), []);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  // Ensure any property edits via shared popover mark properties as changed
  const setPropertiesWithChangedFlag = (p: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => {
    setProperties(p as any);
    setPropertiesChanged(true);
  };

  const handleCopyId = () => {
    if (service?.id) {
      navigator.clipboard.writeText(service.id);
    }
  };

  // Helper to detect if error is a 409 conflict
  const isConflictError = (err: any): boolean => {
    const errorDetails = String(err?.response?.data?.details ?? '');
    const errorMessage = String(err?.message ?? '');
    const errorError = String(err?.response?.data?.error ?? '');
    const responseStatus = err?.response?.status;
    
    return responseStatus === 409 || 
           (responseStatus === 500 && 
            (errorDetails.includes('409') || 
             errorMessage.includes('409') ||
             errorError.includes('409')));
  };

  // Helper to refresh revision and update payload
  const refreshRevisionAndUpdatePayload = async (updateData: any, attempt: number, serviceId: string): Promise<void> => {
    const preFetchDelay = 100 * attempt;
    await new Promise(resolve => setTimeout(resolve, preFetchDelay));
    
    const refreshedDetails = await nifiApiService.getControllerService(serviceId);
    const latestVersion = refreshedDetails.revision?.version ?? 0;
    const newClientId = generateUUID();
    
    const newRevision = {
      version: typeof latestVersion === 'number' && !isNaN(latestVersion) ? latestVersion : 0,
      clientId: newClientId
    };
    
    updateData.revision = newRevision;
    
    const retryDelay = 500 * attempt;
    await new Promise(resolve => setTimeout(resolve, retryDelay));
  };

  // Helper to retry update with conflict handling
  const retryUpdateWithConflictHandling = async (updateData: any, maxRetries: number, serviceId: string): Promise<void> => {
    let attempt = 0;
    
    while (attempt <= maxRetries) {
      try {
        attempt++;
        await nifiApiService.updateControllerService(serviceId, updateData);
        return; // Success
      } catch (err: any) {
        const isConflict = isConflictError(err);
        
        if (isConflict && attempt <= maxRetries) {
          await refreshRevisionAndUpdatePayload(updateData, attempt, serviceId);
          continue;
        }
        
        throw err;
      }
    }
  };

  const handleApply = async () => {
    if (!service || !serviceDetails) return;
    
    setIsSubmitting(true);
    setError(null);
    
    let updateData: any = null;
    
    try {
      const latestServiceDetails = await nifiApiService.getControllerService(service.id);
      const latestVersion = latestServiceDetails.revision?.version ?? 0;
      const revision = {
        version: typeof latestVersion === 'number' && !isNaN(latestVersion) ? latestVersion : 0,
        clientId: generateUUID()
      };

      // Use the current form serviceName if changed, otherwise use original from latest details
      const componentName = serviceName.trim() || latestServiceDetails.component?.name || service.name || '';
      if (!componentName) {
        throw new Error('Service name is required but not available');
      }
      
      const component: any = {
        id: service.id,
        name: componentName,
        // If bulletinLevel is empty or only whitespace, default to 'NONE'
        bulletinLevel: (bulletinLevel && String(bulletinLevel).trim()) ? bulletinLevel : 'NONE',
        comments: comments ?? ''
      };

      if (propertiesChanged) {
        // ✅ FIX: Send ONLY changed properties (diff approach)
        // Compare current form values vs original NiFi values
        // Only include properties that were actually modified by the user
        const changedProperties: Record<string, any> = {};
        
        // Helper to extract value from NiFi property format
        const extractOriginalValue = (prop: any): string => {
          if (prop === null || prop === undefined) return '';
          if (typeof prop === 'object' && prop !== null) {
            return prop.value ?? '';
          }
          return String(prop);
        };

        // Check each current property for changes
        Object.keys(properties).forEach((key) => {
          if (!key || key.startsWith('nifi.')) return; // Skip internal keys
          
          const currentVal = properties[key] ?? '';
          const originalProp = originalPropertiesRef.current[key];
          const originalVal = extractOriginalValue(originalProp);
          
          // If value changed, include it
          if (currentVal !== originalVal) {
            // Send null if user cleared the value
            if (currentVal.trim() === '' && originalVal.trim() !== '') {
              changedProperties[key] = null;
            } else {
              changedProperties[key] = currentVal.trim();
            }
          }
        });
        
        // Check for removed properties (existed in original but not in current)
        Object.keys(originalPropertiesRef.current).forEach((key) => {
          if (!key || key.startsWith('nifi.')) return;
          if (!Object.hasOwn(properties, key)) {
            // Property was removed - send null to clear it
            changedProperties[key] = null;
          }
        });

        // Only include properties object if there are actual changes
        if (Object.keys(changedProperties).length > 0) {
          component.properties = changedProperties;
        }
      }

      updateData = {
        revision,
        disconnectedNodeAcknowledged: false,
        component
      };

      await retryUpdateWithConflictHandling(updateData, 3, service.id);

      onConfirm();
      onClose();
    } catch (err: any) {
      console.error('Failed to update controller service:', err);
      const errorMessage = err?.response?.data?.message ?? 
                          err?.response?.data?.error ?? 
                          err?.message ?? 
                          'Failed to update controller service';
      
      if (comments && comments.trim() !== '') {
        console.error('Error updating comments (not shown to user):', errorMessage);
        onConfirm();
        onClose();
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const getServiceVersion = () => {
    if (serviceDetails?.component?.bundle) {
      return serviceDetails.component.bundle.version ?? '';
    }
    return '';
  };

  const getServiceType = () => {
    if (serviceDetails?.component) {
      const type = serviceDetails.component.type ?? '';
      const version = getServiceVersion();
      return version ? `${type} ${version}` : type;
    }
    return '';
  };

  const getSupportedServices = () => {
    // This would come from the API response - for now return empty array
    if (serviceDetails?.component?.supportsControllerService) {
      return Array.isArray(serviceDetails.component.supportsControllerService)
        ? serviceDetails.component.supportsControllerService
        : [serviceDetails.component.supportsControllerService];
    }
    return [];
  };

  const bulletinLevelOptions = ['WARN', 'INFO', 'DEBUG', 'ERROR', 'NONE'];

  // Check if there are any properties in the required field table
  const hasRequiredFieldData = React.useMemo(() => {
    if (!serviceDetails?.component?.descriptors) {
      return false;
    }
    
    const validDescriptors = Object.keys(serviceDetails.component.descriptors).filter(key => {
      const descriptor = serviceDetails.component.descriptors[key];
      // Only count properties that are not sensitive and not required by framework
      return !descriptor.sensitive && !key.startsWith('nifi.');
    });
    
    return validDescriptors.length > 0;
  }, [serviceDetails]);

  // Helper function to extract verification request ID from response
  const extractVerificationRequestId = (verificationResponse: any): string | null => {
    // First, check if response itself is the request object (direct response)
    if (verificationResponse?.id && !verificationResponse?.request) {
      return verificationResponse.id;
    }
    
    // Try nested structures
    const id = verificationResponse?.request?.id ?? 
               verificationResponse?.request?.requestId ??
               verificationResponse?.verificationRequest?.id ??
               verificationResponse?.verificationRequest?.requestId ??
               verificationResponse?.verificationRequestId ??
               verificationResponse?.id ??
               verificationResponse?.requestId;
    
    if (id) {
      return id;
    }
    
    // If still no ID, check if response is nested differently or is an array
    if (Array.isArray(verificationResponse)) {
      const firstItem = verificationResponse[0];
      return firstItem?.id ?? firstItem?.requestId ?? firstItem?.request?.id ?? null;
    }
    
    if (verificationResponse?.request) {
      const request = verificationResponse.request;
      return request.id ?? request.requestId ?? request.verificationRequestId ?? null;
    }
    
    return null;
  };

  // Helper function to check if verification is complete
  const isVerificationComplete = (verificationData: any): boolean => {
    const request = verificationData?.request ?? verificationData;
    return request?.complete === true || 
           request?.status === 'COMPLETE' || 
           request?.complete === 'true';
  };

  // Helper function to handle 404 error during polling
  const handle404PollError = async (
    serviceId: string,
    verificationRequestId: string,
    lastSuccessfulResponse: any
  ): Promise<any> => {
    if (lastSuccessfulResponse) {
      return lastSuccessfulResponse;
    }
    
    // Try one more time after a short delay
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      return await nifiApiService.getControllerServiceVerificationRequest(
        serviceId,
        verificationRequestId
      );
    } catch {
      throw new Error('Verification request was deleted before results could be retrieved');
    }
  };

  // Helper function to poll for verification results
  const pollVerificationResults = async (
    serviceId: string,
    verificationRequestId: string
  ): Promise<any> => {
    const maxAttempts = 30; // Poll for up to 30 seconds
    let attempts = 0;
    let verificationData: any = null;
    let lastSuccessfulResponse: any = null;
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between polls
      
      try {
        verificationData = await nifiApiService.getControllerServiceVerificationRequest(
          serviceId,
          verificationRequestId
        );
        
        lastSuccessfulResponse = verificationData;
        
        if (isVerificationComplete(verificationData)) {
          return verificationData;
        }
        
        attempts++;
      } catch (pollError: any) {
        if (pollError?.response?.status === 404) {
          return await handle404PollError(serviceId, verificationRequestId, lastSuccessfulResponse);
        }
        
        attempts++;
        
        // Log but continue polling for non-404 errors
        if (pollError?.response?.status !== 404) {
          console.warn('Error polling verification request:', pollError);
        }
      }
    }
    
    if (attempts >= maxAttempts && !verificationData && !lastSuccessfulResponse) {
      throw new Error('Verification request timed out');
    }
    
    return lastSuccessfulResponse ?? verificationData;
  };

  // Handle verification
  const handleVerify = async () => {
    if (!service?.id || isVerifying) return;
    
    setIsVerifying(true);
    setVerificationResult(null);
    
    let verificationRequestId: string | null = null;
    
    try {
      // ✅ FIX: Pass current form properties (user's pending changes)
      // This ensures verification validates what the user is about to save
      const currentFormProperties = { ...properties };
      
      // Step 1: Analyze configuration with current form values
      await nifiApiService.analyzeControllerServiceConfig(service.id, currentFormProperties);
      
      // Step 2: Create verification request with current form values
      const verificationResponse = await nifiApiService.createControllerServiceVerificationRequest(
        service.id,
        currentFormProperties,  // ✅ Use current form values instead of empty {}
        {}
      );
      
      // Log the response to debug structure
      console.log('Verification response:', verificationResponse);
      console.log('Verification response type:', typeof verificationResponse);
      console.log('Verification response keys:', verificationResponse ? Object.keys(verificationResponse) : 'null');
      
      // Extract request ID from response
      verificationRequestId = extractVerificationRequestId(verificationResponse);
      
      if (!verificationRequestId) {
        console.error('Full verification response structure:', JSON.stringify(verificationResponse, null, 2));
        throw new Error(`Failed to get verification request ID. Response: ${JSON.stringify(verificationResponse)}`);
      }
      
      console.log('Extracted verification request ID:', verificationRequestId);
      
      // Step 3: Poll for verification results
      const verificationData = await pollVerificationResults(service.id, verificationRequestId);
      setVerificationResult(verificationData);
      
    } catch (err: any) {
      console.error('Failed to verify controller service:', err);
    } finally {
      setIsVerifying(false);
      
      // Step 4: Clean up - delete verification request if it exists
      if (verificationRequestId && service?.id) {
        try {
          await nifiApiService.deleteControllerServiceVerificationRequest(
            service.id,
            verificationRequestId
          );
        } catch (cleanupError) {
          // Ignore cleanup errors
          console.warn('Failed to cleanup verification request:', cleanupError);
        }
      }
    }
  };

  

  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <ReusablePanel
        isOpen={open}
        width="588px"
        className="controller-service-edit-panel"
        onClose={onClose}
        title="Edit Controller Service"
        resetButtonLabel="Cancel"
        submitButtonLabel="Apply"
        onReset={onClose}
        onSubmit={handleApply}
        // Disable submit button if submitting, loading, no service loaded, or no changes made
        submitButtonDisabled={isSubmitting || !service || isLoading || !hasChanges}
        showResetButton={true}
        showSubmitButton={true}
        enableBlur={false}
      >
        <div className="edit-controller-service-drawer">
        {/* Tabs */}
        <div className="edit-controller-service-drawer__tabs-container">
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            className="edit-controller-service-drawer__tabs"
            aria-label="Edit controller service tabs"
            variant="standard"
            sx={{
              '& .MuiTabs-indicator': {
                backgroundColor: '#006fe6', // Blue underline for selected tab - matching header tabs
                height: '2px',
              },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontSize: '12px',
                fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                minHeight: '42px',
                padding: '8px 16px',
                cursor: 'pointer',
                // Default unselected state - matching header tabs
                color: '#5B6061',
                fontWeight: 400,
                transition: 'color 0.3s ease-in-out',
                // Hover state - blue color matching header tabs (only for unselected)
                '&:hover:not(.Mui-selected)': {
                  color: '#498eee',
                  fontWeight: 400,
                },
                // Selected state - darker blue matching header tabs
                '&.Mui-selected': {
                  color: '#1e88e5',
                  fontWeight: 600,
                },
                // Selected + hover - keep darker blue
                '&.Mui-selected:hover': {
                  color: '#1e88e5',
                  fontWeight: 600,
                },
              },
            }}
          >
            <Tab label="Settings" disableRipple className="edit-controller-service-drawer__tab" />
            <Tab label="Properties" disableRipple className="edit-controller-service-drawer__tab" />
            <Tab label="Comments" disableRipple className="edit-controller-service-drawer__tab" />
          </Tabs>
        </div>

        {/* Content */}
        <div className="edit-controller-service-drawer__content">
          {(() => {
            if (isLoading) {
              return <div className="edit-controller-service-drawer__loading"></div>;
            }
            
            if (error) {
              return <div className="edit-controller-service-drawer__error">{error}</div>;
            }
            
            return (
              <>
                {/* Settings Tab */}
              <TabPanel value={tabValue} index={0}>
                <div className="edit-controller-service-drawer__settings">
                  {/* Name Field */}
                  <div className="edit-controller-service-drawer__field">
                    <React.Suspense fallback={<div className="edit-controller-service-drawer__loading"></div>}>
                      <TextField
                        id="service-name-input"
                        label="Name"
                        value={serviceName}
                        onChange={(value: string) => setServiceName(value)}
                        readOnly={serviceDetails?.component?.state !== 'DISABLED'}
                        placeholder="Service Name"
                        fullWidth={true}
                      />
                    </React.Suspense>
                  </div>

                  <div className="edit-controller-service-drawer__field">
                    <React.Suspense fallback={
                      <div>
                        <label htmlFor="service-id-input" className="edit-controller-service-drawer__label">Id</label>
                        <div className="edit-controller-service-drawer__id-field" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input
                            id="service-id-input"
                            type="text"
                            value={service?.id ?? ''}
                            readOnly
                            style={{ flex: 1 }}
                            className="edit-controller-service-drawer__input"
                          />
                          {/* Copy button in the simple fallback UI shown while Suspense loads.
                              Uses the same `handleCopyId` callback so tooltip/clipboard
                              behavior matches the fully rendered TextField below. */}
                          <CopyIconWithTooltip
                            onCopy={handleCopyId}
                            size={16}
                            placement="top"
                            className="edit-controller-service-drawer__copy-button"
                            style={{
                              width: '28px',
                              height: '28px',
                              padding: '4px',
                              borderRadius: '4px',
                              backgroundColor: 'transparent',
                              alignSelf: 'center'
                            }}
                          />
                        </div>
                      </div>
                    }>
                      <div className="edit-controller-service-drawer__id-field" style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                        <div style={{ flex: 1 }}>
                          <TextField
                            id="service-id-input"
                            label="Id"
                            value={service?.id ?? ''}
                            onChange={() => {}}
                            readOnly={true}
                            placeholder=""
                            fullWidth={true}
                            style={{ width: '100%' }}
                          />
                        </div>
                        {/* Copy button next to the read-only TextField. Placed here
                            to keep the visual layout identical to the fallback above.
                            Tooltip shows 'Copied' for 3s when activated. */}
                        <CopyIconWithTooltip
                          onCopy={handleCopyId}
                          size={16}
                          placement="top"
                          className="edit-controller-service-drawer__copy-button"
                          style={{
                            width: '28px',
                            height: '28px',
                            padding: '4px',
                            borderRadius: '4px',
                            backgroundColor: 'transparent',
                          }}
                        />
                      </div>
                    </React.Suspense>
                  </div>

                  <div className="edit-controller-service-drawer__field">
                    <React.Suspense fallback={
                      <div>
                        <label htmlFor="service-type-input" className="edit-controller-service-drawer__label">Type</label>
                        <input
                          id="service-type-input"
                          type="text"
                          value={getServiceType()}
                          readOnly
                          className="edit-controller-service-drawer__input"
                        />
                      </div>
                    }>
                      <TextField
                        id="service-type-input"
                        label="Type"
                        value={getServiceType()}
                        onChange={() => {}}
                        readOnly={true}
                        placeholder=""
                        fullWidth={true}
                      />
                    </React.Suspense>
                  </div>

                  <div className="edit-controller-service-drawer__field">
                    <React.Suspense fallback={
                      <div>
                        <label htmlFor="service-bundle-input" className="edit-controller-service-drawer__label">Bundle</label>
                        <input
                          id="service-bundle-input"
                          type="text"
                          value={
                            serviceDetails?.component?.bundle
                              ? `${serviceDetails.component.bundle.group} - ${serviceDetails.component.bundle.artifact}`
                              : ''
                          }
                          readOnly
                          className="edit-controller-service-drawer__input"
                        />
                      </div>
                    }>
                      <TextField
                        id="service-bundle-input"
                        label="Bundle"
                        value={
                          serviceDetails?.component?.bundle
                            ? `${serviceDetails.component.bundle.group} - ${serviceDetails.component.bundle.artifact}`
                            : ''
                        }
                        onChange={() => {}}
                        readOnly={true}
                        placeholder=""
                        fullWidth={true}
                      />
                    </React.Suspense>
                  </div>

                  <div className="edit-controller-service-drawer__field">
                    <label htmlFor="supported-services-list" className="edit-controller-service-drawer__label">Supports Controller Service</label>
                    <div className="edit-controller-service-drawer__supported-services">
                      {getSupportedServices().length > 0 ? (
                        <ul className="edit-controller-service-drawer__supported-list">
                          {getSupportedServices().map((service: any, index: number) => (
                            <li key={`supported-service-${index}-${typeof service === 'string' ? service : service.type ?? ''}`}>
                              {typeof service === 'string' 
                                ? service 
                                : `${service.type ?? ''} ${service.version ?? ''} from ${service.bundle?.group ?? ''} - ${service.bundle?.artifact ?? ''}`
                              }
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="edit-controller-service-drawer__no-supported">
                          No supported controller services
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="edit-controller-service-drawer__field">
                    <div className="edit-controller-service-drawer__label-row">
                      <label htmlFor="bulletin-level-select" className="edit-controller-service-drawer__label">Bulletin Level</label>
                      <React.Suspense fallback={
                        <button className="edit-controller-service-drawer__info-icon-button" aria-label="Bulletin level information">
                          <InformationFilled size={14} />
                        </button>
                      }>
                        <React.Suspense fallback={<span />}>
                          <IconWithTooltip title="Bulletin level for this controller service" placement="top" enterDelay={500} icon={(
                            <button className="edit-controller-service-drawer__info-icon-button" aria-label="Bulletin level information">
                              <InformationFilled size={14} />
                            </button>
                          )} />
                        </React.Suspense>
                      </React.Suspense>
                    </div>
                    <React.Suspense fallback={<select id="bulletin-level-select"><option>{bulletinLevel}</option></select>}>
                      <SelectField
                        label=""
                        value={bulletinLevel}
                        onChange={(value: string) => setBulletinLevel(value)}
                        options={bulletinLevelOptions}
                        fullWidth
                        placeholder="Select Bulletin Level"
                      />
                    </React.Suspense>
                  </div>
                </div>
              </TabPanel>

              {/* Properties Tab */}
              <TabPanel value={tabValue} index={1}>
                <div className="edit-controller-service-drawer__properties">
                  <div className="edit-controller-service-drawer__properties-content">
                    <div className="edit-controller-service-drawer__properties-main">
                      <div className="edit-controller-service-drawer__properties-title-row">
                        <FormSection title="Required field" marginBottom={0} />
                        <AddPropertyButton onClick={handleAddProperty} marginLeft="auto" className="edit-controller-service-drawer__add-property-button" />
                      </div>
                      {propertiesRowData && propertiesRowData.length > 0 ? (
                        <div className="edit-controller-service-drawer__properties-table">
                              <PropertiesGridContainer
                                state={{ properties, setProperties: setPropertiesWithChangedFlag, propertiesGridRef } as any}
                            propertiesRowData={propertiesRowData}
                            propertiesColumnDefs={propertiesColumnDefs}
                            propertiesDefaultColDef={propertiesDefaultColDef}
                            propertiesGridOptions={propertiesGridOptions}
                          />
                        </div>
                      ) : (
                        <div className="edit-controller-service-drawer__no-properties">
                          No properties available
                        </div>
                      )}
                    </div>
                    <div className="edit-controller-service-drawer__properties-verification">
                      <div className="edit-controller-service-drawer__verification-header">
                        <FormSection title="Verification" marginBottom={0} />
                        <VerificationButton onClick={handleVerify} disabled={isVerifying || !hasRequiredFieldData} className="edit-controller-service-drawer__add-property-button" />
                      </div>
                      <div className="edit-controller-service-drawer__verification-box">
                        <VerificationResult state={{ isVerifying, verificationResult, setVerificationResult, setIsVerifying } as any} />
                      </div>
                    </div>
                  </div>
                  {/* Value editor popover used to edit property values */}
                  <ValueDropdownPopover
                    state={{
                      properties,
                      setProperties: setPropertiesWithChangedFlag,
                      selectedValueProperty,
                      setSelectedValueProperty,
                      valueDropdownAnchor,
                      setValueDropdownAnchor,
                      valueDropdownText,
                      setValueDropdownText,
                      valueSetEmptyString,
                      setValueSetEmptyString,
                      showEditParameterPanel,
                      setShowEditParameterPanel,
                      parameterName,
                      setParameterName,
                      parameterValue,
                      setParameterValue,
                      propertiesGridRef,
                    } as any}
                    controllerServiceId={service?.id}
                  />

                  {/* Add Property Panel for Controller Service */}
                  <ReusablePanel
                    isOpen={showAddPropertyPanel}
                    onClose={() => setShowAddPropertyPanel(false)}
                    title="Add Property"
                    resetButtonLabel="Reset"
                    submitButtonLabel="Submit"
                    customClassName="edit-parameter-add-property-panel"
                    onReset={() => {
                      setNewPropertyName('');
                      setNewPropertySensitiveValue('No');
                    }}
                    onSubmit={async () => {
                      if (!newPropertyName.trim()) return;

                      const propName = newPropertyName.trim();
                      console.info('[AddProperty] submitting property name:', propName);

                      try {
                        // Call controller-service descriptors endpoint with cookies/credentials via nifiApiService helper
                        const descResp = await nifiApiService.getControllerServicePropertyDescriptors(service?.id ?? '', propName, false);
                        console.info('[AddProperty] descriptors API responded:', descResp);

                        // If descriptor contains propertyDescriptor or component.descriptors, log details
                        const propDesc = descResp?.propertyDescriptor ?? descResp?.component?.descriptors?.[propName];
                        if (propDesc) {
                          console.debug('[AddProperty] found descriptor for property:', propName, propDesc);
                        } else {
                          console.debug('[AddProperty] descriptor not found, adding property anyway');
                        }

                        // Add property to UI state regardless of descriptor success (matches existing UX)
                        setProperties(prev => ({
                          ...prev,
                          [propName]: '',
                        }));
                        setPropertiesChanged(true);

                        // Close panel and reset form
                        setShowAddPropertyPanel(false);
                        setNewPropertyName('');
                        setNewPropertySensitiveValue('No');
                      } catch (err: any) {
                        console.error('[AddProperty] failed to fetch controller service descriptors:', err);
                        // Still add property as a fallback
                        setProperties(prev => ({
                          ...prev,
                          [propName]: '',
                        }));
                        setPropertiesChanged(true);
                        setShowAddPropertyPanel(false);
                        setNewPropertyName('');
                        setNewPropertySensitiveValue('No');
                      }
                    }}
                    showResetButton={true}
                    showSubmitButton={true}
                    submitButtonDisabled={!newPropertyName.trim()}
                    width="500px"
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '0' }}>
                      <Box>
                        <FormFieldLabel htmlFor="new-property-name">Property Name</FormFieldLabel>
                        <StandardTextField
                          id="new-property-name"
                          value={newPropertyName}
                          onChange={(value: string) => setNewPropertyName(value)}
                          placeholder="Property Name"
                          required={true}
                        />
                      </Box>

                      <Box>
                        <FormFieldLabel htmlFor="new-property-sensitive-value">Sensitive Value</FormFieldLabel>
                        <ProcessGroupBoxRadioGroup
                          name="new-property-sensitive-value"
                          value={newPropertySensitiveValue}
                          onChange={setNewPropertySensitiveValue}
                          disabled={true}
                          yesId="new-property-sensitive-yes"
                          noId="new-property-sensitive-no"
                        />
                      </Box>
                    </Box>
                  </ReusablePanel>
                </div>
              </TabPanel>

              {/* Comments Tab */}
              <TabPanel value={tabValue} index={2}>
                <div className="edit-controller-service-drawer__comments">
                    <MuiTextField
                      id="comments-textarea"
                      fullWidth
                      multiline
                      rows={10}
                      value={comments}
                      onChange={(e) => setComments(e.target.value)}
                      placeholder="Enter comments"
                      variant="outlined"
                      size="small"
                      aria-label="Comments"
                    />
                </div>
              </TabPanel>
              </>
            );
          })()}
        </div>

      </div>
      </ReusablePanel>
    </React.Suspense>
  );
};

export default EditControllerServiceDrawer;


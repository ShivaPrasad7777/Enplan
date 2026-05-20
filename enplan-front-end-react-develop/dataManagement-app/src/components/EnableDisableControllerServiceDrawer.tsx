import React, { useState, useEffect } from 'react';
import { Collapse, Box } from '@mui/material';
import { ChevronDown, ChevronRight, InformationFilled } from '@carbon/icons-react';
import './EnableDisableControllerServiceDrawer.scss';
import ActionButton from 'commonApp/ActionButton';
// Lazy load ButtonComposer from common-app (with fallback)
// Lazy load shared IconWithTooltip for info icons (dark design)
const IconWithTooltip = React.lazy(() => import('commonApp/IconWithTooltip').catch(err => {
  console.error('Failed to load IconWithTooltip from common-app:', err);
  return {
    default: ({ title, icon }: any) => <span title={title}>{icon}</span>
  };
}));
// ButtonComposer and CustomTooltip removed — not used after icon removal

// Import SelectField from common-app
const SelectField = React.lazy(() => import('commonApp/SelectField').catch(err => {
  console.error('Failed to load SelectField from common-app:', err);
  return { default: () => <div>SelectField failed to load</div> };
}));

// Import TextField from common-app
const TextField = React.lazy(() => import('commonApp/TextField').catch(err => {
  console.error('Failed to load TextField from common-app:', err);
  return { default: () => <div>TextField failed to load</div> };
}));

// Import Panel directly from common-app
const Panel = React.lazy(() => import('commonApp/Panel').catch(err => {
  console.error('Failed to load Panel from common-app:', err);
  return { 
    default: () => <div>Panel failed to load</div>
  };
}));

import { nifiApiService } from '../api/nifi/nifiApiService';

interface ReferencingComponent {
  id: string;
  name: string;
  type: string;
  state: string;
  groupId?: string;
}

interface EnableDisableControllerServiceDrawerProps {
  open: boolean;
  onClose: () => void;
  service: {
    id: string;
    name: string;
    state: string;
  } | null;
  action: 'enable' | 'disable';
  onConfirm: () => void;
}

const EnableDisableControllerServiceDrawer: React.FC<EnableDisableControllerServiceDrawerProps> = ({
  open,
  onClose,
  service,
  action,
  onConfirm
}) => {

  // Changed: default to collapsed so the referencing components list is closed on open
  const [isProcessorsExpanded, setIsProcessorsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scope, setScope] = useState<'service-only' | 'service-and-referencing'>('service-only');
  const [referencingComponents, setReferencingComponents] = useState<ReferencingComponent[]>([]);
  const [refsFetched, setRefsFetched] = useState(false);

  // Reset state when drawer closes
  useEffect(() => {
    if (!open) {
      // Default to collapsed when the drawer is closed so it opens collapsed next time
      setIsProcessorsExpanded(false);
      setError(null);
      setScope('service-only');
      setReferencingComponents([]);
      setRefsFetched(false);
    }
  }, [open]);

  // Fetch referencing components when drawer opens
  useEffect(() => {
    if (!open || !service?.id) return;
    let cancelled = false;
    (async () => {
      try {
        // mark fetch as in-progress so UI doesn't prematurely show "No referencing components"
        setRefsFetched(false);
        const resp = await nifiApiService.getControllerServiceReferences(service.id);
        // NiFi responses may use either `controllerServiceReferences` or
        // `controllerServiceReferencingComponents` depending on server/version.
        const refs = resp?.controllerServiceReferences ?? resp?.controllerServiceReferencingComponents ?? [];
        const mapped: ReferencingComponent[] = refs.map((r: any) => {
          const comp = r?.referencingComponent ?? r;
          return {
            id: comp?.id || r?.id || 'unknown',
            name: comp?.name || comp?.component?.name || 'Unknown',
            type: comp?.type || comp?.component?.type || r?.referencingComponentType || 'UNKNOWN',
            state: String(r?.state || comp?.state || comp?.component?.state || '').toUpperCase(),
            groupId: comp?.groupId || comp?.component?.parentGroupId || undefined
          } as ReferencingComponent;
        });
        if (!cancelled) setReferencingComponents(mapped);
      } catch (err: any) {
        console.warn('Failed to fetch referencing components, falling back to empty list', err);
        if (!cancelled) setReferencingComponents([]);
      } finally {
        if (!cancelled) setRefsFetched(true);
      }
    })();
    return () => { cancelled = true; };
  }, [open, action, service?.id]);

  const handleConfirm = async () => {
    if (!service) return;
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      // First get the current service details to get revision
      const serviceDetails = await nifiApiService.getControllerService(service.id);
      const revision = {
        version: serviceDetails.revision?.version || 0,
        clientId: serviceDetails.revision?.clientId
      };

      if (action === 'disable') {
        // For disable: First stop referencing components, then disable the service
        console.log('Disabling controller service - stopping referencing components first...');
        await nifiApiService.updateControllerServiceReferences(service.id, 'STOPPED', {});
        
        console.log('Disabling controller service...');
        await nifiApiService.disableControllerService(service.id, revision);
      } else {
        // For enable: Enable the service
        console.log('Enabling controller service...');
        await nifiApiService.enableControllerService(service.id, revision);
        
        // If scope is "service-and-referencing", start referencing components
        if (scope === 'service-and-referencing') {
          console.log('Starting referencing components...');
          try {
            await nifiApiService.updateControllerServiceReferences(service.id, 'RUNNING', {});
          } catch (refError: any) {
            // Log but don't fail if starting references fails - service is already enabled
            console.warn('Failed to start referencing components, but service is enabled:', refError);
          }
        }
      }

      // Call parent callback to refresh the list
      onConfirm();
      onClose();
    } catch (err: any) {
      console.error(`Failed to ${action} controller service:`, err);
      setError(err.message || `Failed to ${action} controller service`);
    } finally {
      setIsSubmitting(false);
    }
  };

  


  const actionTitle = action === 'enable' ? 'Enable Controller Service' : 'Disable Controller Service';
  const buttonText = action === 'enable' ? 'Enable' : 'Disable';

  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <Panel
        isOpen={open}        className="controller-service-enable-panel"
        onClose={onClose}
        title={actionTitle}
        resetButtonLabel="Cancel"
        submitButtonLabel={buttonText}
        onReset={onClose}
        onSubmit={handleConfirm}
        submitButtonDisabled={isSubmitting || !service}
        showResetButton={true}
        showSubmitButton={true}
        enableBlur={false}
      >
        <div className="enable-disable-drawer">

        {/* Content */}
        <div className="enable-disable-drawer__content">
          {/* Service and Referencing Components Row */}
          <div className="enable-disable-drawer__fields-row">
            {/* Service Field */}
            <div className="enable-disable-drawer__field">
              <React.Suspense fallback={
                <div>
                  <label htmlFor="service-name-input" className="enable-disable-drawer__label">Service</label>
                  <div className="enable-disable-drawer__service-input">
                    <input
                      id="service-name-input"
                      type="text"
                      value={service?.name ?? ''}
                      readOnly
                      className="enable-disable-drawer__input"
                      aria-label="Service name"
                      tabIndex={-1}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => e.preventDefault()}
                    />
                  </div>
                </div>
              }>
                <TextField
                  label="Service"
                  value={service?.name ?? ''}
                  onChange={() => {}} // No-op since it's read-only
                  readOnly={true}
                  placeholder=""
                />
              </React.Suspense>
              {/* Scope Section */}
              <div className="enable-disable-drawer__scope-field">
                {action === 'enable' ? (
                  <React.Suspense fallback={
                    <div>
                      <label htmlFor="scope-select" className="enable-disable-drawer__label">Scope*</label>
                      <select 
                        id="scope-select"
                        value={scope}
                        onChange={(e) => setScope(e.target.value as 'service-only' | 'service-and-referencing')}
                        className="enable-disable-drawer__scope-select"
                      >
                        <option value="service-only">Service only</option>
                        <option value="service-and-referencing">Service and referencing components</option>
                      </select>
                    </div>
                  }>
                    <SelectField
                      label="Scope*"
                      value={scope === 'service-only' ? 'Service only' : 'Service and referencing components'}
                      onChange={(value: string) => {
                        setScope(value === 'Service only' ? 'service-only' : 'service-and-referencing');
                      }}
                      options={['Service only', 'Service and referencing components']}
                      placeholder="Select scope"
                    />
                  </React.Suspense>
                ) : (
                  <React.Suspense fallback={
                    <div>
                      <label htmlFor="scope-text" className="enable-disable-drawer__label">Scope*</label>
                      <div className="enable-disable-drawer__service-input">
                        <input
                          id="scope-text"
                          type="text"
                          value="Service and referencing components"
                          readOnly
                          className="enable-disable-drawer__input"
                          aria-label="Scope"
                          tabIndex={-1}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => e.preventDefault()}
                        />
                      </div>
                    </div>
                  }>
                    <TextField
                      label="Scope*"
                      value="Service and referencing components"
                      onChange={() => {}} // No-op since it's read-only
                      readOnly={true}
                      placeholder=""
                    />
                  </React.Suspense>
                )}
              </div>
            </div>

            {/* Referencing Components Section */}
              <div className="enable-disable-drawer__field">
                <div className="enable-disable-drawer__label-row">
                  <label htmlFor="referencing-components-list" className="enable-disable-drawer__label">Referencing Components</label>
                <React.Suspense fallback={
                  <ActionButton
                    aria-label="Referencing components information"
                    icon={<InformationFilled size={14} style={{ pointerEvents: 'none', transition: 'color 0.1s ease' }} />}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'transparent',
                      border: 'none',
                      padding: 0,
                      margin: 0,
                      cursor: 'pointer',
                      flexShrink: 0,
                      verticalAlign: 'middle',
                      width: '14px',
                      height: '14px',
                      minWidth: '14px',
                      minHeight: '14px',
                      lineHeight: 0,
                      boxSizing: 'content-box'
                    }}
                  />
                }>
                  <React.Suspense fallback={<span />}>
                      <IconWithTooltip title="Referencing components" placement="top" enterDelay={500} icon={(
                        <Box
                          component="button"
                          type="button"
                          aria-label="Referencing components information"
                          onClick={(e) => { e.preventDefault(); }}
                          tabIndex={0}
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'transparent',
                            border: 'none',
                            padding: 0,
                            margin: 0,
                            cursor: 'pointer',
                            flexShrink: 0,
                            verticalAlign: 'middle',
                            width: '14px',
                            height: '14px',
                            minWidth: '14px',
                            minHeight: '14px',
                            lineHeight: 0,
                            boxSizing: 'content-box',
                            // change svg fill on hover to match other i icons
                            '&:hover svg': {
                              fill: '#33B5E5 !important'
                            }
                          }}
                        >
                          <InformationFilled size={14} style={{ fill: '#6c757d', transition: 'fill 120ms ease-in-out' }} />
                        </Box>
                      )} />
                    </React.Suspense>
                </React.Suspense>
              </div>
              <div className="enable-disable-drawer__components-list">
                {/** Render referencing components content (extracted from nested ternary for clarity) */}
                {(() => {
                  if (!refsFetched) {
                    return <div className="enable-disable-drawer__loading">Loading referencing components...</div>;
                  }

                  if (referencingComponents.length > 0) {
                    return (
                      <>
                        {/* Changed: use a semantic header button (with chevron left) instead of ActionButton
                            so the processors panel matches the screenshot and toggles collapse on click */}
                        <button
                          type="button"
                          className="enable-disable-drawer__collapse-header"
                          onClick={() => setIsProcessorsExpanded(!isProcessorsExpanded)}
                          onKeyDown={(e: React.KeyboardEvent<HTMLButtonElement>) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setIsProcessorsExpanded(!isProcessorsExpanded);
                            }
                          }}
                          aria-expanded={isProcessorsExpanded}
                          aria-label={`Processors (${referencingComponents.length}) toggle`}
                        >
                          {isProcessorsExpanded ? (
                            <ChevronDown size={12} className="enable-disable-drawer__chevron" />
                          ) : (
                            <ChevronRight size={12} className="enable-disable-drawer__chevron" />
                          )}
                          <span className="enable-disable-drawer__collapse-title">
                            Processors ({referencingComponents.length})
                          </span>
                        </button>
                        <Collapse in={isProcessorsExpanded}>
                          <ul className="enable-disable-drawer__components-items">
                            {referencingComponents.map((component) => (
                              <li key={component.id} className="enable-disable-drawer__component-item">
                                <span className="enable-disable-drawer__component-name">
                                  {component.name}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </Collapse>
                      </>
                    );
                  }

                  return <div className="enable-disable-drawer__no-components">No referencing components</div>;
                })()}

                {error && (
                  <div className="enable-disable-drawer__error">
                    {error}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
      </Panel>
    </React.Suspense>
  );
};

export default EnableDisableControllerServiceDrawer;


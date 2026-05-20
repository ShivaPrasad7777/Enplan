import React, { useRef, useState, useEffect } from 'react';
import { fetchMastersByGroup } from '../../services/masterLookupService';
import { fetchPlanningLevelsFromApi } from '../../services/planningLevelService';
import { Box, Container } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { ModulesRef } from '../../components/entityConfiguration/Modules';
import { entitySetupStyles } from '../../styles/entitySetup.styles';
import '../../styles/zoomUtils.css';
import { usePreventEmptySpaceSelection } from '../../../../common-app/src/hooks/usePreventEmptySpaceSelection';

// Module Federation imports for shared form chrome
const FormHeader = React.lazy(() => import('commonApp/FormHeader'));
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));
const FormSection = React.lazy(() => import('commonApp/FormSection'));
const TextField = React.lazy(() => import('commonApp/TextField'));
const SelectField = React.lazy(() => import('commonApp/SelectField'));

/**
 * PlanningModules - Modules sub-tab page for Planning Entity Setup
 * Renders the Modules configuration inside the standard Entity Setup form container
 */
const PlanningModules: React.FC = () => {
  const { entityId } = useParams<{ entityId: string }>();
  const navigate = useNavigate();
  const modulesRef = useRef<ModulesRef>(null);
  const containerRef = usePreventEmptySpaceSelection();

  const [isModified, setIsModified] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  // Local state for Mapping Level select fields
  const [location, setLocation] = useState<string>('');
  const [merchandise, setMerchandise] = useState<string>('');
  const [mappingLevelValue, setMappingLevelValue] = useState<string>('');

  // Options can be populated from APIs or parent props later
  const [locationOptions, setLocationOptions] = useState<string[]>([]);
  const [merchandiseOptions, setMerchandiseOptions] = useState<string[]>([]);
  const [mappingLevelOptions, setMappingLevelOptions] = useState<string[]>([]);

  // Guard helper: returns the provided `value` only if it exists in `options`.
  // This prevents passing invalid or stale values to controlled SelectFields
  // (which expect either a valid option or an empty string).
  const pickValid = (options?: string[], value?: any): string => {
    return Array.isArray(options) && options.includes(value) ? value : '';
  };

  // Use `pickValid` to ensure each selected value is present in the
  // corresponding options array. If not, provide an empty string so the
  // SelectField receives a safe, controlled value instead of an invalid one.
  const safeLocation = pickValid(locationOptions, location);
  const safeMerchandise = pickValid(merchandiseOptions, merchandise);
  const safeMappingLevel = pickValid(mappingLevelOptions, mappingLevelValue);
  
  // Fetch master names for Location and Merchandise and populate select options
  useEffect(() => {
    let mounted = true;
    const loadMasters = async () => {
      try {
        const [locMasters, merchMasters] = await Promise.all([
          fetchMastersByGroup(100, 'Location'),
          fetchMastersByGroup(100, 'Merchandise')
        ]);
        if (!mounted) return;
        setLocationOptions(Array.isArray(locMasters) ? locMasters.map(m => m.masterName) : []);
        setMerchandiseOptions(Array.isArray(merchMasters) ? merchMasters.map(m => m.masterName) : []);
      } catch (err) {
        console.error('[PlanningModules] failed to load master options', err);
      }
    };
    loadMasters();
    return () => { mounted = false; };
  }, []);

  // Fetch mapping levels (planning_level table) on mount
  useEffect(() => {
    let mounted = true;
    const loadMappingLevels = async () => {
      try {
        const levels = await fetchPlanningLevelsFromApi();
        if (!mounted) return;
        setMappingLevelOptions(Array.isArray(levels) ? levels.map(l => l.levelName) : []);
      } catch (err) {
        console.error('[PlanningModules] failed to load mapping levels', err);
      }
    };
    loadMappingLevels();
    return () => { mounted = false; };
  }, []);
  

  const handleSave = async () => {
    if (!modulesRef.current) return;
    try {
      setSaving(true);
      await modulesRef.current.saveModulesToEntity();
      setIsModified(false);
    } catch (err) {
      console.error('Error saving modules:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (modulesRef.current) {
      modulesRef.current.resetModules();
      setIsModified(false);
    }
  };

  const handleBack = () => {
    // Clear specific planning session keys then redirect to view page
    try {
      sessionStorage.removeItem('planningHeaderHost');
      sessionStorage.removeItem('planningEntityPath');
    } catch (e) {
      // ignore storage errors
    }
    try {
      if (entityId) {
        navigate(`/admin/entity-setup/view/${entityId}`);
      } else {
        navigate('/entitySetup');
      }
    } catch (e) {
      navigate('/entitySetup');
    }
  };

  // On any other navigation (component unmount) just clear the session keys
  useEffect(() => {
    return () => {
      try {
        sessionStorage.removeItem('planningHeaderHost');
        sessionStorage.removeItem('planningEntityPath');
      } catch (e) {
        // ignore
      }
    };
  }, []);

  return (
    <Box
      ref={containerRef}
      className={`entity-setup-form`}
      sx={{
        ...entitySetupStyles.container,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'visible',
        height: '100%',
        width: '100%',
      }}
    >
      {/*
        Main entity setup form container.
        - `ref={containerRef}`: used to prevent accidental selection of empty space.
        - Layout: column flexbox taking full height so header can remain sticky
          and the content area can scroll independently.
      */}
      {/* Sticky Header */}
      <Box sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: '#fff',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
        width: '100%',
        flexShrink: 0,
        borderBottom: '1px solid #e0e0e0',
      }}>
        {/*
          FormHeader: the shared form chrome used across Entity Setup pages.
          Props summary:
          - `title`: header title string shown at the top of the form.
          - `onBack`: navigate back handler (clears session keys then redirects).
          - `onReset`: resets the form to initial state.
          - `onCancel`: opens a confirmation dialog before discarding changes.
          - `onSave`: handler that saves modules and manages loading state.
          - `show*Button`: booleans to control which action buttons are visible.
          - `isFormModified`: indicates whether the form has unsaved changes.
          - `isSaveLoading`: true while save is in progress (shows spinner/disabled state).
          - `isSaveDisabled`: disables save when saving or when there are no changes.
        */}
        <FormHeader
          title="Budget Configuration"
          onBack={handleBack}
          onReset={handleReset}
          onCancel={() => { setConfirmOpen(true); setConfirmMessage('Are you sure you want to cancel your changes?'); }}
          onSave={handleSave}
          showBackButton={true}
          showResetButton={true}
          showCancelButton={true}
          showSaveButton={true}
          isFormModified={isModified}
          isSaveLoading={saving}
          isSaveDisabled={saving || !isModified}
        />
      </Box>

      {/* Scrollable Content */}
      <Box sx={{ ...entitySetupStyles.scrollableContent, flex: '1 1 auto', overflowY: 'auto', overflowX: 'hidden' }}>
        <Container maxWidth="xl" sx={{ py: '14px', px: '14px' }}>
          {/* Input Parameters section matching Entity Setup styles */}
          <Box sx={{ ...entitySetupStyles.entityFormContainer, position: 'relative', height: '100px' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '24px', alignItems: 'start', height: '100%' }}>
              {/* Column 1: existing form header + subheader */}
              <Box sx={{ gridColumn: '1 / 2' }}>
                <FormSection title="Input pareameters">
                  <Box component="div" sx={{ color: '#666', fontSize: '13px' }}>
                    Please select and configure
                  </Box>
                </FormSection>
              </Box>

              {/* Columns 2-4: reserved for future controls (empty for now) */}
              <Box sx={{ gridColumn: '2 / 5', height: '100%' }} />

              {/* Column 5: new header + subheader for Planning Granularity */}
              <Box sx={{ gridColumn: '5 / 6' }}>
                <FormSection title="Planning Granularity">
                  <Box component="div" sx={{ color: '#666', fontSize: '13px' }}>
                    Please select the level at which plan would be initialized
                  </Box>
                </FormSection>
              </Box>
            </Box>
            
            {/* Vertical divider positioned absolutely between columns 4 and 5 */}
            <Box sx={{ 
              position: 'absolute',
              left: 'calc((100% - 96px) * 0.8 + 74px)',
              top: '12px',
              bottom: '12px',
              width: '2px',
              backgroundColor: '#E0E0E0',
              borderRadius: 1,
              zIndex: 1
            }} />
          </Box>
          {/* Second white form container (6-column grid) */}
          <Box sx={{ ...entitySetupStyles.entityFormContainer, position: 'relative', mt: 2, minHeight: '100px' }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '24px', alignItems: 'start', height: '100%' }}>
              {/* Column 1-3: Mapping Level header (span 3 columns so helper text has full width) */}
              <Box sx={{ gridColumn: '1 / 4' }}>
                <FormSection title="Mapping Level">
                  <Box component="div" sx={{ color: '#666', fontSize: '13px', mb: 1 }}>
                    Please select the level at which mapping would happen
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' }}>
                    <Box sx={{
                      ...entitySetupStyles.formField,
                      minWidth: 0,
                      '& .form-field': {
                        width: '100% !important',
                        minWidth: 0,
                        boxSizing: 'border-box',
                      },
                      '& .form-field .MuiFormControl-root': {
                        width: '100% !important',
                        minWidth: 0,
                      },
                    }}>
                      {/* Select: Location
                          - Chooses the Location master used as one mapping dimension.
                          - Uses `safeLocation` to avoid passing stale/invalid values to the SelectField. */}
                      <React.Suspense fallback={<div></div>}>
                        <SelectField
                          label="Location"
                          value={safeLocation}
                          onChange={(v) => setLocation(v as string)}
                          options={locationOptions}
                          placeholder="Select"
                          required
                        />
                      </React.Suspense>
                    </Box>

                    <Box sx={{
                      ...entitySetupStyles.formField,
                      minWidth: 0,
                      '& .form-field': {
                        width: '100% !important',
                        minWidth: 0,
                        boxSizing: 'border-box',
                      },
                      '& .form-field .MuiFormControl-root': {
                        width: '100% !important',
                        minWidth: 0,
                      },
                    }}>
                      {/* Select: Merchandise
                          - Chooses the Merchandise master for mapping.
                          - Bound to `safeMerchandise` to ensure a valid controlled value. */}
                      <React.Suspense fallback={<div></div>}>
                        <SelectField
                          label="Merchandise"
                          value={safeMerchandise}
                          onChange={(v) => setMerchandise(v as string)}
                          options={merchandiseOptions}
                          placeholder="Select"
                          required
                        />
                      </React.Suspense>
                    </Box>

                    <Box sx={{
                      ...entitySetupStyles.formField,
                      minWidth: 0,
                      '& .form-field': {
                        width: '100% !important',
                        minWidth: 0,
                        boxSizing: 'border-box',
                      },
                      '& .form-field .MuiFormControl-root': {
                        width: '100% !important',
                        minWidth: 0,
                      },
                    }}>
                      {/* Select: Mapping Level
                          - Determines the granularity (planning level) to map/initialize plans at.
                          - Uses `safeMappingLevel` so the SelectField only receives valid options. */}
                      <React.Suspense fallback={<div></div>}>
                        <SelectField
                          label="Mapping Level"
                          value={safeMappingLevel}
                          onChange={(v) => setMappingLevelValue(v as string)}
                          options={mappingLevelOptions}
                          placeholder="Select"
                          required
                        />
                      </React.Suspense>
                    </Box>
                  </Box>
                </FormSection>
              </Box>

              {/* Column 4: Initialization Process Level header */}
              <Box sx={{ gridColumn: '4 / 5' }}>
                <FormSection title="Initialization Process Level">
                  <Box component="div" sx={{ color: '#666', fontSize: '13px' }}>
                    Configure initialization process level
                  </Box>
                </FormSection>
              </Box>
            </Box>
            
            {/* Vertical divider positioned absolutely between columns 3 and 4 */}
            <Box sx={{ 
              position: 'absolute',
              left: 'calc((100% - 120px) * 0.5 + 59px)',
              top: '12px',
              bottom: '12px',
              width: '2px',
              backgroundColor: '#E0E0E0',
              borderRadius: 1,
              zIndex: 1
            }} />
          </Box>
        </Container>
      </Box>

      <NotificationAlert
        // Whether the notification modal/alert is visible
        open={confirmOpen}

        // Visual style / severity of the notification (e.g. 'info' | 'warning' | 'error')
        variant="warning"

        // Headline text shown at the top of the alert
        title="Warning – Action Required"

        // Body text displayed inside the alert (uses local state string)
        message={confirmMessage}

        // Called when the user dismisses the alert (clicks outside or presses close)
        onClose={() => setConfirmOpen(false)}

        // Action buttons to render inside the alert. Each action is an object with:
        // - label: button text
        // - onClick: click handler
        // - emphasis: appearance hint ('primary' | 'secondary')
        actions={[
          { label: 'No', onClick: () => setConfirmOpen(false), emphasis: 'secondary' },
          { label: 'Yes', onClick: () => { setConfirmOpen(false); handleBack(); }, emphasis: 'primary' },
        ]}
      />
    </Box>
  );
};

export default PlanningModules;

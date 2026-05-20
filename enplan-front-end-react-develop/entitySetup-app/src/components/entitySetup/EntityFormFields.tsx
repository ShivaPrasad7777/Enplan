import React, { Suspense } from 'react';
import { Box } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/Reducers/rootReducer';
import { entitySetupStyles } from '../../styles/entitySetup.styles';

// Module Federation imports
export const loadFormSection = () => import('commonApp/FormSection');
export const loadTextField = () => import('commonApp/TextField');
export const loadConditionalField = () => import('commonApp/ConditionalField');
export const loadSelectField = () => import('commonApp/SelectField');

const FormSection = React.lazy(loadFormSection);
const TextField = React.lazy(loadTextField);
const ConditionalField = React.lazy(loadConditionalField);
const SelectField = React.lazy(loadSelectField);

// Small helpers extracted to reduce cognitive complexity in the component
const pickValid = (options?: string[], value?: any): string => {
  return Array.isArray(options) && options.includes(value) ? value : '';
};

const makeFilteredEntityOptions = (allEntities: any[], currentEntityId?: string) =>
  (Array.isArray(allEntities) ? allEntities : [])
    .filter(e => {
      const isRollupEntity = (e.entityType || '').toLowerCase().includes('rollup entity');
      const isNotDeleted = !e.softDeleted;
      const isNotCurrentEntity = e.id !== currentEntityId;
      return isRollupEntity && isNotDeleted && isNotCurrentEntity;
    })
    .map(e => e.displayName || e.legalBusinessName);

const resolveAssignedDisplay = (rawAssigned: any, allEntities: any[], filteredOptions: string[]) => {
  if (!rawAssigned) return '';
  const byId = Array.isArray(allEntities) ? allEntities.find(e => String(e.id) === String(rawAssigned)) : undefined;
  if (byId) return byId.displayName || byId.legalBusinessName || String(rawAssigned);
  return String(rawAssigned);
};

interface EntityFormFieldsProps {
  formData: any;
  validationErrors: any;
  entityTypeOptions: string[];
  countryOptions: string[];
  stateOptions: string[];
  currentEntityId?: string; // ID of the current entity being edited (if in edit mode)
  onInputChange: (field: string, value: any) => void;
  onCountryChange: (country: string) => void;
  onEntityTypeChange: (entityType: string) => void;
}

const EntityFormFields: React.FC<EntityFormFieldsProps> = ({
  formData,
  validationErrors,
  entityTypeOptions,
  countryOptions,
  stateOptions,
  currentEntityId,
  onInputChange,
  onCountryChange,
  onEntityTypeChange,
}) => {
  // Ensure the value passed to SelectField is one of the provided option strings.
  // `pickValid` returns the matched option or an empty string when the
  // current form value is not present in the options array. This prevents
  // SelectField from receiving an invalid value (which would show the
  // placeholder or cause uncontrolled value warnings) while the options
  // are still loading or when an id/display mismatch exists.
  const safeEntityType = pickValid(entityTypeOptions, formData.entityType);
  const safeCountry = pickValid(countryOptions, formData.country);
  const safeState = pickValid(stateOptions, formData.state);

  // Get entities from Redux store
  const allEntities = useSelector((state: RootState) => state.entities.items);

  // - `hasNoStatesForCountry`: true when a country is selected but the
  //   `stateOptions` array is present and empty (some countries have no states).
  // - `isStateFieldDisabled`: disables the State select when no country is
  //   selected or when `stateOptions` is not available/empty.
  // - `shouldShowStateError`: only surface a validation error for State when
  //   state options exist for the selected country (avoids showing an error for
  //   territories that have no states).
  // - `isStateRequired`: mark State as required only when a country is selected
  //   and there are state options to choose from.
  // - `statePlaceholder`: placeholder text that changes depending on whether
  //   a country has been selected.
  // - `legalNameChangeHandler`: prevents editing the legal business name when
  //   editing an existing entity (`currentEntityId` present).
  const hasNoStatesForCountry = !!formData.country && Array.isArray(stateOptions) && stateOptions.length === 0;
  const isStateFieldDisabled = !formData.country || !Array.isArray(stateOptions) || stateOptions.length === 0;
  const shouldShowStateError = !!validationErrors.state && !hasNoStatesForCountry;
  // When a country is selected and there are state options available,
  // the State field should be treated as required. For countries with no
  // states (empty `stateOptions`) we avoid marking State required.
  const isStateRequired = !!formData.country && Array.isArray(stateOptions) && stateOptions.length > 0;
  const statePlaceholder = formData.country ? 'Select State' : 'Please Select Country First';
  // Only allow changing the legal business name when creating a new entity.
  // When `currentEntityId` is present (edit mode) this handler is a no-op
  // to prevent accidental edits to the canonical legal name.
  const legalNameChangeHandler = (value: any) => { if (!currentEntityId) onInputChange('legalBusinessName', value); };

  // Filter entities for MultiSelectField options (extracted)
  const filteredEntityOptions = makeFilteredEntityOptions(allEntities, currentEntityId);

  // Determine the selected Assigned Entity value to display in the SelectField.
  // The backend / redux may store `assignedEntity` as an array of ids or display
  // names. The SelectField's `options` array contains display names, so map any
  // stored id to its corresponding displayName when possible. This avoids a
  // timing issue where the form is prefilled with an id but the Select shows the
  // placeholder because the value does not match an option string.
  const rawAssigned = Array.isArray(formData.assignedEntity) ? formData.assignedEntity[0] : (formData.assignedEntity || '');
  const assignedDisplayValue = resolveAssignedDisplay(rawAssigned, allEntities, filteredEntityOptions);
  
  console.log('🏗️ EntityFormFields render:', {
    formDataCountry: formData.country,
    formDataState: formData.state,
    stateOptions,
    safeState,
    stateIncluded: stateOptions.includes(formData.state)
  });

  // Shared styles for Country and State SelectFields to fix icon positioning in addressRow context
  // These styles prevent .form-field from being stretched and ensure proper icon positioning
  const addressRowSelectFieldStyles = {
    // FIX: Prevent .form-field Box from being stretched by addressRow's alignSelf: stretch
    // This ensures FormControl maintains proper width for icon positioning
    '& .form-field': {
      alignSelf: 'flex-start !important',
      width: '100% !important',
      maxWidth: '100% !important',
      position: 'relative !important',
      boxSizing: 'border-box !important',
    },
    // FIX: Ensure FormControl maintains proper width and positioning context
    '& .form-field .MuiFormControl-root': {
      alignSelf: 'flex-start !important',
      position: 'relative !important',
      width: '100% !important',
      maxWidth: '100% !important',
      boxSizing: 'border-box !important',
    },
    // FIX: Force dropdown icon to position correctly at right: 8px (not center)
    // Use maximum specificity to override any conflicting styles
    '& .form-field .MuiFormControl-root .form-field__dropdown-icon': {
      position: 'absolute !important',
      right: '8px !important',
      left: 'auto !important',
      top: '50% !important',
      bottom: 'auto !important',
      margin: '0 !important',
      transform: 'translateY(-50%) !important',
      zIndex: '1 !important',
      width: '16px !important',
      height: '16px !important',
    },
    '& .form-field .MuiFormControl-root .form-field__dropdown-icon[data-open="true"]': {
      transform: 'translateY(-50%) rotate(180deg) !important',
    },
    '& .form-field .MuiFormControl-root .form-field__dropdown-icon[data-open="false"]': {
      transform: 'translateY(-50%) rotate(0deg) !important',
    },
  };

  return (
    <Box sx={entitySetupStyles.entityFormContainer}>
      <Suspense fallback={<div></div>}>
        <FormSection title="Entity Details">
          <Box sx={entitySetupStyles.formRow}>
            <Box sx={entitySetupStyles.formField}>
              <Suspense fallback={<div></div>}>
                <ConditionalField
                  label="Legal Business Name"
                  value={formData.legalBusinessName}
                  onChange={legalNameChangeHandler}
                  required={!currentEntityId}
                  error={!!validationErrors.legalBusinessName}
                  errorMessage={validationErrors.legalBusinessName}
                  placeholder="Legal Business Name"
                  readOnly={!!currentEntityId} // Make read-only in edit mode
                />
              </Suspense>
            </Box>
            <Box sx={entitySetupStyles.formField}>
              <Suspense fallback={<div></div>}>
                <TextField
                  label="Display Name"
                  required
                  value={formData.displayName}
                  onChange={(value) => onInputChange('displayName', value)}
                  error={!!validationErrors.displayName}
                  errorMessage={validationErrors.displayName}
                  helperText={!validationErrors.displayName ? "If entered, this name will be displayed across application" : undefined}
                  placeholder="Display Name"
                />
              </Suspense>
            </Box>
            <Box sx={entitySetupStyles.formField}>
              <Suspense fallback={<div></div>}>
                <SelectField
                  label="Entity Type"
                  value={safeEntityType}
                  onChange={(v) => onEntityTypeChange(v as string)}
                  options={entityTypeOptions}
                  placeholder="Select Entity Type"
                  required
                  error={!!validationErrors.entityType}
                  errorMessage={validationErrors.entityType}
                />
              </Suspense>
            </Box>
            <Box sx={entitySetupStyles.formField}>
              <Suspense fallback={<div></div>}>
                <SelectField
                  label="Assigned Entity"
                  // `assignedDisplayValue` ensures the SelectField receives a
                  // display string (not an id). The backend may store
                  // `assignedEntity` as an id or displayName; `resolveAssignedDisplay`
                  // maps ids to the corresponding displayName so the Select shows
                  // the correct option and avoids placeholder/controlled warnings.
                  value={assignedDisplayValue}
                  onChange={(v) => onInputChange('assignedEntity', v as string)}
                  options={filteredEntityOptions}
                  placeholder="Please Select Entity Type First"
                  disabled={!formData.entityType}
                  error={!!validationErrors.assignedEntity}
                  errorMessage={validationErrors.assignedEntity}
                />
              </Suspense>
            </Box>
        </Box>
      </FormSection>
    </Suspense>

      {/* Address Section */}
      <Box sx={{ mb: 0}}>
        <Suspense fallback={<div></div>}>
          <FormSection title="Address">
            <Box sx={{...entitySetupStyles.addressRow, mb: 0}}>
              <Box sx={entitySetupStyles.formRow}>
                <Box sx={entitySetupStyles.formField}>
                  <Suspense fallback={<div></div>}>
                    <TextField
                      label="Address Line #1"
                      required
                      value={formData.addressLine1}
                      onChange={(value) => onInputChange('addressLine1', value)}
                      error={!!validationErrors.addressLine1}
                      errorMessage={validationErrors.addressLine1}
                      placeholder="Address Line #1"
                    />
                  </Suspense>
                </Box>
                <Box sx={entitySetupStyles.formField}>
                  <Suspense fallback={<div></div>}>
                    <TextField
                      label="Address Line #2"
                      value={formData.addressLine2}
                      onChange={(value) => onInputChange('addressLine2', value)}
                      error={!!validationErrors.addressLine2}
                      errorMessage={validationErrors.addressLine2}
                      placeholder="Address Line #2"
                    />
                  </Suspense>
                </Box>
              </Box>
              <Box sx={{...entitySetupStyles.formRow, mt: 0}}>
                <Box sx={{
                  ...entitySetupStyles.formField,
                  ...addressRowSelectFieldStyles,
                }}>
                  <Suspense fallback={<div></div>}>
                    <SelectField
                      label="Country"
                      value={safeCountry}
                      onChange={(v) => onCountryChange(v as string)}
                      options={countryOptions}
                      placeholder="Select Country"
                      required
                      error={!!validationErrors.country}
                      errorMessage={validationErrors.country}
                    />
                  </Suspense>
                </Box>
                <Box sx={{
                  ...entitySetupStyles.formField,
                  // Fix border-radius for disabled state fields (like Vatican City state field)
                  ...(hasNoStatesForCountry && {
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '8px !important',
                      '& .MuiOutlinedInput-notchedOutline': {
                        borderRadius: '8px !important',
                        boxShadow: 'none !important',
                        border: '1px solid #E0E0E0 !important'
                      }
                    }
                  }),
                  ...addressRowSelectFieldStyles,
                }}>
                  <Suspense fallback={<div></div>}>
                    <SelectField
                      label="State"
                      value={safeState}
                      required={isStateRequired}
                      onChange={(value) => onInputChange('state', value)}
                      options={stateOptions}
                      placeholder={statePlaceholder}
                      disabled={isStateFieldDisabled}
                      error={shouldShowStateError}
                      errorMessage={validationErrors.state}
                    />
                  </Suspense>
                </Box>
                <Box sx={entitySetupStyles.formField}>
                  <Suspense fallback={<div></div>}>
                    <TextField
                      label="City"
                      value={formData.city}
                      onChange={(value) => onInputChange('city', value)}
                      required
                      error={!!validationErrors.city}
                      errorMessage={validationErrors.city}
                      placeholder="City"
                    />
                  </Suspense>
                </Box>
                <Box sx={entitySetupStyles.formField}>
                  <Suspense fallback={<div></div>}>
                    <TextField
                      label="Pin/Zip Code"
                      value={formData.pinZipCode}
                      onChange={(value) => onInputChange('pinZipCode', value)}
                      required
                      error={!!validationErrors.pinZipCode}
                      errorMessage={validationErrors.pinZipCode}
                      placeholder="Pin/Zip Code"
                    />
                  </Suspense>
                </Box>
              </Box>
            </Box>
          </FormSection>
        </Suspense>
      </Box>
    </Box>
  );
};

export default EntityFormFields;
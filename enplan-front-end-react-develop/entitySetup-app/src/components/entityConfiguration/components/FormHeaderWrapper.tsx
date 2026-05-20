import React from 'react';
// Module Federation imports
const FormHeader = React.lazy(() => import('commonApp/FormHeader'));
import {
  getEditButtonVisibility,
  getFormModifiedState,
  getSaveDisabledState
} from '../../../store/Actions/entityConfigurationActions';
import { hasSessionPermission } from '../../../utils/permissionUtils';
import { usePreventEmptySpaceSelection } from '../../../../../common-app/src/hooks/usePreventEmptySpaceSelection';

interface FormHeaderWrapperProps {
  isEditMode: boolean;
  isViewMode?: boolean;
  isNextEnabled: boolean;
  isSaving: boolean;
  tabValue: number;
  isDataSaved: boolean;
  selectedCountries: string[];
  selectedCurrencies: string[];
  entityId: string | undefined;
  entity?: any; // Entity object to check progressPercentage
  periodSetup: any;
  modulesState: any;
  isDataModified: boolean;
  isPeriodSetupMandatoryFieldsFilled: () => boolean;
  isPeriodSetupModified: () => boolean;
  isRollupEntity: boolean;
  getHeaderTitle: () => string;
  onBack: () => void;
  onSave: () => void;
  onReset: () => void;
  onEdit: () => void;
  onNext: () => void;
  onFinish: () => void;
}

const FormHeaderWrapper: React.FC<FormHeaderWrapperProps> = ({
  isEditMode,
  isViewMode = false,
  isNextEnabled,
  isSaving,
  tabValue,
  isDataSaved,
  selectedCountries,
  selectedCurrencies,
  entityId,
  entity,
  periodSetup,
  modulesState,
  isDataModified,
  isPeriodSetupMandatoryFieldsFilled,
  isPeriodSetupModified,
  isRollupEntity,
  getHeaderTitle,
  onBack,
  onSave,
  onReset,
  onEdit,
  onNext,
  onFinish
}) => {
  const wrapperRef = usePreventEmptySpaceSelection();

  const showEdit = getEditButtonVisibility({
    tabValue,
    isEditMode,
    isDataSaved,
    selectedCountries,
    selectedCurrencies,
    entityId,
    periodSetup,
    modulesState,
    isViewMode
  });

  const canModifyEntityConfig = hasSessionPermission('MODIFY_ENTITY_CONFIG');
  // If the user lacks MODIFY_ENTITY_CONFIG, hide the Edit button entirely.
  // Do not show it in a disabled state.
  const isEditDisabled = false;

  return (
    <div ref={wrapperRef}>
      <FormHeader
        key={`form-header-${isEditMode}-${isNextEnabled}`}
        title={getHeaderTitle()}
        onBack={onBack}
        showBackButton={true}
        // Save/Reset Buttons: Show when in edit mode for all tabs
        showSaveButton={isEditMode}
        onSave={onSave}
        // Reset Button: similar behavior to Save
        showResetButton={isEditMode}
        onReset={onReset}
        // Edit Button: Show only when NOT in edit mode AND data is saved AND has valid data
        // Additionally require MODIFY_ENTITY_CONFIG permission; hide completely if missing.
        showEditButton={showEdit && canModifyEntityConfig}
        isEditDisabled={isEditDisabled}
      onEdit={onEdit}
      // Next Button: Always show, enabled only after successful save
      showNextButton={true}
      onNext={(isRollupEntity && tabValue === 1) || (!isRollupEntity && tabValue === 2) ? onFinish : onNext}
      nextButtonText={(isRollupEntity && tabValue === 1) || (!isRollupEntity && tabValue === 2) ? 'Finish' : 'Next'}
      showCancelButton={false}
      isNextDisabled={!isNextEnabled}
      isFormModified={getFormModifiedState(tabValue, isDataModified, isPeriodSetupModified, modulesState)}
      isSaveDisabled={getSaveDisabledState({
        tabValue,
        selectedCountries,
        selectedCurrencies,
        isDataModified,
        isDataSaved,
        isPeriodSetupMandatoryFieldsFilled,
        isPeriodSetupModified,
        modulesState,
        entity
      })}
      isSaveLoading={isSaving}
      />
    </div>
  );
};export default FormHeaderWrapper;

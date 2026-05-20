import { useEffect, useCallback, useRef } from 'react';
import { determineEditMode, isNewlyCreatedEntity } from '../../../store/Actions/entityConfigurationActions';

// Custom hook to manage edit mode logic
export const useEditModeLogic = (params: {
  isViewMode: boolean;
  tabValue: number;
  isDataSaved: boolean;
  entityId: string | undefined;
  periodSetup: any;
  userClickedEdit: boolean;
  modulesState: any;
  entity: any;
  entityConfiguration: any;
  setIsEditMode: (value: boolean) => void;
  setUserClickedEdit: (value: boolean) => void;
}) => {
  const {
    isViewMode,
    tabValue,
    isDataSaved,
    entityId,
    periodSetup,
    userClickedEdit,
    modulesState,
    entity,
    entityConfiguration,
      setIsEditMode
  } = params;
  // Note: `setUserClickedEdit` is intentionally not destructured because
  // it is not used by this hook. Destructuring it caused a Sonar warning
  // about an unused assignment — keeping it in the params type for callers
  // is fine, but avoid assigning the variable here.
  // Use refs to store latest object values without causing dependency changes
  const periodSetupRef = useRef(periodSetup);
  const entityRef = useRef(entity);
  const entityConfigurationRef = useRef(entityConfiguration);
  const modulesStateRef = useRef(modulesState);
  const previousEditModeRef = useRef<boolean | null>(null);

  // Update refs synchronously during render (safe and prevents stale closures)
  periodSetupRef.current = periodSetup;
  entityRef.current = entity;
  entityConfigurationRef.current = entityConfiguration;
  modulesStateRef.current = modulesState;

  // Extract stable primitive values for dependency tracking
  const periodSetupState = entityId ? periodSetup?.[entityId] : null;
  const periodSetupIsDataSaved = periodSetupState?.isDataSaved;
  const periodSetupLoading = periodSetupState?.loading;
  const entityIdValue = entity?.id;
  const entityIsConfigured = entity?.isConfigured;
  const entityConfigIsDataSaved = entityConfiguration?.isDataSaved;
  const modulesIsDataSaved = modulesState?.isDataSaved;

  const determineEditModeCallback = useCallback(() => {
    const isNewlyCreated = isNewlyCreatedEntity(entityRef.current, entityConfigurationRef.current);
    return determineEditMode({
      isViewMode,
      tabValue,
      isDataSaved,
      entityId,
      periodSetup: periodSetupRef.current,
      userClickedEdit,
      modulesState: modulesStateRef.current,
      isNewlyCreatedEntity: isNewlyCreated
    });
  }, [tabValue, isDataSaved, isViewMode, entityId, periodSetupIsDataSaved, periodSetupLoading, userClickedEdit, modulesIsDataSaved, entityIdValue, entityIsConfigured, entityConfigIsDataSaved]);

  // Synchronize isEditMode with Redux state when component mounts or data changes
  // This effect runs when tab changes or userClickedEdit changes to re-evaluate edit mode
  useEffect(() => {
    if (!userClickedEdit && entity) {
      // Check if entity is newly created (progress 0%)
      const progressPercentage = entity.progressPercentage ? parseFloat(entity.progressPercentage) : 0;
      const isNewlyCreated = progressPercentage === 0;
      
      // For newly created entities (progress 0%), always stay in edit mode
      // Don't let determineEditMode override this - this prevents the page refresh issue
      if (isNewlyCreated && tabValue === 0) {
        previousEditModeRef.current = true;
        setIsEditMode(true);
        return;
      }
      
      // For configured entities (progress > 0%), use the normal logic
      const newEditMode = determineEditModeCallback();
      // Always update when tab changes by resetting previousEditModeRef on tab change
      // This ensures each tab gets its correct edit mode regardless of the previous tab's state
      previousEditModeRef.current = newEditMode;
      setIsEditMode(newEditMode);
    }
  }, [tabValue, userClickedEdit, entity, determineEditModeCallback, setIsEditMode]);

  // Handle Period Setup data loading
  // Force view mode when Period Setup tab is active and data is saved
  useEffect(() => {
    if (tabValue === 1 && entityId) {
      const periodSetupState = periodSetupRef.current?.[entityId];
      if (periodSetupState?.isDataSaved && !periodSetupState?.loading && !userClickedEdit) {
        previousEditModeRef.current = false;
        setIsEditMode(false);
      }
    }
  }, [tabValue, entityId, periodSetupIsDataSaved, periodSetupLoading, userClickedEdit, setIsEditMode]);

  return { determineEditMode: determineEditModeCallback };
};

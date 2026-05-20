import React, { useState, useEffect, Suspense } from 'react';
import { Box} from '@mui/material';
import { Edit, TrashCan, View } from '@carbon/icons-react';
import { useDispatch } from 'react-redux';
// Module Federation imports
const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip'));
const ToggleSwitch = React.lazy(() => import('commonApp/ToggleSwitch'));
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import { EntityModel } from '../../services/entitySetupService';
import { updateEntityIsEnabled } from '../../store/Reducers/entitySlice';
import { getIconUrl } from 'commonApp/iconUtils';
import { ENTITY_LIST_STYLES } from '../../constants/entityListStyles';
import { hasSessionPermission } from '../../utils/permissionUtils';

// Helper to determine edit tooltip without nested ternary
const getEditTooltip = (canModifyEntity: boolean, rowDisabled: boolean): string => {
  if (!canModifyEntity) return 'Permission required to edit entity';
  if (rowDisabled) return 'Cannot edit this entity';
  return 'Edit';
};

const buildEditButton = (
  entity: EntityModel,
  onEdit: (id: number) => void,
  canModifyEntity: boolean,
  rowDisabled: boolean
): ComposerButton => {
  const editDisabled = rowDisabled || !canModifyEntity;
  const editIconColor = editDisabled ? '#9E9E9E' : '#5B6061';
  const editTooltip = getEditTooltip(canModifyEntity, rowDisabled);

  return {
    id: `edit-${entity.id}`,
    variant: 'icon-only',
    icon: (
      <CustomTooltip title={editTooltip} placement="bottom">
        <span style={{ marginTop: '5px' }}>
          <Edit size={16} color={editIconColor} />
        </span>
      </CustomTooltip>
    ),
    onClick: () => onEdit(Number(entity.id)),
    disabled: editDisabled,
    sx: ENTITY_LIST_STYLES.editButton,
  };
};

const buildDeleteOrToggle = (
  entity: EntityModel,
  onDelete: (id: string) => void,
  localIsEnabled: boolean,
  handleToggle: () => Promise<void>,
  rowDisabled: boolean
): ComposerButton => {
  if (entity.isDeleted === false) {
    const hasDeleteEntityPermission = hasSessionPermission('DELETE_ENTITY');
    const deleteDisabled = rowDisabled || !hasDeleteEntityPermission;
    const deleteIconColor = deleteDisabled ? '#9E9E9E' : '#5B6061';
    const deleteTooltip = !hasDeleteEntityPermission ? 'Permission required to delete entity' : 'Delete';

    return {
      id: `delete-${entity.id}`,
      variant: 'icon-only',
      icon: (
        <CustomTooltip title={deleteTooltip} placement="bottom">
          <span style={{ marginTop: '5px' }}>
            <TrashCan size={16} color={deleteIconColor} />
          </span>
        </CustomTooltip>
      ),
      onClick: () => onDelete(String(entity.id)),
      disabled: deleteDisabled,
      sx: ENTITY_LIST_STYLES.deleteButton,
    };
  }

  return {
    id: `toggle-${entity.id}`,
    variant: 'icon-only',
    icon: (
      <CustomTooltip title={localIsEnabled ? 'Enable' : 'Disable'} placement="bottom">
        <Box sx={ENTITY_LIST_STYLES.toggleSwitchContainer}>
          <ToggleSwitch
            isOn={localIsEnabled}
            handleToggle={handleToggle}
            showPointerOnDisabled={false}
          />
        </Box>
      </CustomTooltip>
    ),
    disabled: true,
    sx: ENTITY_LIST_STYLES.toggleSwitchContainer,
  };
};

const buildConfigureButton = (
  entity: EntityModel,
  onConfigureOrView: (entity: EntityModel) => void,
  rowDisabled: boolean
): ComposerButton => {
  const hasViewConfigurePermission = hasSessionPermission('VIEW_CONFIGURE');
  const isViewMode = entity.progressPercentage === '100';
  const permissionMissingForConfigure = !isViewMode && !hasViewConfigurePermission;
  const btnDisabled = rowDisabled || permissionMissingForConfigure;

  const iconColor = btnDisabled ? '#9E9E9E' : '#5B6061';
  const textColor = btnDisabled ? '#9E9E9E' : '#5F6368';
  const tuneIconFile = btnDisabled ? 'tune_24dp_9E9E9E.svg' : 'tune_24dp_5B6061.svg';

  return {
    id: `configure-${entity.id}`,
    variant: 'icon-text',
    icon: isViewMode ? (
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <View size={16} style={{ color: iconColor }} />
      </Box>
    ) : (
      <Box
        component="img"
        src={getIconUrl(tuneIconFile)}
        alt="Tune"
        onError={(e: any) => {
          console.error('Failed to load tune icon');
          e.currentTarget.style.display = 'none';
        }}
        sx={{ width: 16, height: 16 }}
      />
    ),
    text: isViewMode ? 'View' : 'Configure',
    textColor: textColor,
    onClick: () => onConfigureOrView(entity),
    disabled: btnDisabled,
    sx: isViewMode ? ENTITY_LIST_STYLES.viewButton : ENTITY_LIST_STYLES.configureButton,
  };
};

interface ActionRendererProps {
  entity: EntityModel;
  onEdit: (id: number) => void;
  onDelete: (id: string) => void;
  onToggleEnabled: (id: any, current: boolean) => Promise<any>;
  onConfigureOrView: (entity: EntityModel) => void;
}

const ActionRenderer: React.FC<ActionRendererProps> = ({
  entity,
  onEdit,
  onDelete,
  onToggleEnabled,
  onConfigureOrView
}) => {
  const dispatch = useDispatch();
  const canModifyEntity = hasSessionPermission('MODIFY_ENTITY');
  const canDeleteEntity = hasSessionPermission('DELETE_ENTITY');
  
  // Local state for optimistic toggle updates
  const [localIsEnabled, setLocalIsEnabled] = useState(!!entity.isEnabled);

  // Update local state when entity prop changes
  useEffect(() => {
    setLocalIsEnabled(!!entity.isEnabled);
  }, [entity.isEnabled]);

  const handleToggle = async () => {
    const newIsEnabled = !localIsEnabled;
    const previousIsEnabled = localIsEnabled;
    
    // Optimistically update both local state and Redux store
    setLocalIsEnabled(newIsEnabled);
    dispatch(updateEntityIsEnabled({ 
      id: String(entity.id), 
      isEnabled: newIsEnabled 
    }));
    
    try {
      // Call the actual toggle function
      await onToggleEnabled(entity.id, previousIsEnabled);
    } catch (error) {
      // Revert both local state and Redux store on error
      setLocalIsEnabled(previousIsEnabled);
      dispatch(updateEntityIsEnabled({ 
        id: String(entity.id), 
        isEnabled: previousIsEnabled 
      }));
    }
  };

  return (
    <Box sx={ENTITY_LIST_STYLES.actionCell}>
      {/* Action Cell Body */}
      <Box sx={ENTITY_LIST_STYLES.actionCellBody} />
      {/* Compose buttons using ButtonComposer to preserve UI/UX */}
      <Suspense fallback={<div></div>}>
        <ButtonComposer
          buttons={((): ComposerButton[] => {
            const buttons: ComposerButton[] = [];

            // Determine row disabled state
            const rowDisabled = !!entity.isDeleted && !entity.isEnabled;

            // Edit button - only render if user has MODIFY_ENTITY permission
            if (canModifyEntity) {
              buttons.push(buildEditButton(entity, onEdit, canModifyEntity, rowDisabled));
            }

            // Delete or Toggle
            // Only show Delete button if user has DELETE_ENTITY permission and entity is not deleted
            // Show Toggle switch if entity is already deleted
            if (entity.isDeleted === false) {
              if (canDeleteEntity) {
                buttons.push(buildDeleteOrToggle(entity, onDelete, localIsEnabled, handleToggle, rowDisabled));
              }
            } else {
              // Show toggle switch for deleted entities
              buttons.push(buildDeleteOrToggle(entity, onDelete, localIsEnabled, handleToggle, rowDisabled));
            }

            // Configure / View button (icon + text)
            buttons.push(buildConfigureButton(entity, onConfigureOrView, rowDisabled));

            return buttons;
          })()}
          showDividers={false}
          containerSx={{ gap: '20px', position: 'relative', zIndex: 1 }}
        />
      </Suspense>
    </Box>
  );
};

export default ActionRenderer;

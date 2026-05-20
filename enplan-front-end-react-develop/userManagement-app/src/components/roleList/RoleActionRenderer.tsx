import React from 'react';
import { Box } from '@mui/material';
import { Edit, View, TrashCan } from '@carbon/icons-react';
import ToggleSwitch from 'commonApp/ToggleSwitch';
import CustomTooltip from 'commonApp/CustomTooltip';
import { hasSessionPermission } from '../../utils/permissionUtils';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';

interface RoleActionRendererProps {
  params: any;
  onEditRole: (roleId: number) => void;
  onViewPermissions: (roleId: number) => void;
  onDeleteRole: (roleId: number) => void;
  onToggleStatus: (roleId: number, currentStatus: boolean) => void;
  togglingRoles: Set<number>;
  getIsPanelOpen: () => boolean;
  getSelectedRoleId: () => number | null;
}

/**
 * Action Renderer Component for Roles
 * Displays Edit, View Permissions, Delete, and Toggle Switch actions for each role row
 */
const RoleActionRenderer: React.FC<RoleActionRendererProps> = ({
  params,
  onEditRole,
  onViewPermissions,
  onDeleteRole,
  onToggleStatus,
  togglingRoles,
  getIsPanelOpen,
  getSelectedRoleId,
}) => {
  const role = params.data;
  
  // Helper function to normalize isLocked value
  const normalizeIsLocked = (roleData: any): boolean => {
    const isLockedValue = roleData.islocked ?? roleData.isLocked ?? roleData.IsLocked ?? false;
    if (isLockedValue === true) return true;
    if (isLockedValue === 'true' || isLockedValue === 'True' || isLockedValue === 'TRUE') return true;
    return String(isLockedValue).toLowerCase() === 'true';
  };
  
  // Check panel state using the getter functions
  const isPanelOpen = getIsPanelOpen();
  const selectedRoleId = getSelectedRoleId();
  
  // Check if this is the selected role with panel open
  const roleId = typeof role.id === 'string' ? parseInt(role.id, 10) : Number(role.id);
  const isSelectedRoleWithPanelOpen = isPanelOpen && selectedRoleId !== null && roleId === selectedRoleId;
  
  // Check if role is locked (islocked is true - means role is assigned to users)
  const isLocked = normalizeIsLocked(role);
  const isInactive = !role.isenabled || role.status === 'Inactive';
  // Disable actions if inactive OR if panel is open for this role
  const shouldDisableActions = isInactive || isSelectedRoleWithPanelOpen;
  // Delete is disabled if: role is inactive OR role is locked (assigned to users) OR panel is open for this role
  const shouldDisableDelete = isLocked || isInactive || isSelectedRoleWithPanelOpen;
  
  const getEditTitle = (): string => {
    if (isSelectedRoleWithPanelOpen) return "Cannot edit role while viewing";
    // Even in disable state the tooltip "Edit role" will be same as the tooltip in the enable state 
    return "Edit role";
  };

  const getViewTitle = (): string => {
    if (isSelectedRoleWithPanelOpen) return "Cannot view role while panel is open";
    if (!shouldDisableActions) return "View permission";
    return "Cannot view inactive role";
  };

  const getDeleteTitle = (): string => {
    if (isSelectedRoleWithPanelOpen) return "Cannot delete role while viewing";
    if (isLocked) return "Cannot delete locked role";
    if (isInactive) return "Cannot delete inactive role";
    return "Delete role";
  };

  // Helper function to get common icon button styles
  const getIconButtonStyles = (isDisabled: boolean) => ({
    width: '28px',
    height: '20px',
    padding: 0,
    backgroundColor: 'rgba(255,255,255,0)',
    border: 'none',
    borderRadius: '4px',
    color: '#5B6061',
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    pointerEvents: isDisabled ? 'none' : 'auto',
    opacity: isDisabled ? 0.5 : 1,
    '&:hover:not(.Mui-disabled)': {
      backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
    },
    '&:focus:not(.Mui-disabled)': {
      backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
    },
    '&.Mui-disabled:hover': {
      backgroundColor: 'transparent !important',
    },
    // Remove ripple effects
    '& .MuiTouchRipple-root': {
      display: 'none',
    },
  });

  // Helper function to handle edit click
  const handleEditClick = () => {
    if (!shouldDisableActions) {
      onEditRole(role.id);
    }
  };

  // Helper function to handle view click
  const handleViewClick = () => {
    if (!shouldDisableActions) {
      onViewPermissions(role.id);
    }
  };

  // Helper function to handle delete click
  const handleDeleteClick = () => {
    if (!shouldDisableDelete) {
      onDeleteRole(role.id);
    }
  };

  // Helper function to handle toggle click
  const handleToggleClick = () => {
    if (!isSelectedRoleWithPanelOpen) {
      onToggleStatus(Number(role.id), role.isenabled);
    }
  };

  // Helper function to get toggle switch styles
  const getToggleSwitchStyles = () => {
    const baseStyles = {
      opacity: isInactive ? 0.7 : 1,
      pointerEvents: isSelectedRoleWithPanelOpen ? 'none' : 'auto',
    };

    if (!isSelectedRoleWithPanelOpen) {
      return baseStyles;
    }

    return {
      ...baseStyles,
      '& .toggle-switch': {
        cursor: 'default !important',
        '& .switch': {
          border: '1px solid rgba(224, 224, 224, 1) !important',
          backgroundColor: 'rgba(255, 255, 255, 1) !important',
          '&.on, &.off': {
            border: '1px solid rgba(224, 224, 224, 1) !important',
          }
        },
        '& .switch.on .circle': {
          backgroundColor: 'rgba(210, 228, 253, 1) !important',
        },
        '& .switch.off .circle': {
          backgroundColor: 'rgba(210, 228, 253, 1) !important',
        }
      }
    };
  };
  
  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      gap: '6.5px',
      padding: '0',
      width: '100%',
      height: '100%',
      justifyContent: 'flex-start',
      margin: '0'
    }}>
      {/* Compose Edit, View, Delete as a single ButtonComposer with dividers between them
          Edit and Delete buttons are conditionally rendered based on UPDATE_ROLE and DELETE_ROLE permissions
          Remaining buttons automatically shift without empty space when buttons are hidden */}
      {(() => {
        const hasUpdateRolePermission = hasSessionPermission('UPDATE_ROLE');
        const hasDeleteRolePermission = hasSessionPermission('DELETE_ROLE');

        // Build buttons array - conditionally include Edit and Delete buttons based on permissions
        const buttons: ComposerButton[] = [];

        // Only render Edit button if user has UPDATE_ROLE permission
        if (hasUpdateRolePermission) {
          const editBtn: ComposerButton = {
            id: `edit-${role.id}`,
            icon: (
              <CustomTooltip title={getEditTitle()} placement="bottom">
                <span>
                  <Edit size={16} />
                </span>
              </CustomTooltip>
            ),
            onClick: () => handleEditClick(),
            disabled: shouldDisableActions,
            variant: 'icon-only',
            iconColor: shouldDisableActions ? '#9E9E9E' : '#5B6061',
            sx: getIconButtonStyles(shouldDisableActions),
          };
          buttons.push(editBtn);
        }

        // Always include View button
        const viewBtn: ComposerButton = {
          id: `view-${role.id}`,
          icon: (
            <CustomTooltip title={getViewTitle()} placement="bottom">
              <span>
                <View size={16} />
              </span>
            </CustomTooltip>
          ),
          onClick: () => handleViewClick(),
          disabled: shouldDisableActions,
          variant: 'icon-only',
          iconColor: shouldDisableActions ? '#9E9E9E' : '#5B6061',
          sx: getIconButtonStyles(shouldDisableActions),
        };
        buttons.push(viewBtn);

        // Only render Delete button if user has DELETE_ROLE permission
        if (hasDeleteRolePermission) {
          const deleteBtn: ComposerButton = {
            id: `delete-${role.id}`,
            icon: (
              <CustomTooltip title={getDeleteTitle()} placement="bottom">
                <span>
                  <TrashCan size={16} />
                </span>
              </CustomTooltip>
            ),
            onClick: () => handleDeleteClick(),
            disabled: shouldDisableDelete,
            variant: 'icon-only',
            iconColor: shouldDisableDelete ? '#9E9E9E' : '#5B6061',
            sx: getIconButtonStyles(shouldDisableDelete),
          };
          buttons.push(deleteBtn);
        }

        return (
          // ButtonComposer automatically handles spacing and dividers based on actual buttons array
          // No empty space when Edit or Delete buttons are not included
          <ButtonComposer buttons={buttons} showDividers={true} />
        );
      })()}
      
      {/* Vertical divider between action buttons and Toggle (keep original visual) */}
      <Box sx={{
        width: '1px',
        height: '16px',
        backgroundColor: '#e0e0e0'
      }} />
      
      {/* Toggle Switch - Always clickable, but visually greyed when inactive or panel is open */}
      <Box sx={getToggleSwitchStyles()}>
        <ToggleSwitch
          isOn={role.isenabled}
          handleToggle={handleToggleClick}
          disabled={togglingRoles.has(Number(role.id)) || isSelectedRoleWithPanelOpen}
          showPointerOnDisabled={true}
        />
      </Box>
    </Box>
  );
};

/**
 * Factory function to create action renderer with handlers
 */
export const createRoleActionRenderer = (
  onEditRole: (roleId: number) => void,
  onViewPermissions: (roleId: number) => void,
  onDeleteRole: (roleId: number) => void,
  onToggleStatus: (roleId: number, currentStatus: boolean) => void,
  togglingRoles: Set<number>,
  getIsPanelOpen: () => boolean,
  getSelectedRoleId: () => number | null
) => {
  return (params: any) => (
    <RoleActionRenderer
      params={params}
      onEditRole={onEditRole}
      onViewPermissions={onViewPermissions}
      onDeleteRole={onDeleteRole}
      onToggleStatus={onToggleStatus}
      togglingRoles={togglingRoles}
      getIsPanelOpen={getIsPanelOpen}
      getSelectedRoleId={getSelectedRoleId}
    />
  );
};

export default RoleActionRenderer;


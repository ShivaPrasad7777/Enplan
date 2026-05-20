import React from 'react';
import { Box } from '@mui/material';
import { Edit, View } from '@carbon/icons-react';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import { hasSessionPermission } from '../../utils/permissionUtils';
import ToggleSwitch from 'commonApp/ToggleSwitch';
import CustomTooltip from 'commonApp/CustomTooltip';

interface ActionRendererProps {
  params: any;
  onEditUser: (userId: number) => void;
  onViewPermissions: (userId: number) => void;
  onToggleStatus: (userId: number, currentStatus: boolean) => void;
  togglingUsers: Set<number>;
  getIsDrawerOpen: () => boolean;
}

/**
 * Vertical Divider Component
 * Reusable divider component for action buttons
 */
const VerticalDivider: React.FC = () => (
  <Box sx={{
    width: '1px',
    height: '16px',
    backgroundColor: '#e0e0e0'
  }} />
);

// Use ButtonComposer for composing small icon-only action buttons

/**
 * Action Renderer Component
 * Displays Edit, View, and Toggle Switch actions for each user row
 */
const ActionRenderer: React.FC<ActionRendererProps> = ({
  params,
  onEditUser,
  onViewPermissions,
  onToggleStatus,
  togglingUsers,
  getIsDrawerOpen
}) => {
  const user = params.data;
  
  // Check drawer state using the getter function
  const isDrawerOpen = getIsDrawerOpen();
  
  console.log('ActionRenderer called for user:', user.id, 'isenabled:', user.isenabled, 'status:', user.status, 'drawerOpen:', isDrawerOpen);
  
  // Disable Edit & View icons when responsibilities have been transferred (transferedby is set) or user is inactive
  const isTransferred = !!(user.transferedby && user.transferedby.trim() !== '');
  const isInactive = !user.isenabled;
  const shouldDisable = isTransferred || isInactive || isDrawerOpen;
  // Enforce session permission for updating users
  const hasUpdateUserPermission = hasSessionPermission('UPDATE_USER');
  
  const getEditTitle = (): string => {
    if (!shouldDisable) return "Edit user";
    return isInactive ? "Cannot edit inactive user" : "Cannot edit transferred user";
  };

  const getViewTitle = (): string => {
    if (!shouldDisable) return "View permission";
    return isInactive ? "Cannot view inactive user" : "Cannot view transferred user";
  };
  
  return (
    <Box sx={{
      display: 'flex',
      alignItems: 'center',
      // Slightly increased gap for Action column buttons
      gap: '6.5px',
      padding: '0',
      width: '100%',
      height: '100%',
      justifyContent: 'flex-start',
      margin: '0'
    }}>
      {/* Compose Edit + View as icon-only buttons with dividers
          Edit button is conditionally rendered based on UPDATE_USER permission
          Remaining buttons automatically shift without empty space when Edit is hidden */}
      {(() => {
        const viewBtn: ComposerButton = {
          id: `view-${user.id}`,
          icon: (
            <CustomTooltip title={getViewTitle()} placement="bottom">
              <span>
                <View size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
              </span>
            </CustomTooltip>
          ),
          onClick: () => {
            if (!shouldDisable) onViewPermissions(user.id);
          },
          disabled: shouldDisable,
          variant: 'icon-only',
          sx: { width: '28px', height: '20px', padding: 0 },
          // Disable click ripple/active visual effects for the view (eye) icon
          disableRipple: true
        };

        // Build buttons array - conditionally include Edit button based on permission
        const buttons: ComposerButton[] = [];
        
        // Only render Edit button if user has UPDATE_USER permission
        if (hasUpdateUserPermission) {
          const editBtn: ComposerButton = {
            id: `edit-${user.id}`,
            icon: (
              <CustomTooltip title={getEditTitle()} placement="bottom">
                <span>
                  <Edit size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
                </span>
              </CustomTooltip>
            ),
            onClick: () => {
              if (!shouldDisable) onEditUser(user.id);
            },
            disabled: shouldDisable,
            variant: 'icon-only',
            sx: { width: '28px', height: '20px', padding: 0 }
          };
          buttons.push(editBtn);
        }
        
        // Always include View button
        buttons.push(viewBtn);

        return (
          // ButtonComposer automatically handles spacing and dividers based on actual buttons array
          // No empty space when Edit button is not included
          <ButtonComposer buttons={buttons} showDividers={true} />
        );
      })()}

      {/* Vertical divider between View Permission and Toggle (keep original visual) */}
      <VerticalDivider />
      
      {/* Toggle Switch */}
      <Box
        sx={{
          pointerEvents: isDrawerOpen ? 'none' : 'auto',
          // When drawer is open, apply custom styling to show inactive appearance
          // Keep the toggle position (on/off) but use light gray colors
          ...(isDrawerOpen && {
            '& .toggle-switch': {
              cursor: 'default !important', // Normal cursor instead of pointer when drawer is open
              '& .switch': {
                border: '1px solid rgba(224, 224, 224, 1) !important', // Light gray border
                backgroundColor: 'rgba(255, 255, 255, 1) !important', // White background
                '&.on, &.off': {
                  border: '1px solid rgba(224, 224, 224, 1) !important', // Light gray border for both states
                }
              },
              // Apply light gray color to circle but keep position based on actual state
              '& .switch.on .circle': {
                // Keep the "on" position (left: 17px from CSS), just change color
                backgroundColor: 'rgba(210, 228, 253, 1) !important', // Light blue/gray circle
              },
              '& .switch.off .circle': {
                // Keep the "off" position (left: 1px from CSS), just change color
                backgroundColor: 'rgba(210, 228, 253, 1) !important', // Light blue/gray circle
              }
            }
          })
        }}
      >
        <ToggleSwitch
          isOn={user.isenabled}
          handleToggle={() => {
            // Handler checks drawer state and prevents action
            if (!isDrawerOpen) {
              console.log('=== TOGGLE SWITCH CLICKED ===');
              console.log('User ID:', user.id);
              console.log('Current isenabled:', user.isenabled);
              console.log('Current status:', user.status);
              console.log('New isenabled will be:', !user.isenabled);
              console.log('New status will be:', !user.isenabled ? 'Active' : 'Inactive');
              console.log('================================');
              onToggleStatus(Number(user.id), user.isenabled);
            }
          }}
          disabled={togglingUsers.has(Number(user.id)) || isDrawerOpen}
          showPointerOnDisabled={true}
        />
      </Box>
    </Box>
  );
};

/**
 * Factory function to create action renderer with handlers
 */
export const createActionRenderer = (
  onEditUser: (userId: number) => void,
  onViewPermissions: (userId: number) => void,
  onToggleStatus: (userId: number, currentStatus: boolean) => void,
  togglingUsers: Set<number>,
  getIsDrawerOpen: () => boolean
) => {
  return (params: any) => (
    <ActionRenderer
      params={params}
      onEditUser={onEditUser}
      onViewPermissions={onViewPermissions}
      onToggleStatus={onToggleStatus}
      togglingUsers={togglingUsers}
      getIsDrawerOpen={getIsDrawerOpen}
    />
  );
};

export default ActionRenderer;


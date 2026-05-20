import React, { useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import { Box } from '@mui/material';
import { Edit, View, TrashCan, Copy, Launch } from '@carbon/icons-react';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import ToggleSwitch from 'commonApp/ToggleSwitch';
import CustomTooltip from 'commonApp/CustomTooltip';

interface ActionRendererProps {
  params: any;
  onToggleStatus: (id: string, currentStatus: boolean) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onCopy: (id: number) => void;
  onOpen: (master: any) => void;
  onDelete: (id: number) => void;
  togglingIds: Set<string>;
  getIsDrawerOpen: () => boolean;
  showDelete?: boolean;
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

/**
 * Action Renderer Component for Master
 * Displays Toggle, View, Edit, Copy, Open, Delete actions for each master row
 */
const ActionRenderer: React.FC<ActionRendererProps> = ({
  params,
  onToggleStatus,
  onView,
  onEdit,
  onCopy,
  onOpen,
  onDelete,
  togglingIds,
  getIsDrawerOpen
  , showDelete = true
}) => {
  const master = params.data;
  
  // Local state for optimistic toggle updates (like in entitySetup-app)
  const [localToggle, setLocalToggle] = useState<boolean>(!!master.toggle);
  
  // Update local state when master prop changes
  useEffect(() => {
    setLocalToggle(!!master.toggle);
  }, [master.toggle]);
  
  // Check drawer state using the getter function
  const isDrawerOpen = getIsDrawerOpen();
  
  // Check if record is predefined (should not be editable via toggle/delete)
  const isPredefined = master?.isPredefined === true || master?.ispredefined === true || master?.IsPredefined === true;
  
  // Determine if actions should be disabled (using local toggle state)
  const isActive = localToggle === true;
  const shouldDisable = !isActive || isDrawerOpen;
  
  // Handle toggle with optimistic update
  const handleToggle = () => {
    if (!isDrawerOpen && !isPredefined) {
      const newToggleValue = !localToggle;
      const previousToggleValue = localToggle;

      // Optimistically update local state for immediate UI feedback
      setLocalToggle(newToggleValue);
      console.log(`Toggle clicked for master ${master.id}, changing from ${previousToggleValue} to ${newToggleValue}`);

      // Call the parent handler with current status (use string id)
      onToggleStatus(String(master.id), previousToggleValue);
    }
  };
  
  const getViewTitle = (): string => {
    if (!shouldDisable) return "View";
    return !isActive ? "View" : "Cannot view while drawer is open";
  };

  const getEditTitle = (): string => {
    if (!shouldDisable) return "Edit";
    return !isActive ? "Edit" : "Cannot edit while drawer is open";
  };

  const getCopyTitle = (): string => {
    if (!shouldDisable) return "Duplicate";
    return !isActive ? "Duplicate" : "Cannot Duplicate while drawer is open";
  };

  const getOpenTitle = (): string => {
    if (!shouldDisable) return "Open";
    return !isActive ? "Open" : "Cannot open while drawer is open";
  };

  const getDeleteTitle = (): string => {
    if (isPredefined) return 'Cannot delete predefined master';
    if (master?.isUsed === true) return 'Delete';
    if (!shouldDisable) return 'Delete';
    return !isActive ? 'Delete' : 'Cannot delete while drawer is open';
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
      {/* Toggle Switch (placed before View/Edit as requested) */}
      <span style={{ display: 'inline-flex', alignItems: 'center', opacity: isPredefined ? 0.65 : undefined }}>
        <ToggleSwitch
          isOn={localToggle}
          handleToggle={handleToggle}
          disabled={togglingIds.has(String(master.id)) || isDrawerOpen || isPredefined}
          showPointerOnDisabled={true}
        />
      </span>

      {/* Vertical divider between Toggle and action buttons */}
      <VerticalDivider />

      {/* Action Buttons using ButtonComposer with dividers */}
      {(() => {
        const buttons: ComposerButton[] = [];
        
        // View Button
        const baseSx = { width: '28px', height: '20px', padding: 0 };

        const viewBtn: ComposerButton = {
          id: `view-${master.id}`,
          icon: (
              <CustomTooltip title={getViewTitle()} placement="bottom">
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                  <View size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
                </span>
              </CustomTooltip>
          ),
          onClick: () => {
            if (!shouldDisable) onView(master.id);
          },
          disabled: shouldDisable,
          variant: 'icon-only',
          // when disabled we still want the tooltip to show, but we must prevent
          // hover visual effects and ripples. Tooltip wraps the icon so it remains active.
          sx: shouldDisable ? { ...baseSx, '&:hover': { backgroundColor: 'transparent' }, cursor: 'default' } : baseSx,
          disableRipple: true
        };
        buttons.push(viewBtn);

        // Edit Button
        const editBtn: ComposerButton = {
          id: `edit-${master.id}`,
          icon: (
            <CustomTooltip title={getEditTitle()} placement="bottom">
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                <Edit size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
              </span>
            </CustomTooltip>
          ),
          onClick: () => {
            if (!shouldDisable) onEdit(master.id);
          },
          disabled: shouldDisable,
          variant: 'icon-only',
          sx: shouldDisable ? { ...baseSx, '&:hover': { backgroundColor: 'transparent' }, cursor: 'default' } : baseSx,
          disableRipple: shouldDisable
        };
        buttons.push(editBtn);

        // Copy Button
        const copyBtn: ComposerButton = {
          id: `copy-${master.id}`,
          icon: (
            <CustomTooltip title={getCopyTitle()} placement="bottom">
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                <Copy size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
              </span>
            </CustomTooltip>
          ),
          onClick: () => {
            if (!shouldDisable) onCopy(master.id);
          },
          disabled: shouldDisable,
          variant: 'icon-only',
          sx: shouldDisable ? { ...baseSx, '&:hover': { backgroundColor: 'transparent' }, cursor: 'default' } : baseSx,
          disableRipple: shouldDisable
        };
        buttons.push(copyBtn);

        // Open Button (Launch icon)
        const openBtn: ComposerButton = {
          id: `open-${master.id}`,
          icon: (
            <CustomTooltip title={getOpenTitle()} placement="bottom">
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
                <Launch size={16} color={shouldDisable ? '#9E9E9E' : '#5B6061'} />
              </span>
            </CustomTooltip>
          ),
          onClick: () => {
            if (!shouldDisable) onOpen(master);
          },
          disabled: shouldDisable,
          variant: 'icon-only',
          sx: shouldDisable ? { ...baseSx, '&:hover': { backgroundColor: 'transparent' }, cursor: 'default' } : baseSx,
          disableRipple: shouldDisable
        };
        buttons.push(openBtn);

        // Delete Button: optionally included; also disabled when master is marked as 'used' or is predefined
        if (showDelete) {
          const deleteDisabled = shouldDisable || master?.isUsed === true || isPredefined;
          const deleteBtn: ComposerButton = {
            id: `delete-${master.id}`,
            icon: (
              <CustomTooltip title={getDeleteTitle()} placement="bottom">
                <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', opacity: isPredefined ? 0.65 : undefined }}>
                  <TrashCan size={16} color={deleteDisabled ? '#9E9E9E' : '#5B6061'} />
                </span>
              </CustomTooltip>
            ),
            onClick: () => {
              if (!deleteDisabled) onDelete(master.id);
            },
            disabled: deleteDisabled,
            variant: 'icon-only',
            sx: deleteDisabled ? { ...baseSx, '&:hover': { backgroundColor: 'transparent' }, cursor: 'default' } : baseSx,
            disableRipple: deleteDisabled
          };
          buttons.push(deleteBtn);
        }

        return (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <ButtonComposer buttons={buttons} showDividers={true} />
          </Box>
        );
      })()}
      
    </Box>
  );
};

ActionRenderer.displayName = 'ActionRenderer';

/**
 * Factory function to create action renderer with handlers
 * Returns a forwardRef component that AG Grid can use as a cell renderer
 */
export interface CreateActionRendererOptions {
  onToggleStatus: (id: string, currentStatus: boolean) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onCopy: (id: number) => void;
  onOpen: (master: any) => void;
  onDelete: (id: number) => void;
  togglingIds: Set<string>;
  getIsDrawerOpen: () => boolean;
  showDelete?: boolean;
}

export const createActionRenderer = (opts: CreateActionRendererOptions) => {
  const { onToggleStatus, onView, onEdit, onCopy, onOpen, onDelete, togglingIds, getIsDrawerOpen, showDelete } = opts;
  // Create a wrapper component with forwardRef for AG Grid
  const ActionRendererWrapper = forwardRef((agGridParams: any, ref) => {
    // Implement refresh method for AG Grid
    useImperativeHandle(ref, () => ({
      refresh() {
        // Return false to tell AG Grid to destroy and recreate the component
        // This is simpler and more reliable than managing state
        return false;
      }
    }));

    return (
      <ActionRenderer
        params={agGridParams}
        onToggleStatus={onToggleStatus}
        onView={onView}
        onEdit={onEdit}
        onCopy={onCopy}
        onOpen={onOpen}
        onDelete={onDelete}
        togglingIds={togglingIds}
        getIsDrawerOpen={getIsDrawerOpen}
        showDelete={showDelete}
      />
    );
  });

  ActionRendererWrapper.displayName = 'ActionRendererWrapper';
  return ActionRendererWrapper;
};

export default ActionRenderer;

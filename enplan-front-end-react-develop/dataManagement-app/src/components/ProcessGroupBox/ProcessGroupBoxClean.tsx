import React from 'react';
import { createPortal } from 'react-dom';
import { Box, Menu, MenuItem, ListItemIcon, ListItemText, Divider, Typography, Tabs, Tab, TextField as MuiTextField, Button, IconButton } from '@mui/material';
import { FlashOff, Play, Stop, WarningAlt, SettingsServices, CaretRight, Copy, SubtractAlt, TrashCan, Add } from '@carbon/icons-react';
import { AgGridShell } from '../common/browserLazyImports';
import './ProcessGroupBox.css';
import './ProcessGroupBox.scss';
import { StatRow } from './ProcessGroupBoxUtils';
import FormFieldWithTooltip from './FormFieldWithTooltip';
import StandardTextField from './StandardTextField';
import StandardSelectField from './StandardSelectField';
import { ConnectionLineOverlay } from './ConnectionLineOverlay';
import { ValueDropdownPopover } from './ValueDropdownPopover';
import { createGridUpdateHandler } from './useValueDropdownGridUpdate';

// Import extracted modules
import { ProcessGroupBoxProps } from './ProcessGroupBoxTypes';
import { useProcessGroupBoxState } from './ProcessGroupBoxHooks';
import * as styles from './ProcessGroupBoxStyles';
import { useArrowDragEffect } from './useArrowDragEffect';
import { useProcessGroupBoxCleanEffects } from './useProcessGroupBoxCleanEffects';
import { useProcessGroupBoxCleanGrid } from './useProcessGroupBoxCleanGrid';

const ProcessGroupBox: React.FC<ProcessGroupBoxProps> = ({
  id,
  name,
  position,
  runningCount,
  stoppedCount,
  invalidCount,
  disabledCount,
  activeRemotePortCount: _activeRemotePortCount,
  inactiveRemotePortCount: _inactiveRemotePortCount,
  queued,
  input,
  read,
  written,
  output,
  upToDateCount: _upToDateCount,
  locallyModifiedCount: _locallyModifiedCount,
  staleCount: _staleCount,
  locallyModifiedAndStaleCount: _locallyModifiedAndStaleCount,
  syncFailureCount: _syncFailureCount,
  onMouseDown,
  onDoubleClick,
  onClick,
  isDragging,
  isSelected = false,
  onDelete,
  onCopy,
  onConfigure: _onConfigure,
  parentGroupId: _parentGroupId,
  triggerConfigure,
  isProcessor = false,
  processorType: _processorType,
  bundleGroup: _bundleGroup,
  bundleArtifact: _bundleArtifact,
  bundleVersion: _bundleVersion,
  taskTime: _taskTime,
  onConnectionStart,
  onConnectionEnd,
  isHighlighted = false,
  onMouseEnterForConnection,
  onMouseLeaveForConnection,
  onConfigurationSliderStateChange,
}) => {
  // Use extracted hook for state management
  const state = useProcessGroupBoxState(name);
  
  // AG Grid setup - extracted to reduce duplication
  const {
    propertiesRowData,
    propertiesColumnDefs,
    propertiesDefaultColDef,
    propertiesGridOptions,
  } = useProcessGroupBoxCleanGrid(state);

  const menuOpen = Boolean(state.anchorEl);

  // All effects - extracted to reduce duplication
  useProcessGroupBoxCleanEffects({
    state,
    name,
    triggerConfigure,
    onConfigurationSliderStateChange,
  });

  // Handle mouse move and mouse up for arrow dragging
  useArrowDragEffect({
    isDraggingArrow: state.isDraggingArrow,
    setArrowDragPosition: state.setArrowDragPosition,
    setIsDraggingArrow: state.setIsDraggingArrow,
    id,
    onConnectionEnd,
    dataAttribute: 'data-box-id',
  });

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    state.setAnchorEl(e.currentTarget as HTMLElement);
  };

  const handleMenuClose = () => {
    state.setAnchorEl(null);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClick) {
      onClick(id, name);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDoubleClick) {
      onDoubleClick(e);
    }
  };

  const getBoxClassName = () => {
    const classes = ['process-group-box'];
    if (isSelected) classes.push('selected');
    if (isDragging) classes.push('dragging');
    if (isHighlighted) classes.push('highlighted');
    if (state.isBoxDisabled) classes.push('disabled');
    return classes.join(' ');
  };

  const handleArrowMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    state.setIsDraggingArrow(true);
    
    if (onConnectionStart) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      onConnectionStart(id, {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      });
    }
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(id);
    state.setIdCopied(true);
    setTimeout(() => state.setIdCopied(false), 2000);
  };

  return (
    <Box
      className={getBoxClassName()}
      data-selected={isSelected}
      data-box-id={id}
      data-disabled={state.isBoxDisabled}
      sx={styles.processGroupBoxContainerSx(isSelected, isDragging, isHighlighted, position)}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseDown={onMouseDown}
      onContextMenu={handleContextMenu}
      onMouseEnter={() => onMouseEnterForConnection && onMouseEnterForConnection(id)}
      onMouseLeave={() => onMouseLeaveForConnection && onMouseLeaveForConnection()}
    >
      {/* Header */}
      <Box ref={state.headerRef as any} sx={styles.headerSx}>
        <Typography sx={styles.headerTitleSx}>
          {name}
        </Typography>
        <Box sx={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <IconButton size="small" sx={styles.headerIconButtonSx} onClick={(e) => {
            e.stopPropagation();
            state.setShowConfigurationSlider(true);
          }}>
            <SettingsServices size={16} />
          </IconButton>
        </Box>
      </Box>

      {/* Stats Section */}
      <Box sx={styles.statsSectionSx}>
        <StatRow
          label="Running"
          value={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Play size={14} style={{ color: '#4CAF50' }} />
              <span>{runningCount}</span>
            </Box>
          }
        />
        <StatRow
          label="Stopped"
          value={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Stop size={14} style={{ color: '#f44336' }} />
              <span>{stoppedCount}</span>
            </Box>
          }
        />
        <StatRow
          label="Invalid"
          value={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <WarningAlt size={14} style={{ color: '#ff9800' }} />
              <span>{invalidCount}</span>
            </Box>
          }
        />
        <StatRow
          label="Disabled"
          value={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FlashOff size={14} style={{ color: '#9e9e9e' }} />
              <span>{disabledCount}</span>
            </Box>
          }
        />
        
        <Divider sx={{ my: 1 }} />
        
        <Box sx={styles.statsRowSx}>
          <Typography sx={styles.statItemSx}>Queued: {queued}</Typography>
          <Typography sx={styles.statItemSx}>In: {input}</Typography>
          <Typography sx={styles.statItemSx}>Out: {output}</Typography>
        </Box>
        <Box sx={styles.statsRowSx}>
          <Typography sx={styles.statItemSx}>Read: {read}</Typography>
          <Typography sx={styles.statItemSx}>Written: {written}</Typography>
        </Box>
      </Box>

      {/* Arrow for connections */}
      {onConnectionStart && (
        <Box
          ref={state.arrowBoxRef}
          sx={styles.arrowBoxSx}
          onMouseDown={handleArrowMouseDown}
        >
          <CaretRight size={12} style={{ color: '#fff' }} />
        </Box>
      )}

      {/* Connection line during dragging */}
      <ConnectionLineOverlay
        isDragging={state.isDraggingArrow}
        position={state.arrowDragPosition}
        arrowBoxRef={state.arrowBoxRef}
      />

      {/* Context Menu */}
      <Menu
        anchorEl={state.anchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        sx={styles.menuSx}
      >
        <MenuItem onClick={() => { state.setShowConfigurationSlider(true); handleMenuClose(); }} sx={styles.menuItemSx}>
          <ListItemIcon><SettingsServices size={16} /></ListItemIcon>
          <ListItemText>Configure</ListItemText>
        </MenuItem>
        {onCopy && (
          <MenuItem onClick={() => { onCopy(); handleMenuClose(); }} sx={styles.menuItemSx}>
            <ListItemIcon><Copy size={16} /></ListItemIcon>
            <ListItemText>Copy</ListItemText>
          </MenuItem>
        )}
        {onDelete && (
          <MenuItem onClick={() => { state.setShowDeleteWarning(true); handleMenuClose(); }} sx={styles.menuItemSx}>
            <ListItemIcon><TrashCan size={16} /></ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        )}
        <Divider />
        <MenuItem onClick={handleCopyId} sx={styles.menuItemSx}>
          <ListItemText>{state.idCopied ? 'ID Copied!' : 'Copy ID'}</ListItemText>
        </MenuItem>
      </Menu>

      {/* Configuration Slider Panel */}
      {state.showConfigurationSlider && createPortal(
        <Box sx={styles.configurationSliderSx}>
          <Box sx={styles.configurationHeaderSx}>
            <Typography variant="h6" sx={{ fontSize: '16px', fontWeight: 600 }}>
              {isProcessor ? 'Configure Processor' : 'Configure Process Group'}
            </Typography>
            <IconButton onClick={() => state.setShowConfigurationSlider(false)} size="small">
              <SubtractAlt size={20} />
            </IconButton>
          </Box>

          <Tabs value={state.configTabValue} onChange={(_, newValue) => state.setConfigTabValue(newValue)} sx={styles.tabsSx}>
            <Tab label="Settings" sx={styles.tabSx} />
            <Tab label="Properties" sx={styles.tabSx} />
            <Tab label="Scheduling" sx={styles.tabSx} />
            <Tab label="Comments" sx={styles.tabSx} />
          </Tabs>

          <Box sx={styles.configurationContentSx}>
            {state.configTabValue === 0 && (
              <Box>
                <FormFieldWithTooltip htmlFor="config-name" label="Name" tooltipTitle="The name of this component">
                  <StandardTextField
                    id="config-name"
                    value={state.configName}
                    onChange={state.setConfigName}
                    placeholder="Enter name"
                    required={false}
                  />
                </FormFieldWithTooltip>
                
                {/* Add more settings fields here */}
              </Box>
            )}

            {state.configTabValue === 1 && (
              <Box sx={styles.agGridContainerSx}>
                <AgGridShell
                  ref={state.propertiesGridRef}
                  rowData={propertiesRowData}
                  columnDefs={propertiesColumnDefs}
                  defaultColDef={propertiesDefaultColDef}
                  gridOptions={propertiesGridOptions}
                />
                <Button
                  startIcon={<Add size={16} />}
                  onClick={() => state.setShowAddPropertyPanel(true)}
                  sx={{ ...styles.primaryButtonSx, mt: 2 }}
                >
                  Add Property
                </Button>
              </Box>
            )}

            {state.configTabValue === 2 && (
              <Box>
                <FormFieldWithTooltip htmlFor="scheduling-strategy" label="Scheduling Strategy" tooltipTitle="Strategy for scheduling this processor">
                  <StandardSelectField
                    id="scheduling-strategy"
                    value={state.schedulingStrategy}
                    onChange={state.setSchedulingStrategy}
                    options={['Timer driven', 'CRON driven', 'Event driven']}
                    placeholder="Select scheduling strategy"
                    required={false}
                  />
                </FormFieldWithTooltip>
                
                {/* Add more scheduling fields here */}
              </Box>
            )}

            {state.configTabValue === 3 && (
              <Box>
                <MuiTextField
                  fullWidth
                  multiline
                  rows={6}
                  value={state.comments}
                  onChange={(e) => state.setComments(e.target.value)}
                  placeholder="Enter comments"
                  variant="outlined"
                  sx={styles.textFieldSx}
                />
              </Box>
            )}
          </Box>

          <Box sx={{ padding: '16px 20px', borderTop: '1px solid #e0e0e0', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button onClick={() => state.setShowConfigurationSlider(false)} sx={styles.secondaryButtonSx}>
              Cancel
            </Button>
            <Button variant="contained" sx={styles.primaryButtonSx}>
              Apply
            </Button>
          </Box>
        </Box>,
        document.body
      )}

      {/* Value Dropdown Popover */}
      <ValueDropdownPopover
        state={state}
        onValueUpdate={createGridUpdateHandler(state)}
        processorId={id}
      />
    </Box>
  );
};

export default ProcessGroupBox;

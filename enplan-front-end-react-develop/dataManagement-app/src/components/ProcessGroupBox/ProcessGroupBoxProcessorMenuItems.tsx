// Processor menu items component - extracted to reduce cognitive complexity
import React from 'react';
import { MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import { TrashCan } from '@carbon/icons-react';
import { ProcessGroupBoxCommonMenuItems } from './ProcessGroupBoxCommonMenuItems';

interface ProcessGroupBoxProcessorMenuItemsProps {
  isSelected: boolean;
  handleMenuItemClick: (action: string, event: React.MouseEvent) => Promise<void>;
  handleRegularMenuItemHover: () => void;
  replayAnchorEl: HTMLElement | null;
  replayMenuOpen: boolean;
  handleReplayMouseEnter: (event: React.MouseEvent<HTMLElement>) => void;
  handleReplayMouseLeave: () => void;
  handleReplaySubmenuMouseEnter: () => void;
  handleReplaySubmenuMouseLeave: () => void;
  isBoxDisabled: boolean;
}

export const ProcessGroupBoxProcessorMenuItems: React.FC<ProcessGroupBoxProcessorMenuItemsProps> = (props) => {
  return (
    <>
      <ProcessGroupBoxCommonMenuItems {...props} isProcessor={true} isBoxDisabled={props.isBoxDisabled} />
      <MenuItem 
        disableRipple
        className="process-group-menu__item"
        onClick={(e) => props.handleMenuItemClick('delete', e)}
        onMouseEnter={props.handleRegularMenuItemHover}
      >
        <ListItemIcon className="process-group-menu__icon">
          <TrashCan size={16} />
        </ListItemIcon>
        <ListItemText 
          primary="Delete" 
          className="process-group-menu__text"
        />
      </MenuItem>
    </>
  );
};


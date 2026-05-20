import React from "react";
import { Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import { Settings, TrashCan, Erase } from "@carbon/icons-react";

interface ConnectionDropdownMenuProps {
  anchorPosition: { top: number; left: number } | null;
  isOpen: boolean;
  onClose: () => void;
  onConfigure: () => void;
  onDelete: () => void;
  onEmptyQueue: () => void;
}

const ConnectionDropdownMenu: React.FC<ConnectionDropdownMenuProps> = ({
  anchorPosition,
  isOpen,
  onClose,
  onConfigure,
  onDelete,
  onEmptyQueue,
}) => {
  const handleConfigure = () => {
    onConfigure();
    onClose();
  };

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  const handleEmptyQueue = () => {
    onEmptyQueue();
    onClose();
  };

  return (
    <Menu
      anchorReference="anchorPosition"
      anchorPosition={
        anchorPosition
          ? { top: anchorPosition.top, left: anchorPosition.left }
          : undefined
      }
      open={isOpen}
      onClose={onClose}
      slotProps={{
        paper: {
          style: {
            minWidth: 180,
            boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.15)",
          },
        },
      }}
    >
      <MenuItem onClick={handleConfigure}>
        <ListItemIcon>
          <Settings size={20} />
        </ListItemIcon>
        <ListItemText>Configure</ListItemText>
      </MenuItem>
      
      <MenuItem onClick={handleDelete}>
        <ListItemIcon>
          <TrashCan size={20} />
        </ListItemIcon>
        <ListItemText>Delete</ListItemText>
      </MenuItem>
      
      <MenuItem onClick={handleEmptyQueue}>
        <ListItemIcon>
          <Erase size={20} />
        </ListItemIcon>
        <ListItemText>Empty Queue</ListItemText>
      </MenuItem>
    </Menu>
  );
};

export default ConnectionDropdownMenu;

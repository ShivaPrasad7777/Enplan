import React, { useCallback } from 'react';
import { Menu, MenuItem } from '@mui/material';
import { useNavigate } from 'react-router-dom';

interface ProfileMenuProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
}

const ProfileMenu: React.FC<ProfileMenuProps> = ({ anchorEl, onClose }) => {
  const navigate = useNavigate();

  const handleSignOut = useCallback(() => {
    // Clear session storage to remove session data
    try {
      sessionStorage.clear();
    } catch (err) {
      // ignore errors in environments without sessionStorage
    }
    onClose();
    // Navigate to login route ("/" since LoginHost is mounted at root)
    navigate('/');
  }, [navigate, onClose]);

  return (
    <Menu
      anchorEl={anchorEl}
      open={Boolean(anchorEl)}
      onClose={onClose}
      // Anchor to the right edge of the avatar and open to the right side of sidebar
      anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      MenuListProps={{ 'aria-label': 'profile menu' }}
      slotProps={{
        paper: {
          className: 'left-sidebar__profile-menu-paper',
          sx: { marginLeft: '8px' } // offset so it sits slightly to the right of sidebar
        }
      }}
    >
      <MenuItem
        onClick={(e) => {
          e.stopPropagation();
          handleSignOut();
        }}
      >
        Sign Out
      </MenuItem>
    </Menu>
  );
};

export default React.memo(ProfileMenu);

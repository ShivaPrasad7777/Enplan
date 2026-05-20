import React from 'react';
import { Box } from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/configureStore';
import UserViewPanel from '../../components/userView/UserViewPanel';

const UserViewPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const users = useSelector((state: RootState) => state.users.users);

  const selectedUser = React.useMemo(() => {
    if (!id) return null;
    return users.find((u: any) => String(u.id) === String(id));
  }, [id, users]);

  const handleClose = () => {
    const isAdmin = window.location.pathname.includes('/admin');
    navigate(isAdmin ? '/admin/user-management' : '/user-management');
  };

  const handleEdit = (userId?: string | number, tabIndex?: number) => {
    const isAdmin = window.location.pathname.includes('/admin');
    // Navigate to edit page and optionally request a specific tab when coming from view panel
    const basePath = isAdmin ? `/admin/user-management/edit/${userId}` : `/user-management/edit/${userId}`;
    const tabQuery = typeof tabIndex === 'number' ? `?tab=${tabIndex}` : '';
    navigate(`${basePath}${tabQuery}`);
  };

  return (
    <Box sx={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <UserViewPanel
        open={true}
        onClose={handleClose}
        selectedUser={selectedUser}
        fullPage={true}
        onEdit={handleEdit}
        onCancel={handleClose}
      />
    </Box>
  );
};

export default UserViewPage;

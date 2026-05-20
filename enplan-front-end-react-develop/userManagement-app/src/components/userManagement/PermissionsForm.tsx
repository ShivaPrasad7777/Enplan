import React from 'react';
import { Box } from '@mui/material';
import PermissionsTabLayout from './PermissionsTabLayout';
import type { UserFormData } from '../../types/UserFormData';

interface PermissionsFormProps {
  formData: UserFormData;
  onInputChange: (field: keyof UserFormData, value: string | boolean | string[] | UserFormData['permissions']) => void;
  resetTrigger: number;
  onDuplicateClick?: () => void; // Callback when duplicate button is clicked
  includeDisabledModules?: boolean;
  isReadOnly?: boolean; // Controls whether entire form is read-only (view mode)
  isPermissionTableReadOnly?: boolean; // Controls whether only the permission table is read-only
}

const PermissionsForm: React.FC<PermissionsFormProps> = ({
  formData,
  onInputChange,
  resetTrigger,
  onDuplicateClick,
  includeDisabledModules = false,
  isReadOnly = false,
  isPermissionTableReadOnly = false
}) => {
  return (
    <Box sx={{ '& > div': { padding: '12px !important' } }}>
      <PermissionsTabLayout 
        formData={formData} 
        onInputChange={onInputChange} 
        resetTrigger={resetTrigger}
        onDuplicateClick={onDuplicateClick}
        includeDisabledModules={includeDisabledModules}
        isReadOnly={isReadOnly}
        isPermissionTableReadOnly={isPermissionTableReadOnly}
      />
    </Box>
  );
};

export default PermissionsForm;


import React from 'react';
import { Box } from '@mui/material';
import PermissionsSectionHeader from './PermissionsSectionHeader';
import PermissionsActionButtons from './PermissionsActionButtons';

interface PermissionsHeaderRowProps {
  isReadOnly?: boolean;
  hasPermissionChanges?: boolean;
  onReset?: (preserveOpen?: boolean) => void;
  onDuplicate?: () => void;
  // To know if the Duplicate button is enabled.
  duplicateEnabled?: boolean;
  showSortButton?: boolean;
  SortIcon?: React.ComponentType<{ size?: number; color?: string }>;
  resetApiRef?: React.RefObject<{ clickIgnoreDisabled: (preserveOpen?: boolean) => void } | null>;
}

const PermissionsHeaderRow: React.FC<PermissionsHeaderRowProps> = ({
  isReadOnly = false,
  hasPermissionChanges = false,
  onReset,
  onDuplicate,
  // Default to enabled if not provided, as the button's disabled state will also depend on isReadOnly
  duplicateEnabled = true,
  showSortButton = false,
  SortIcon,
  resetApiRef
}) => {
  return (
    <Box sx={{ mb: 2, width: '100%', maxWidth: '100%' }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        mb: 1,
        flexWrap: 'wrap',
        gap: 1,
        '@media (max-width: 768px)': {
          flexDirection: 'column',
          alignItems: 'flex-start'
        }
      }}>
        <PermissionsSectionHeader title="Permissions" isReadOnly={isReadOnly} entityType="role" />

        {/* Action Buttons - Top Right */}
        <PermissionsActionButtons
          isReadOnly={isReadOnly}
          hasPermissionChanges={hasPermissionChanges}
          onReset={onReset}
          onDuplicate={onDuplicate}
          // Enable Duplicate button only when not read-only and when duplicateEnabled is true
          duplicateEnabled={duplicateEnabled}
          showSortButton={showSortButton}
          SortIcon={SortIcon}
          resetApiRef={resetApiRef}
        />
      </Box>
    </Box>
  );
};

export default PermissionsHeaderRow;

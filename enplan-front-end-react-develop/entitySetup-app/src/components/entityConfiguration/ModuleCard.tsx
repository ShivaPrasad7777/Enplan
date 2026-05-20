import React from 'react';
import { Box, Typography } from '@mui/material';
import { ToggleActionCard } from 'commonApp/common';
// Module Federation imports
import { ModuleCardProps } from '../../types/moduleTypes';

const ModuleCard: React.FC<ModuleCardProps> = ({
  module,
  isEditMode,
  allowToggleWhenNotEdit = false,
  onToggle,
  onConfigure,
}) => {
  const handleToggle = () => {
    // Only allow toggling when either edit mode is active or explicit permission is given
    if (isEditMode || allowToggleWhenNotEdit) {
      onToggle(module.id, !module.isEnabled);
    }
  };

  const handleConfigure = () => {
    onConfigure(module.id);
  };

  // Consider allowToggleWhenNotEdit when deciding visual enabled state
  const isInteractable = isEditMode || allowToggleWhenNotEdit;

  return (
    <Box sx={{ width: '100%', opacity: isInteractable ? 1 : 0.7, mb: '12px', '& .common-card:hover': { boxShadow: 'none !important', transform: 'none !important' }, '& .no-card-hover': { boxShadow: 'none !important', transform: 'none !important' } }}>
      <ToggleActionCard
        id={module.id}
        data={module}
        size="custom"
        width="100%"
        minHeight="104px"
        className="module-card no-card-hover"
        variant="default"
        showMenuButton={false}
        actions={[]}
        title={module.name}
        description={module.description}
        isEnabled={module.isEnabled}
        onToggle={handleToggle}
          onAction={isEditMode ? handleConfigure : undefined}
          isEditable={isInteractable}
        actionProps={{
          text: 'Configure',
          // Disable Configure action when neither edit mode nor explicit allow flag is set
          disabled: !isInteractable,
          height: '28px',
          textColor: '#D0F0FF',
          sx: { width: '87px', borderRadius: '8px', px: 0, boxShadow: 'none', backgroundColor: isInteractable ? 'rgba(0,111,230,1)' : 'rgba(120,172,244,1)', cursor: isInteractable ? 'pointer' : 'not-allowed', '&:hover': { backgroundColor: isInteractable ? 'rgba(0,81,171,1)' : 'rgba(120,172,244,1)' } },
          // Ensure the Configure text uses the expected light-blue color regardless of disabled state
          textSx: { fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', fontWeight: 500, fontSize: '14px', lineHeight: '20px', color: 'rgb(208,240,255)' },
        }}
        footer={module.isEnabled ? (
          <Typography variant="caption" sx={{ fontFamily: "'Inter18pt-Regular', 'Inter 18pt', sans-serif", fontWeight: 400, fontStyle: 'normal', fontSize: '12px', color: '#777B80', textAlign: 'right', lineHeight: '20px' }}>
            Please setup Module for use
          </Typography>
        ) : null}
      />
    </Box>
  );
};

export default ModuleCard;

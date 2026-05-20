import React from 'react';
import { Box } from '@mui/material';
import { ToggleActionCard } from 'commonApp/common';
import { Edit } from '@carbon/icons-react';

// Common small wrapper used by multiple cards
interface ToggleCardProps {
  title: string;
  description?: string;
  isEnabled: boolean;
  onToggle: () => void;
  onEdit: () => void;
  showActionWhenDisabled?: boolean;
}

export const ToggleCard: React.FC<ToggleCardProps> = ({
  title,
  description,
  isEnabled,
  onToggle,
  onEdit,
  showActionWhenDisabled = false,
}) => (
  <Box sx={{ mb: 1.5, '& .common-card:hover': { boxShadow: 'none !important', transform: 'none !important' }, '& .no-card-hover': { boxShadow: 'none !important', transform: 'none !important' } }}>
    <ToggleActionCard
      title={title}
      description={description}
      isEnabled={isEnabled}
      onToggle={onToggle}
      onAction={onEdit}
      showActionWhenDisabled={showActionWhenDisabled}
      actionProps={{
        icon: <Edit size={16} />,
        text: 'Edit',
        textColor: '#6c757d',
        sx: { minWidth: 0, p: '3px 6px', borderRadius: '4px' },
        textSx: { fontSize: '12px' },
        contentSx: { gap: '6px' },
      }}
      className="no-card-hover"
    />
  </Box>
);

// ProviderCard (default export)
interface ProviderCardProps {
  provider: {
    provider_id: string;
    name: string;
    description?: string;
    is_active: boolean;
    is_enable: boolean;
  };
  onToggle: (providerId: string, isEnabled: boolean) => void;
  onEdit: (providerId: string) => void;
}

const ProviderCard: React.FC<ProviderCardProps> = ({
  provider,
  onToggle,
  onEdit,
}) => {
  const handleToggle = () => {
    onToggle(provider.provider_id, !provider.is_enable);
  };

  const handleEdit = () => {
    // Pass provider name (not provider_id) for edit mode
    onEdit(provider.name);
  };

  return (
    <ToggleCard
      title={provider.name}
      description={provider.description}
      isEnabled={provider.is_enable}
      onToggle={handleToggle}
      onEdit={handleEdit}
    />
  );
};

export default ProviderCard;

// SmtpProviderCard and MethodCard provided here so callers can import a single module
interface SmtpProviderCardProps {
  provider: {
    id: string;
    provider: string;
    description?: string;
    is_active: boolean;
    is_enable: boolean;
  };
  onToggle: (providerId: string, isEnabled: boolean) => void;
  onEdit: (providerId: string) => void;
  forceShowEdit?: boolean;
}

export const SmtpProviderCard: React.FC<SmtpProviderCardProps> = ({
  provider,
  onToggle,
  onEdit,
  forceShowEdit = false,
}) => {
  const handleToggle = () => {
    onToggle(provider.id, !provider.is_enable);
  };

  const handleEdit = () => {
    onEdit(provider.id);
  };

  return (
    <Box sx={{ mb: 1.5, '& .common-card:hover': { boxShadow: 'none !important', transform: 'none !important' }, '& .no-card-hover': { boxShadow: 'none !important', transform: 'none !important' } }}>
      <ToggleActionCard
        title={provider.provider}
        description={provider.description}
        isEnabled={provider.is_enable}
        onToggle={handleToggle}
        onAction={handleEdit}
        actionProps={{ icon: <Edit size={16} />, text: 'Edit', textColor: '#6c757d', sx: { minWidth: 0, p: '3px 6px', borderRadius: '4px' }, textSx: { fontSize: '12px' }, contentSx: { gap: '6px' } }}
        showActionWhenDisabled={forceShowEdit}
        className="no-card-hover"
      />
    </Box>
  );
};

interface MethodCardProps {
  method: {
    id: string;
    method_name: string;
    description?: string;
    is_active: boolean;
    is_enable: boolean;
  };
  onToggle: (methodId: string, isEnabled: boolean) => void;
  onEdit: (methodId: string) => void;
}

export const MethodCard: React.FC<MethodCardProps> = ({
  method,
  onToggle,
  onEdit,
}) => {
  const handleToggle = () => {
    onToggle(method.id, !method.is_enable);
  };

  const handleEdit = () => {
    onEdit(method.id);
  };

  return (
    <ToggleCard
      title={method.method_name}
      description={method.description}
      isEnabled={method.is_enable}
      onToggle={handleToggle}
      onEdit={handleEdit}
    />
  );
};


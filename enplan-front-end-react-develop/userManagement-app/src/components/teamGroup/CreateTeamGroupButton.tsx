import React from 'react';
import ActionButton from 'commonApp/ActionButton';
import { Events } from '@carbon/icons-react';

interface CreateTeamGroupButtonProps {
  onClick?: () => void;
  disabled?: boolean;
}

const CreateTeamGroupButton: React.FC<CreateTeamGroupButtonProps> = ({ onClick, disabled = false }) => {
  return (
    <ActionButton
      icon={<Events size={16} style={{ color: '#D0F0FF' }} />}
      text="Create"
      onClick={() => onClick?.()}
      disabled={disabled}
      variant="validate"
      iconTextGap="6px"
      sx={{
        width: '75px',
        height: '25px',
        backgroundColor: 'rgba(0, 111, 230, 1)',
        border: 'none',
        borderRadius: '4px',
        boxShadow: '0px 1px 2px rgba(16, 24, 40, 0.0509803921568627)',
        minWidth: 'auto',
        padding: '4px 12px',
      }}
      textSx={{
        color: '#D0F0FF',
        fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif'",
        fontWeight: 500,
        fontSize: '12px',
        lineHeight: '20px',
      }}
      contentSx={{ gap: '6px' }}
    />
  );
};

export default CreateTeamGroupButton;


import React from 'react';
import { Box } from '@mui/material';
// Tooltip removed per request
import { View } from '@carbon/icons-react';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import { ACTION_CELL_STYLE, ACTION_CELL_BODY_STYLE, CONFIGURE_BUTTON_SX } from '../../../constants/settingsAndConfigConstants';

interface ActionCellProps {
  isViewMode: boolean;
  buttonTitle?: string;
  onClick: () => void;
  tuneIconUrl?: string; // optional icon for configure state
  disabled?: boolean; // disable the button based on permissions
}

const ActionCell: React.FC<ActionCellProps> = ({ isViewMode, buttonTitle, onClick, tuneIconUrl, disabled = false }) => {
  const startIconNode = isViewMode
    ? <View size={16} color="#5B6061" />
    : (
      <Box
        component="img"
        src={tuneIconUrl ?? getDefaultTuneIcon()}
        alt="Tune"
        onError={(e: any) => { e.currentTarget.style.display = 'none'; }}
        sx={{ 
          width: 16, 
          height: 16, 
          display: 'block',
          opacity: disabled ? 0.4 : 1,
          filter: disabled ? 'grayscale(100%)' : 'none'
        }}
      />
    );

  const composerButtons: ComposerButton[] = [
    {
      id: 'configure',
      variant: 'icon-text',
      icon: startIconNode,
      text: buttonTitle ?? (isViewMode ? 'View' : 'Configure'),
      onClick: onClick,
      disabled: disabled,
      // match Entity List configure/view text color requirement
      textColor: disabled ? '#9E9E9E' : '#5F6378',
      // keep original icon color used elsewhere
      iconColor: disabled ? '#9E9E9E' : '#5B6061',
      // Override padding so the hover boundary sits 2px from the content
        sx: {
        ...CONFIGURE_BUTTON_SX,
        // ensure button width tightly wraps content instead of using the
        // default 132px from ButtonComposer's formHeaderActionSx
        width: 'auto',
        minWidth: 0,
        paddingLeft: '0px',
        paddingRight: '4px',
        paddingTop: '2px',
        paddingBottom: '2px',
      },
      // Make the inner content span size to its contents (no extra horizontal space)
      contentSx: { width: 'auto', display: 'inline-flex', alignItems: 'center', gap: '8px' },
    }
  ];

  return (
    <div style={ACTION_CELL_STYLE}>
      <div style={ACTION_CELL_BODY_STYLE} />
      <ButtonComposer buttons={composerButtons} />
    </div>
  );
};

function getDefaultTuneIcon() {
  try {
    // @ts-ignore
    const { getIconUrl } = require('commonApp/iconUtils');
    return getIconUrl('tune_24dp_5B6061.svg');
  } catch (e) {
    return '';
  }
}

export default ActionCell;

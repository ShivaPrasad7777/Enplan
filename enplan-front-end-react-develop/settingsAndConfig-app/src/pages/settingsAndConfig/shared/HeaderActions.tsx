import React from 'react';
import { Box } from '@mui/material';
import CloseIcon from 'commonApp/CloseIcon';
import ListToolbar from 'commonApp/ListToolbar';
import CustomTooltip from 'commonApp/CustomTooltip';
import ValidateButton from '../../../components/settingsAndConfig/ValidateButton';

export const VerticalDivider: React.FC = () => (
  <Box
    sx={{
      width: '1px',
      height: '16px',
      backgroundColor: '#e0e0e0',
    }}
  />
);

interface HeaderActionsProps {
  onSetup: () => void;
  setupIcon?: React.ReactNode;
  setupText: string;
  onClose: () => void;
  showSetup?: boolean; // control visibility of setup button based on permissions
}

// Reuse shared styles from setupHelpers. Small overrides applied inline where needed to
// preserve existing layout (justifyContent and gap for button content, and auto width).

const HeaderActions: React.FC<HeaderActionsProps> = ({ onSetup, setupIcon, setupText, onClose, showSetup = true }) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '6.5px' }}>
      <Box sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        '& button': {
          opacity: 0.5,
          cursor: 'not-allowed',
          pointerEvents: 'none',
        }
      }}>
        <ListToolbar
          onSearchClick={() => {}}
          onAddClick={undefined}
          onSortToggle={() => {}}
          onFilterToggle={() => {}}
          isSearchActive={false}
          onSearchChange={() => {}}
          searchValue=""
          onSearchClose={() => {}}
          showAdd={false}
          showFilter={true}
        />
      </Box>
      {showSetup && (
        <>
          <VerticalDivider />
          <ValidateButton
            onClick={onSetup}
            icon={setupIcon}
            text={setupText}
            styleOptions={{ width: 'auto', minWidth: 'auto', height: '22px' }}
          />
        </>
      )}
      <VerticalDivider />
      <CustomTooltip title="Close">
        <span>
          <CloseIcon onClick={onClose} ariaLabel="Close" />
        </span>
      </CustomTooltip>
    </Box>
  );
};

export default HeaderActions;

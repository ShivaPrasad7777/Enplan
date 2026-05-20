import React from 'react';
import { Box } from '@mui/material';
import ProvidersContainer from 'commonApp/ProvidersContainer';
import HeaderBar from 'commonApp/HeaderBar';
import HeaderActions from '../../pages/settingsAndConfig/shared/HeaderActions';

type Props = {
  title: string;
  setupText: string;
  setupIcon?: React.ReactNode;
  onSetup: () => void;
  onClose: () => void;
  children?: React.ReactNode;
  showSetup?: boolean; // control visibility of setup button based on permissions
};

// Reuse shared styles from setupHelpers to avoid duplication across settings pages.

const IntegrationsViewShell: React.FC<Props> = ({ title, setupText, setupIcon, onSetup, onClose, children, showSetup = true }) => {
  return (
    <Box sx={{ width: '100%', height: '100%', backgroundColor: '#FAFAF9', display: 'flex', flexDirection: 'column' }}>
      <HeaderBar
        title={title}
        RightAction={<HeaderActions onSetup={onSetup} setupIcon={setupIcon} setupText={setupText} onClose={onClose} showSetup={showSetup} />}
      />

      <Box sx={{ 
        flex: 1, 
        minHeight: 0, 
        overflow: 'hidden', 
        display: 'flex', 
        flexDirection: 'column', 
        width: '100%',
        p: '14px',
        backgroundColor: '#FAFAF9',
      }}>
        <ProvidersContainer>
          {children}
        </ProvidersContainer>
      </Box>
    </Box>
  );
};

export default IntegrationsViewShell;

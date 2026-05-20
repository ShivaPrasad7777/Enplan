import React, { Suspense } from 'react';
import { Box, Typography } from '@mui/material';
import { Security } from '@carbon/icons-react';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';
import { getFlexBetweenContainerStyles } from '../../pages/settingsAndConfig/setupHelpers';
import ValidateButton from './ValidateButton';

interface Props {
  title: string;
  isValidateEnabled: boolean;
  onValidate: () => void;
  children?: React.ReactNode;
}

const SectionWithValidate: React.FC<Props> = ({ title, isValidateEnabled, onValidate, children }) => {
  return (
    <Suspense fallback={<div></div>}>
      <Box sx={{ gap: 1.5, mb: 0 }}>
        <Box sx={{ ...getFlexBetweenContainerStyles(), mb: 1.5 }}>
          <Typography
            variant="h6"
            component="h2"
            sx={{
              fontWeight: 600,
              color: '#3C4043',
              fontSize: '14.58px',
              fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
              mb: 0,
            }}
          >
            {title}
          </Typography>
          <ValidateButton
            onClick={onValidate}
            disabled={!isValidateEnabled}
            icon={<Security size={18} style={{ color: '#D0F0FF' }} />}
            text="Validate"
            styleOptions={{ width: 'auto', minWidth: 'auto', height: '22px' }}
          />
        </Box>

        <Box sx={ssoConfigurationStyles.formRow}>{children}</Box>
      </Box>
    </Suspense>
  );
};

export default SectionWithValidate;

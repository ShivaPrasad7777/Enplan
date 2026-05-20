import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
import { useNavigate, useLocation } from 'react-router-dom';

const AuthenticationFailed: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const provider = params.get('provider') ?? '';
  // URL params: provider only (protocol not used)

  let message = 'We were unable to authenticate you. Please try signing in again or contact your administrator.';

  if (provider.toLowerCase().includes('google')) {
    message = 'Google SSO authentication failed. Please check all entered values and try again.';
  } else if (provider.toLowerCase().includes('microsoft') || provider.toLowerCase().includes('ms') || provider.toLowerCase().includes('azure')) {
    message = `Microsoft SSO authentication failed. Please check all entered values and try again.`;
  }

  return (
    <Box sx={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container sx={{ textAlign: 'center' }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Authentication Failed</Typography>
        <Typography sx={{ mb: 3 }}>{message}</Typography>
        <ActionButton
          text="Return to Sign In"
          onClick={() => navigate('/login')}
          variant="prototype"
          height={36}
          sx={{
            display: 'inline-block',
            margin: 0,
            minWidth: 120,
            height: 36,
            backgroundColor: 'rgba(0, 111, 230, 1)',
            borderRadius: '4px',
            filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
            px: 2,
            '&:hover': { backgroundColor: 'rgba(0, 81, 171, 1)' }
          }}
          textSx={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 400  }}
        />
      </Container>
    </Box>
  );
};

export default AuthenticationFailed;

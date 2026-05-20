import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import TextField from 'commonApp/TextField';
import axios from 'axios';
import ActionButton from 'commonApp/ActionButton';
import AuthShell from '../components/AuthShell';
import {ENPLLogo} from 'commonApp/common';

const styles = {
  outer: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden'
  } as React.CSSProperties,
  whiteContainer: {
    borderWidth: '0px',
    margin: 'auto',
    width: '440px',
    height: '280px',
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderRadius: '4px',
    filter: 'drop-shadow(0px 8px 8px rgba(0, 0, 0, 0.0784313725490196))',
    padding: '24px',
    boxSizing: 'border-box'
  } as React.CSSProperties
};

const LoginWithPassword: React.FC = () => {
  const [emailInput, setEmailInput] = useState('');

  return (
    <AuthShell
      gridTemplateColumns="1fr 1fr"
      left={<ENPLLogo height={70} ariaLabel="ENPLAN logo" />}
      right={
        <Box style={styles.whiteContainer} data-testid="login-password-white-container">
            <Typography component="h1" sx={{ fontFamily: 'Inter-Regular, Inter, sans-serif', fontWeight: 400, fontStyle: 'normal', fontSize: '22px', color: '#373D3F', lineHeight: '25px', margin: 0, textAlign: 'center' }}>
              Send an Invitation
            </Typography>

            <Typography sx={{ mt: 1, color: '#777', fontSize: 12, textAlign: 'center' }}>Invite a user by entering their email address</Typography>

            <Box sx={{ marginTop: 3, display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }}>
              <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', textAlign: 'left' }}>
                <Box sx={{ width: 'min(360px, 100%)' }}>
                  <TextField
                    label="Email"
                    placeholder="Email"
                    value={emailInput}
                    onChange={(val: string) => setEmailInput(val)}
                    width={360}
                    style={{ width: 360, margin: '0 auto' }}
                    data-testid="login-with-password-email"
                  />
                </Box>
              </Box>

              <Box sx={{ width: 'min(360px, 100%)', mt: 2 }}>
                <ActionButton
                  text="Continue"
                  onClick={async () => {
                    try {
                      const apiBase = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL ?? process.env.REACT_APP_API_BASE_URL ?? 'https://localhost:8099';
                      const url = `${apiBase.replace(/\/$/, '')}/api/notification/smtp/send-invitation`;
                      // Use axios to match other services' pattern and include params
                      await axios.post(url, null, { params: { toEmail: emailInput || '' } });
                    } catch (err) {
                      console.error('Failed to send invitation', err);
                    }
                  }}
                  variant="prototype"
                  height={30}
                  disabled={emailInput.length === 0}
                  sx={{
                    display: 'block',
                    margin: 0,
                    width: '100%',
                    height: 30,
                    backgroundColor: emailInput.length === 0 ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
                    borderRadius: '8px',
                    filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
                    px: 0,
                    '&:hover': { backgroundColor: emailInput.length === 0 ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)' }
                  }}
                  textSx={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 400 }}
                />
              </Box>
            </Box>

            {/* Removed Forgot Password and other buttons - only email + Continue remain */}
          </Box>
        }
    />
  );
};

export default LoginWithPassword;

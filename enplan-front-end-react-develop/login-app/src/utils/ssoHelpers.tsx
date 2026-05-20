import React from 'react';
import { Box } from '@mui/material';
import GoogleLogo from '../icons/GoogleLogo';
import MicrosoftLogo from '../icons/MicrosoftLogo';

export const isSuccessData = (data: any) => {
  const isBooleanSuccess = typeof data === 'boolean' && data === true;
  const isObject = data && typeof data === 'object';
  return isBooleanSuccess || Boolean(isObject && data.success);
};

export const extractNamesAndEmail = (data: any) => {
  if (!data || typeof data !== 'object') return { firstNameVal: '', lastNameVal: '', emailVal: '' };
  const firstNameVal = data.firstName ?? data.firstname ?? data.displayName ?? '';
  const lastNameVal = data.lastName ?? data.lastname ?? '';
  const emailVal = data.email ?? data.emailId ?? data.emailid ?? '';
  return { firstNameVal, lastNameVal, emailVal };
};

export const cleanupAuthQuery = (params: URLSearchParams) => {
  params.delete('code');
  params.delete('authorizationCode');
  params.delete('state');
  params.delete('error');
  params.delete('session_state');
  try {
    const basePath = window.location.pathname;
    const newUrl = params.toString() ? `${basePath}?${params.toString()}` : basePath;
    window.history.replaceState({}, '', newUrl);
  } catch (e) {
    console.warn('Failed to update history state after auth', e);
  }
};

export const determineProvider = (stateVal: string | null) => {
  if (stateVal?.startsWith('provider:')) return stateVal.split(':', 2)[1];
  const ref = document.referrer ?? '';
  if (ref.includes('login.microsoft') || ref.includes('microsoftonline')) return 'Microsoft';
  if (ref.includes('accounts.google') || ref.includes('google')) return 'Google';
  return 'Microsoft';
};

export const ProviderIcon: React.FC<{ name?: string; iconSx?: any }> = ({ name, iconSx }) => {
  const n = String(name ?? '').toLowerCase();
  if (n.includes('microsoft')) return (
    <Box sx={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D0F0FF', ...(iconSx || {}) }} aria-hidden>
      <MicrosoftLogo width={16} height={16} />
    </Box>
  );
  if (n.includes('google')) return (
    <Box sx={{ width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#D0F0FF', ...(iconSx || {}) }} aria-hidden>
      <GoogleLogo width={16} height={16} />
    </Box>
  );
  return <></>;
};

export default null;

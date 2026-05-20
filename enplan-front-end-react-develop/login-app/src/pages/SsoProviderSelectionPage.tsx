import React, { useEffect, useState, Suspense } from 'react';
import { Box, Typography, Link, CircularProgress } from '@mui/material';
import {ENPLLogo} from 'commonApp/common';
const CircularLoader = React.lazy(() => import('commonApp/CircularLoader'));
import ActionButton from '../components/ActionButton';
import { fetchSsoProviders, authorizeProvider, navigateToAuthorize, fetchSsoConfigForProvider } from '../services/ssoProviderService';
import type { SsoProviderDto } from '../services/types';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/configureStore';
import { setEmail as setEmailAction } from '../store/slices/emailSlice';
import resolveAdminHost from '../utils/resolveAdminHost';
import AuthShell from '../components/AuthShell';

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
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 520px',
    gap: '24px',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: '1100px',
    padding: '34px',
    boxSizing: 'border-box'
  } as React.CSSProperties,
  whiteContainer: {
    borderWidth: '0px',
    // center within its grid cell using margin auto and remove absolute offsets
    margin: 'auto',
    width: '440px',
    height: '323px',
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderRadius: '4px',
    filter: 'drop-shadow(0px 8px 8px rgba(0, 0, 0, 0.0784313725490196))',
    padding: '24px',
    boxSizing: 'border-box'
  } as React.CSSProperties
};

import { ProviderIcon, isSuccessData, extractNamesAndEmail, cleanupAuthQuery, determineProvider } from '../utils/ssoHelpers';

// Small presentational button moved out of the page component
const ProviderButton: React.FC<{ p: SsoProviderDto; onClick: (name: string) => void }> = ({ p, onClick }) => (
  <Box sx={{ width: '360px' }}>
    <ActionButton
      text={`Continue with ${p.name}`}
      onClick={() => onClick(p.name)}
      icon={<ProviderIcon name={p.name} />}
      disabled={false}
      variant="prototype"
      height={36}
      textSx={{ fontSize: '14px', lineHeight: '20px' }}
    />
  </Box>
);

// reusing ssoHelpers for common utilities

const SsoProviderSelectionPage: React.FC = () => {
  const dispatch = useDispatch();
  const email = useSelector((s: RootState) => (s as any).email?.email ?? '');
  const [providers, setProviders] = useState<SsoProviderDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [validatingRedirect, setValidatingRedirect] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const navigate = useNavigate();

  // Helper: fetch first name for display when email present
  const fetchFirstNameForEmail = async (emailToUse: string) => {
    if (!emailToUse) return;
    try {
      const { fetchUserByEmail } = await import('../services/userFetchService');
      const u = await fetchUserByEmail(emailToUse);
      if (u?.firstname) setFirstName(u.firstname);
    } catch (e) {
      console.warn('Failed to fetch user by email', e);
    }
  };

  // Helper: perform OAuth code exchange for a provider
  const performOAuthExchange = async (providerFromState: string, theCode: string | null) => {
    if (!theCode) return null;
    try {
      const { authenticateWithCode } = await import('../services/ssoProviderService');
      return await authenticateWithCode(providerFromState, theCode);
    } catch (err) {
      console.error('authenticateWithCode failed', err);
      throw err;
    }
  };

  // Helper: normalize response and handle success/failure navigation
  const handleAuthResponse = async (resp: any, providerFromState: string, params: URLSearchParams) => {
    const data = resp?.data ?? resp;
    if (!isSuccessData(data)) {
      const p = providerFromState || '';
      const qs = p ? `?provider=${encodeURIComponent(p)}&protocol=oauth` : '';
      navigate(`/login/authentication-failed${qs}`);
      return;
    }

    const { firstNameVal, lastNameVal, emailVal } = extractNamesAndEmail(data);
    if (emailVal) {
      try {
        const { saveMinimalUser } = await import('../services/authSaveService');
        const saveResp = await saveMinimalUser(firstNameVal, lastNameVal, emailVal);
        if (!saveResp?.success) {
          const p = providerFromState || '';
          const qs = p ? `?provider=${encodeURIComponent(p)}&protocol=oauth` : '';
          navigate(`/login/authentication-failed${qs}`);
          return;
        }
      } catch (saveErr) {
        console.error('Failed to save minimal user', saveErr);
        navigate('/login/authentication-failed');
        return;
      }
    }

    const adminHost = resolveAdminHost();
    const protocolLabel = (params.get('SAMLResponse') || params.get('samlResponse') || window.location.pathname.toLowerCase().includes('saml')) ? 'SAML' : 'OAuth';
    const prov = providerFromState || '';
    if (prov.toLowerCase().includes('google')) setSuccessMessage('Google SSO authentication successful. You are now signed in using OAuth.');
    else if (prov.toLowerCase().includes('microsoft') || prov.toLowerCase().includes('ms') || prov.toLowerCase().includes('azure')) setSuccessMessage(`Microsoft SSO authentication successful. You are now signed in using ${protocolLabel}.`);
    else setSuccessMessage('SSO authentication successful. Redirecting to admin.');

    setTimeout(() => {
      try {
        window.location.href = adminHost.replace(/\/admin\/?$/, '/') || '/';
      } catch (navErr) {
        console.error('Failed to redirect to admin host', navErr);
        try { window.location.href = '/'; } catch (e) { window.location.href = '/'; }
      }
    }, 1200);
  };

  
  useEffect(() => {
    // Diagnostic listeners to capture unexpected navigations during SSO flow
    const onVisibility = () => console.log('SsoProvider: visibilitychange', document.visibilityState, new Date().toISOString());
    const onPop = (e: PopStateEvent) => console.log('SsoProvider: popstate', e, new Date().toISOString());
    const onHash = (e: HashChangeEvent) => console.log('SsoProvider: hashchange', e, location.href, new Date().toISOString());
    const onBeforeUnload = (e: BeforeUnloadEvent) => console.log('SsoProvider: beforeunload', e, location.href, new Date().toISOString());
    window.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('popstate', onPop);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('beforeunload', onBeforeUnload);

    // Check if redirected back with an authorization code or landed on SAML redirect path
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code') ?? params.get('authorizationCode');
    const state = params.get('state');
    const error = params.get('error');
    // pathname previously assigned but unused; intentionally omitted

    // If email provided via redux or querystring, attempt to fetch user first name for display
    const emailToUse = email ?? params.get('email') ?? '';
    fetchFirstNameForEmail(emailToUse);

    const handleRedirect = async () => {
      if (validatingRedirect) return;
      if (!code) return;

      console.log('SSO landing:', { search: window.location.search, pathname: window.location.pathname });
      setValidatingRedirect(true);
      try {
        if (error) {
          console.warn('SSO redirect returned error', error);
          return;
        }

        const providerFromState = determineProvider(state);
        try {
          const resp = await performOAuthExchange(providerFromState, code);
          if (!resp) return;
          await handleAuthResponse(resp, providerFromState, params);
        } catch (apiErr) {
          console.error('SSO authentication failed', apiErr);
          const p = providerFromState || '';
          const qs = p ? `?provider=${encodeURIComponent(p)}&protocol=oauth` : '';
          navigate(`/login/authentication-failed${qs}`);
        }
      } finally {
        setValidatingRedirect(false);
        cleanupAuthQuery(params);
      }
    };

    handleRedirect();

    const fetchProviders = async () => {
      setLoading(true);
      try {
        const models = await fetchSsoProviders();
        const supported = models.filter(d => {
          if (!d) return false;
          return Boolean(d?.is_active) && Boolean(d?.is_enable);
        });
        setProviders(supported);
      } finally {
        setLoading(false);
      }
    };

    fetchProviders();

    return () => {
      window.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, []);

  // AuthShell handles background image preloading and cycling

  const handleProviderClick = async (name: string) => {
    try {
      setLoading(true);
      // First, fetch sso_config for this provider to determine the protocol
      let authProtocol = '';
      try {
        const configs = await fetchSsoConfigForProvider(name);
        if (Array.isArray(configs) && configs.length > 0) {
          // read auth_protocol (handle different casing/shapes)
          const ap = configs[0].auth_protocol ?? configs[0].authProtocol ?? configs[0].AuthProtocol ?? '';
          authProtocol = String(ap ?? '').toLowerCase();
        }
      } catch (e) {
        console.warn('Failed to fetch sso_config for provider, defaulting to existing flow', e);
      }

      // If configured for SAML, call the authorize API and redirect to the returned URL
      if (authProtocol.includes('saml')) {
        try {
          const auth = await authorizeProvider(name, 'test123');
          if (auth?.authorizationUrl) {
            window.location.href = auth.authorizationUrl;
            return;
          }
        } catch (e) {
          console.warn('authorizeProvider XHR failed for SAML provider, falling back to full navigation', e);
        }

        // Fallback to full navigation if XHR did not return an URL
        navigateToAuthorize(name, 'test123');
        return;
      }

      // For OAuth2 (or unknown), keep the existing behavior: attempt XHR then fallback to full navigation
      try {
        const auth = await authorizeProvider(name, 'test123');
        if (auth?.authorizationUrl) {
          window.location.href = auth.authorizationUrl;
          return;
        }
      } catch (e) {
        console.warn('authorizeProvider XHR failed, falling back to full navigation', e);
      }

      navigateToAuthorize(name, 'test123');
    } catch (err) {
      console.error('Error during SSO authorize', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <AuthShell
      gridTemplateColumns="1fr 1fr"
      left={<ENPLLogo height={70} ariaLabel="ENPLAN logo" />}
      right={
        <Box style={styles.whiteContainer} data-testid="sso-white-container">
          <Box sx={{ padding: '0 0' }}>
                <Typography component="h1" sx={{ fontStyle: 'normal', fontSize: '22px', textAlign: 'center', lineHeight: '25px', color: '#373D3F', margin: 0 }}>{`Welcome ${firstName || ''}`}</Typography>

                <Typography sx={{ mt: 1, fontWeight: 200, textAlign: 'center', fontStyle: 'normal', fontSize: '16px', lineHeight: '24px', color: '#777' }}>Sign in using your organization's Single Sign-On</Typography>

            <Box sx={{ marginTop: 4, position: 'relative', height: '120px', alignItems: 'center', display: 'flex', flexDirection: 'column' }}>
            {loading && <div>Loading...</div>}
            {!loading && providers.length === 0 && <div>No Single Sign-On providers are available.</div>}
            {!loading && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: '5px', alignItems: 'center', width: '100%' }}>
                {providers.map((p) => (
                  <ProviderButton key={p.provider_id} p={p} onClick={handleProviderClick} />
                ))}

                {providers.length > 0 && (
                  <Box sx={{ mt: '6px', color: '#818586', textAlign: 'center' }}>
                    <Typography sx={{ fontFamily: 'Inter-Regular, Inter, sans-serif', fontWeight: 400, fontStyle: 'normal', fontSize: '8px', color: '#818586', margin: 0 }}>Your organisation has setup {providers?.[0]?.name} SSO for authentication.</Typography>
                    <Typography sx={{ fontFamily: 'Inter-Regular, Inter, sans-serif', fontWeight: 400, fontStyle: 'normal', fontSize: '8px', color: '#818586' }}>Please use your office email and password to login.</Typography>
                  </Box>
                )}
              </Box>
            )}
            </Box>
          </Box>

          <Box sx={{ position: 'absolute', left: 20, bottom: 18, textAlign: 'left' }}>
            <Typography sx={{ fontStyle: 'normal', fontSize: '11px', color: '#373D3F' }}>{`Not ${firstName || ''}?`}<br />
              Please <Link component="button" onClick={() => navigate('/login')} underline="hover" sx={{ fontSize: '11px' }}>click here</Link> to go back.
            </Typography>
          </Box>

          <Box sx={{ position: 'absolute', right: 20, bottom: 18, textAlign: 'right' }}>
            <Typography sx={{ fontStyle: 'normal', fontSize: '11px', color: '#373D3F' }}>Having trouble?<br />
              Login with <Link component="button" onClick={() => {
                const params = new URLSearchParams(window.location.search);
                // if email present in querystring, forward it
                // ensure redux state has the email (if present in query)
                const emailFromQuery = params.get('email');
                if (emailFromQuery) dispatch(setEmailAction(emailFromQuery));
                navigate('/login');
              }} underline="hover" sx={{ fontSize: '11px' }}>Password</Link> instead.
            </Typography>
          </Box>
          </Box>
        }
    />
      {validatingRedirect && (
        <Box sx={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', pointerEvents: 'auto', cursor: 'wait' }}>
          <Suspense fallback={<CircularProgress color="inherit" />}>
            <CircularLoader variant="indeterminate" backgroundColor="transparent" />
          </Suspense>
        </Box>
      )}
      {successMessage && (
        <Box sx={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.35)', pointerEvents: 'none' }}>
          <Box sx={{ bgcolor: 'background.paper', px: 3, py: 2, borderRadius: 2, boxShadow: 3 }}>
            <Typography sx={{ fontSize: 16 }}>{successMessage}</Typography>
          </Box>
        </Box>
      )}
    </>
  );
};

export default SsoProviderSelectionPage;

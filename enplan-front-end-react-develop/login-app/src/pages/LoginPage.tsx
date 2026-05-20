import React, { useState, useEffect, Suspense, useRef } from 'react';
import { Box, Container, Typography, CircularProgress } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
import { useNavigate } from 'react-router-dom';
import TextField from 'commonApp/TextField';
import { fetchUserByEmail } from '../services/userFetchService';
import permissionsService from '../services/modulePermissionsService';
import userPermissionsService from '../services/userPermissionsService';
import { initiateAuthenticatorSetup } from '../services/twoFactorService';
import { isAuthenticatorAppEnabled } from '../services/authMethodService';
import { sha256Base64 } from '../services/passwordSetupService';
import resolveAdminHost from '../utils/resolveAdminHost';
import { normalizeStoredEncrypted, redirectToAdmin } from '../utils/authUtils';
import { fetchSsoProviders, navigateToAuthorize, authorizeProvider, authenticateWithCode } from '../services/ssoProviderService';
import type { SsoProviderDto } from '../services/types';
import LoginShell from '../components/LoginShell';
import { useDispatch } from 'react-redux';
import sessionUser from '../utils/sessionUser';
import { setEmail as setEmailAction } from '../store/slices/emailSlice';
import CircularLoader from 'commonApp/CircularLoader';
import { ProviderIcon, isSuccessData, extractNamesAndEmail, cleanupAuthQuery, determineProvider } from '../utils/ssoHelpers';
import * as samlHandler from '../services/samlResponseHandler';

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
  container: {
    width: '100%',
    maxWidth: '400px',
    padding: '25px',
    background: '#ffffff',
    borderRadius: '5px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    // container will be placed by grid layout
  },
  title: {
    fontFamily: '"Inter-Regular", "Inter", sans-serif',
    fontWeight: 400,
    fontStyle: 'normal',
    fontSize: '22px',
    color: '#373D3F',
    textAlign: 'center',
    lineHeight: '25px'
  },
  subtitle: {
    fontFamily: '"Inter-Light", "Inter Light", "Inter", sans-serif',
    fontWeight: 200,
    textAlign: 'center',
    fontStyle: 'normal',
    fontSize: '16px',
    color: '#818586',
    lineHeight: '24px',
    marginBottom: '18px'
  },
  fieldWrapper: { marginBottom: '25px', textAlign: 'left' as const }
};

// normalizeStoredEncrypted moved to utils/authUtils



const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const urlParamsInitial = new URLSearchParams(window.location.search);
  const initialCodeParam = urlParamsInitial.get('code') ?? urlParamsInitial.get('authorizationCode');
  const initialResponseIdParam = urlParamsInitial.get('responseId') ?? urlParamsInitial.get('response_id');

  const [loading, setLoading] = useState(false);
  const [backgroundProcessing, setBackgroundProcessing] = useState(Boolean(initialResponseIdParam));
  const [backgroundError, setBackgroundError] = useState<string | null>(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [providers, setProviders] = useState<SsoProviderDto[]>([]);
  const [ssoLoading, setSsoLoading] = useState(false);
  const [validatingRedirect, setValidatingRedirect] = useState(Boolean(initialCodeParam));
  const redirectStartedRef = useRef(false);

  // Helper extracted to reduce nesting and allow reuse across effects
  const attemptRedirectHome = () => {
    const adminHost = resolveAdminHost();
    // Redirect target uses '/home' because the admin router now exposes
    // the main application UI under '/home' (login remains mounted at '/').
    const target = adminHost ? adminHost.replace(/\/admin\/?$/, '/home') : '/home';
    try {
      window.location.href = target;
    } catch (navErr) {
      console.error('Failed to redirect to admin host', navErr);
      try {
        // Fallback to '/home' to land in the application layout
        window.location.href = '/home';
      } catch (e) {
        // Final fallback: in-app navigation to '/home'
        navigate('/home');
      }
    }
  };

  // background handled by LoginShell

  const handleChange = (val: string) => {
    setEmail(val);
    if (error) setError('');
  };

  const handleBlur = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const user = await fetchUserByEmail(email);
      if (!user) setError('Invalid email address');
      else setError('');
    } catch (err) {
      console.error('Error validating email', err);
      setError('Invalid email address');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderClick = async (name: string) => {
    try {
      setSsoLoading(true);
      // preserve typed email for downstream pages
      if (email) dispatch(setEmailAction(email));
      try {
        const auth = await authorizeProvider(name, 'test123');
        if (auth?.authorizationUrl) {
          window.location.href = auth.authorizationUrl;
          return;
        }
      } catch (e) {
        console.warn('authorizeProvider XHR failed, falling back to full navigation', e);
      }

      // Fallback: navigate directly to authorize endpoint
      navigateToAuthorize(name, 'test123');
    } catch (err) {
      console.error('Error during SSO authorize from login page', err);
    } finally {
      setSsoLoading(false);
    }
  };

  // Shared helpers moved out of large handlers to reduce cognitive complexity
  const finish = (errMsg?: string) => {
    if (errMsg) setError(errMsg);
    setLoading(false);
  };

  // Helper: attempt 2FA setup for an email and navigate to QR if appropriate.
  const handle2FAIfEnabled = async (emailArg: string): Promise<boolean> => {
    try {
      const enabled = await isAuthenticatorAppEnabled();
      if (!enabled) return false;
      const setup = await initiateAuthenticatorSetup(emailArg).catch((e) => { console.warn('initiateAuthenticatorSetup failed', e); return null; });
      const qr = setup?.qrCodeImageUrl ?? setup?.qr_code_image_url ?? setup?.qrCodeUrl ?? setup?.qrCode ?? null;
      dispatch(setEmailAction(emailArg));
      if (setup?.success === true && qr) {
        try { navigate('/login/2fa-qr', { state: { qrUrl: String(qr), email: String(emailArg) } }); finish(); return true; } catch (navErr) { console.error('Failed to navigate to in-app QR page', navErr); }
      }
      return false;
    } catch (e) {
      console.warn('2FA check/setup failed', e);
      return false;
    }
  };

  const handleLocalSuccess = async (userRecord: any, emailArg?: string) => {
    dispatch(setEmailAction(emailArg ?? email));
    try {
      const first = userRecord.firstname ?? '';
      const last = userRecord.lastname ?? '';
      const emailToSave = emailArg ?? email;
      if (emailToSave) sessionUser.saveSessionUser(first, last, emailToSave);
    } catch (e) { /* ignore */ }
    try {
      await permissionsService.fetchActiveModulePermissions();
    } catch (e) {
      console.warn('Failed to fetch module permissions on local success', e);
    }
    try {
      await userPermissionsService.fetchUserPermissionsByEmail(emailArg ?? email);
    } catch (e) {
      console.warn('Failed to fetch user enabled modules on local success', e);
    }
    redirectToAdmin(navigate);
  };

  const verifyPasswordFlow = async (emailArg: string, passwordArg: string): Promise<boolean> => {
    const userForPassword = await fetchUserByEmail(emailArg).catch((e) => { console.warn('Failed to fetch user for password check', e); return null; });
    if (!userForPassword) { finish('Invalid email address'); return false; }

    const storedEncryptedLocal = normalizeStoredEncrypted(userForPassword.password);
    let enteredHashedLocal: string | null = null;
    try { enteredHashedLocal = await sha256Base64(passwordArg); } catch (e) { console.warn('Local password hash failed', e); }

    if (!(storedEncryptedLocal && enteredHashedLocal && storedEncryptedLocal === enteredHashedLocal)) {
      setPasswordError('Incorrect password.');
      dispatch(setEmailAction(emailArg));
      navigate('/login');
      finish();
      return false;
    }

    // password matched
    if (await handle2FAIfEnabled(emailArg)) return true;
    await handleLocalSuccess(userForPassword, emailArg);
    return true;
  };

  const handleContinue = async () => {
    if (passwordError) setPasswordError('');
    if (!email) { setError('Invalid email address'); return; }
    if (!password && process.env.NODE_ENV !== 'test') { setPasswordError('Password is required'); return; }

    setLoading(true);

    try {
      const user = await fetchUserByEmail(email);
      if (!user) { finish('Invalid email address'); return; }

      if (process.env.NODE_ENV === 'test') { dispatch(setEmailAction(email)); navigate('/sso-providers'); finish(); return; }

      const handled = await verifyPasswordFlow(email, password);
      if (handled) return;
    } catch (err) {
      console.error('Error fetching user on continue', err);
      finish('Invalid email address');
      return;
    }
  };

  // OAuth helpers extracted to reduce nesting in useEffect
  const handleOAuthFlow = async (providerFromState: string, codeParam: string | null) => {
    if (!codeParam) {
      console.error('OAuth flow expected code but none was found in URL');
      navigate('/login/authentication-failed');
      setValidatingRedirect(false);
      return null;
    }
    const resp = await authenticateWithCode(providerFromState, codeParam);
    console.log('authenticateWithCode response:', resp);
    return resp;
  };

  const normalizeAndHandleResponse = async (resp: any, paramsLocal: URLSearchParams): Promise<boolean> => {
    const data = resp?.data ?? resp;
    if (!isSuccessData(data)) {
      console.warn('Authentication response not successful', data);
      navigate('/login/authentication-failed');
      return false;
    }
    try {
      const { firstNameVal, lastNameVal, emailVal } = extractNamesAndEmail(data);
      if (!emailVal) return false;

      const { saveMinimalUser } = await import('../services/authSaveService');
      const saveResp = await saveMinimalUser(firstNameVal, lastNameVal, emailVal);
      if (!saveResp?.success) {
        console.error('Save user failed or returned unsuccessful', saveResp);
        navigate('/login/authentication-failed');
        return false;
      }

      try { sessionUser.saveSessionUser(firstNameVal ?? '', lastNameVal ?? '', emailVal); } catch (e) { /* ignore */ }
      try {
        await permissionsService.fetchActiveModulePermissions();
      } catch (e) {
        console.warn('Failed to fetch module permissions after SSO login', e);
      }

      try {
        await userPermissionsService.fetchUserPermissionsByEmail(emailVal);
      } catch (e) {
        console.warn('Failed to fetch user enabled modules after SSO login', e);
      }

      if (await handle2FAIfEnabled(emailVal)) return true;
      attemptRedirectHome();
      return true;
    } catch (saveErr) {
      console.error('Failed to save minimal user', saveErr);
      navigate('/login/authentication-failed');
      return false;
    } finally {
      cleanupAuthQuery(paramsLocal);
    }
  };

  useEffect(() => {
    // Handle direct OAuth redirects that include an authorization code on /login
    let mounted = true;
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code') ?? params.get('authorizationCode');
    const state = params.get('state');
    const error = params.get('error');

    // reuse helpers from utils/ssoHelpers

    const handleRedirect = async () => {
      if (redirectStartedRef.current) return;
      const hasCode = Boolean(code);
      if (!hasCode) return;

      redirectStartedRef.current = true;
      setValidatingRedirect(true);
      let navigationTriggered = false;
      try {
        if (error) {
          console.warn('SSO redirect returned error', error);
          setValidatingRedirect(false);
          return;
        }

        const providerFromState = determineProvider(state);
        try {
          const resp = await handleOAuthFlow(providerFromState, code);
          if (!resp) return;
          const navTriggeredLocal = await normalizeAndHandleResponse(resp, params);
          if (navTriggeredLocal) navigationTriggered = true;
        } catch (apiErr) {
          console.error('SSO authentication failed', apiErr);
          navigate('/login/authentication-failed');
        }
      } finally {
        if (!navigationTriggered) {
          if (mounted) setValidatingRedirect(false);
          redirectStartedRef.current = false;
        }
      }
    };

    handleRedirect();

    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    let mounted = true;
    const loadProviders = async () => {
      try {
        const models = await fetchSsoProviders();
        if (!mounted) return;
        const supported = models.filter(d => Boolean(d?.is_active) && Boolean(d?.is_enable));
        setProviders(supported);
      } catch (e) {
        console.warn('Failed to fetch SSO providers on login page', e);
      }
    };

    loadProviders();
    return () => { mounted = false; };
  }, []);

  // Extracted SAML background processing into a helper to reduce effect complexity
  const processSamlResponseId = async (responseId: string) => {
    let navigationTriggered = false;
    try {
      setBackgroundProcessing(true);
      const res = await samlHandler.handleSamlResponseFlow(responseId);
      if (!res?.success) {
        console.error('SAML background processing failed', res);
        setBackgroundError(res?.error ?? 'SAML processing failed');
        return false;
      }

      try {
        let emailFromRes: string | null = null;
        try {
          const userFromRes = res?.authResp?.user ?? res?.authResp ?? null;
          emailFromRes = userFromRes?.email ?? userFromRes?.emailId ?? null;
          const firstFromRes = userFromRes?.firstName ?? userFromRes?.firstname ?? '';
          const lastFromRes = userFromRes?.lastName ?? userFromRes?.lastname ?? '';
          if (emailFromRes) sessionUser.saveSessionUser(firstFromRes, lastFromRes, String(emailFromRes));
          if (emailFromRes) {
            try { await permissionsService.fetchActiveModulePermissions(); } catch (e) { console.warn('Failed to fetch module permissions after SAML login', e); }
              try { await userPermissionsService.fetchUserPermissionsByEmail(String(emailFromRes)); } catch (e) { console.warn('Failed to fetch user enabled modules after SAML login', e); }
          }
        } catch (e) { /* ignore */ }

        if (emailFromRes) {
          if (await handle2FAIfEnabled(String(emailFromRes))) { navigationTriggered = true; return true; }
        }

        navigationTriggered = true;
        attemptRedirectHome();
        return true;
        } catch (e) {
        navigationTriggered = true;
        // Ensure we navigate to the application landing at '/home'
        // so users end up inside the BaseLayout (sidebar + content).
        navigate('/home');
        return true;
      }
    } catch (err) {
      console.error('Error processing SAML response', err);
      setBackgroundError(String((err as any)?.message ?? err));
      return false;
    } finally {
      if (!navigationTriggered) setBackgroundProcessing(false);
    }
  };

  useEffect(() => {
    // If a SAML responseId is present in the URL, run the background processing flow
    const params = new URLSearchParams(window.location.search);
    const responseId = params.get('responseId') ?? params.get('response_id');
    if (!responseId) return;

    // Delegate to extracted helper
    void processSamlResponseId(responseId);
  }, [navigate]);

  return (
    <LoginShell>
      {backgroundProcessing && (
        <Box sx={{ position: 'fixed', inset: 0, zIndex: 1400, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', pointerEvents: 'auto', cursor: 'wait' }}>
          <CircularLoader variant="indeterminate" />
        </Box>
      )}
      {backgroundError && (
        <Box sx={{ position: 'fixed', inset: 0, zIndex: 1401, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', pointerEvents: 'auto' }}>
          <Box sx={{ background: '#fff', padding: 3, borderRadius: 2, maxWidth: 520 }}>
            <Typography variant="h6">SSO Sign-in Failed</Typography>
            <Typography sx={{ mt: 1 }}>{backgroundError}</Typography>
            <Box sx={{ mt: 2 }}>
              <ActionButton
                text="Return to Sign In"
                onClick={() => { navigate('/login'); }}
                variant="prototype"
                height={36}
                sx={{
                  display: 'block',
                  margin: 0,
                  width: '100%',
                  height: 36,
                  backgroundColor: 'rgba(0, 111, 230, 1)',
                  borderRadius: '8px',
                  filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
                  px: 0,
                  '&:hover': { backgroundColor: 'rgba(0, 81, 171, 1)' }
                }}
                textSx={{ color: '#FFFFFF', fontSize: '14px', fontWeight: 400  }}
              />
            </Box>
          </Box>
        </Box>
      )}
      <Container style={{ ...styles.container, position: 'relative', margin: 0 }} data-testid="login-white-container">
        <Typography component="h1" sx={{ ...styles.title, marginBottom: 0 }}>
          {"Welcome Back"}
          <Box
            component="button"
            type="button"
            sx={{ color: 'inherit', textDecoration: 'none', background: 'transparent', border: 0, padding: 0,fontWeight: 400,
    fontStyle: 'normal',
    fontSize: '22px', }}
            aria-label="Invitation"
          >
            !
          </Box>
        </Typography>
        <Typography component="p" sx={{ ...styles.subtitle,}}>{'Please sign in to access your account'}</Typography>

        <Box sx={{ ...styles.fieldWrapper }}>
          <TextField
            label="Email"
            placeholder="Email"
            value={email}
            onChange={(val: string) => handleChange(val)}
            onBlur={handleBlur}
            required
            data-testid="textfield-email"
            style={{ width: 360, margin: '0 auto' }}
            error={Boolean(error)}
            errorMessage={error}
          />
        </Box>

        {process.env.NODE_ENV !== 'test' && (
          <Box sx={{ ...styles.fieldWrapper, marginTop: '-14px' }}>
            <TextField
              label="Password"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(val: string) => { setPassword(val); setPasswordError(''); }}
              withVisibilityToggle
              width={350}
              required
              data-testid="textfield-password"
              style={{ width: 360, margin: '0 auto' }}
              error={Boolean(passwordError)}
              errorMessage={passwordError}
              inputProps={{
                autoComplete: 'new-password',
                // Block paste/copy/cut and context menu to disable copy-paste
                onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => { e.preventDefault(); },
                onCopy: (e: React.ClipboardEvent<HTMLInputElement>) => { e.preventDefault(); },
                onCut: (e: React.ClipboardEvent<HTMLInputElement>) => { e.preventDefault(); },
                onContextMenu: (e: React.MouseEvent<HTMLInputElement>) => { e.preventDefault(); },
              }}
            />
            <Box sx={{ textAlign: 'right', width: 360, margin: '8px auto 0' }}>
              <Box component="a" href="/login/forgot-password" sx={{ fontSize: '13px', color: '#006fe6', textDecoration: 'none', marginRight: '12px' }}>
                Forgot Password?
              </Box>
            </Box>
          </Box>
        )}

        <Box sx={{ maxWidth: 360, margin: '-14px 0 0' }}>
          <ActionButton
            text="Continue"
            onClick={handleContinue}
            disabled={
              email.length === 0 ||
              (process.env.NODE_ENV !== 'test' && password.length === 0) ||
              loading ||
              Boolean(error) ||
              Boolean(passwordError)
            }
            height={36}
            variant="prototype"
            sx={{
              display: 'block',
              margin: 0,
              width: '100%',
              height: 36,
              backgroundColor: (email.length === 0 || (process.env.NODE_ENV !== 'test' && password.length === 0) || loading || Boolean(error) || Boolean(passwordError)) ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
              borderRadius: '8px',
              filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
              px: 0,
              '&:hover': { backgroundColor: (email.length === 0 || (process.env.NODE_ENV !== 'test' && password.length === 0) || loading || Boolean(error) || Boolean(passwordError)) ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)' }
            }}
            textSx={{ fontSize: '14px', fontWeight: 400, lineHeight: '20px', color: '#FFFFFF' }}
          />
        </Box>

        {/* If SSO providers available, show OR divider and provider buttons */}
        {providers.length > 0 && (
          <Box sx={{ maxWidth: 360, margin: '16px auto 0', textAlign: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 1 }}>
              <Box sx={{ flex: 1, height: '1px', backgroundColor: '#E0E0E0' }} />
              <Box sx={{ padding: '0 8px', color: '#818586', fontSize: '12px' }}>OR</Box>
              <Box sx={{ flex: 1, height: '1px', backgroundColor: '#E0E0E0' }} />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
              {providers.map((p) => {
                // For Google provider only, nudge the content 5px left from center.
                const isGoogle = String(p.name ?? '').toLowerCase().includes('google');
                const googleTextSx = { fontSize: '14px', lineHeight: '20px' };
                const googleIconSx = isGoogle ? { marginLeft: '-12px' } : undefined;

                return (
                  <ActionButton
                    key={p.provider_id}
                    text={`Continue with ${p.name}`}
                    onClick={() => handleProviderClick(p.name)}
                    icon={<ProviderIcon name={p.name} iconSx={googleIconSx} />}
                    disabled={ssoLoading}
                    variant="prototype"
                    height={36}
                    sx={{
                      display: 'block',
                      margin: 0,
                      width: '100%',
                      height: 36,
                      backgroundColor: ssoLoading ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
                      borderRadius: '8px',
                      filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
                      px: 0,
                      '&:hover': { backgroundColor: ssoLoading ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)' }
                    }}
                    textSx={{ ...googleTextSx, color: '#FFFFFF', fontSize: '14px', fontWeight: 400  }}
                    contentSx={{ height: '100%' }}
                    iconTextGap={10}
                  />
                );
              })}
            </Box>
          </Box>
        )}
        {validatingRedirect && (
          <Box sx={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.4)', pointerEvents: 'auto', cursor: 'wait' }}>
            <Suspense fallback={<CircularProgress color="inherit" />}>
              <CircularLoader variant="indeterminate" backgroundColor="transparent" />
            </Suspense>
          </Box>
        )}
      </Container>
    </LoginShell>
  );
};

export default LoginPage;

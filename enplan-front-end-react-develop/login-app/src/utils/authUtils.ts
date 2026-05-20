import resolveAdminHost from './resolveAdminHost';

export const normalizeStoredEncrypted = (val: unknown) => {
  let stored: unknown = val ?? null;
  if (typeof stored === 'string') {
    stored = stored.trim();
    const s = stored as string;
    if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
      return s.substring(1, s.length - 1);
    }
    return s;
  }
  return stored;
};

export const redirectToAdmin = (navigate?: (path: string) => void) => {
  const adminHost = resolveAdminHost();
  // Use '/home' as the admin landing because the host app routes the
  // main application UI under '/home' to avoid colliding with the
  // LoginHost which is mounted at '/'.
  const target = adminHost ? adminHost.replace(/\/admin\/?$/, '/home') : '/home';
  try {
    window.location.href = target;
  } catch (navErr) {
    // best-effort fallbacks
    // eslint-disable-next-line no-console
    console.error('Failed to redirect to admin host', navErr);
    try {
      // fallback to '/home' as the in-browser location
      window.location.href = '/home';
    } catch (e) {
      // final fallback: use the provided navigate function to go to '/home'
      if (navigate) navigate('/home');
    }
  }
};

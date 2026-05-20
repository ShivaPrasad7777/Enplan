import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ssoService from '../services/ssoProviderService';

export default function SsoCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        await (ssoService as any).handleSsoRedirect();

        const safeSetLocalAuth = () => {
          try {
            localStorage.setItem('isAuthenticated', 'true');
          } catch (e) {
            // ignore localStorage errors
          }
        };

        const safeDispatchLoginEvent = () => {
          try {
            // debug log
            // eslint-disable-next-line no-console
            console.info('SsoCallback: dispatching login-success event and posting messages to parent/opener/top');
            window.dispatchEvent(new Event('login-success'));
          } catch (e) {
            // ignore
          }
        };

        const computeAdminOrigin = (): string => {
          const adminRemote = (process.env.REACT_APP_ADMIN_API_URL as string) || (process.env.REACT_APP_ADMIN_APP_URL as string) || '';
          let adminOrigin = 'https://localhost:3000';
          if (!adminRemote) return adminOrigin;
          try {
            const url = new URL(adminRemote);
            adminOrigin = `${url.protocol}//${url.hostname}${url.port ? ':' + url.port : ''}`;
          } catch (e) {
            // ignore and use fallback
          }
          return adminOrigin;
        };

        const safePostTo = (target: Window | null, msg: any, origin: string) => {
          try {
            if (!target) return;
            // Some windows may be closed
            // @ts-ignore closed exists on Window
            if ((target as any).closed) return;
            try {
              target.postMessage(msg, origin);
            } catch (e) {
              // ignore
            }
          } catch (e) {
            // ignore
          }
        };

        // perform post-login side effects
        safeSetLocalAuth();
        safeDispatchLoginEvent();

        const adminOrigin = computeAdminOrigin();
        const postOrigin = window.location?.origin || adminOrigin || '*';

        const msg = { type: 'login-success' };
        safePostTo(window.opener, msg, postOrigin);
        // post to parent only when embedded
        if (window.parent && window.parent !== window) safePostTo(window.parent, msg, postOrigin);
        safePostTo(window.top, msg, postOrigin);

        // Redirect top-level to admin root (/) ; fallback to internal navigate to '/'
        try {
          (window.top as Window).location.href = `${adminOrigin}/`;
        } catch (e) {
          try {
            navigate('/');
          } catch (err) {
            // ignore
          }
        }
      } catch (err: any) {
        console.error('SSO callback failed', err);
        setError(err?.message ?? 'SSO callback failed');
      }
    })();
  }, [navigate]);

  if (error) return <div>SSO sign-in failed: {error}</div>;
  return <div>Completing sign-in...</div>;
}

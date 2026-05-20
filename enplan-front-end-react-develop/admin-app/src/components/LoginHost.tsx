import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, useNavigate } from 'react-router-dom';

// Module Federation runtime helpers
declare const __webpack_init_sharing__: any;
declare const __webpack_share_scopes__: any;

async function loadRemoteEntry(remoteUrl: string, scope: string) {
  if ((window as any)[scope]) return;
  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = remoteUrl;
    script.type = 'text/javascript';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load remote entry: ${remoteUrl}`));
    document.head.appendChild(script);
  });
}

async function loadRemoteModule(possibleScopes: string[], exposed: string): Promise<any> {
  const remoteUrl = (process.env.REACT_APP_LOGIN_APP_URL as string) || 'https://localhost:2998/remoteEntry.js';

  for (const scope of possibleScopes) {
    try {
      if (!(window as any)[scope]) {
        await loadRemoteEntry(remoteUrl, scope);
      }

      await __webpack_init_sharing__('default');
      const container = (window as any)[scope];
      if (!container) throw new Error(`Container ${scope} not found on window after loading remoteEntry`);
      // eslint-disable-next-line no-console
      console.info(`LoginHost: found container on window: ${scope}`, !!container);
      await container.init(__webpack_share_scopes__.default);
      const factory = await container.get(exposed);
      // Log factory result shape
      // eslint-disable-next-line no-console
      console.info('LoginHost: obtained factory for', exposed, 'from', scope, factory);
      const Module = factory();
      // eslint-disable-next-line no-console
      console.info('LoginHost: factory() result shape', Module);
      // Expose remote origin for icon resolution when embedded
      try {
        const u = new URL(remoteUrl);
        (window as any).__REMOTE_LOGIN_ORIGIN = `${u.origin}`;
      } catch (e) {
        // ignore
      }
      return Module;
    } catch (err) {
      // try next scope
      // eslint-disable-next-line no-console
      console.warn(`Failed to load remote module ${exposed} from scope ${scope}:`, err);
    }
  }

  throw new Error(`Unable to load remote module ${exposed} from any scopes: ${possibleScopes.join(',')}`);
}

// Try common container name variants for the login microfrontend
// Normalize the loaded module so React.lazy always receives an object
// with a `default` export pointing to the component.
// We will mount the remote in a separate React root so it can render
// its own BrowserRouter and absolute routes without nesting into the
// host's router context.

// Simple error boundary to surface rendering errors from the remote
class RemoteErrorBoundary extends React.Component<any, { hasError: boolean; error?: any }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, info: any) {
    // eslint-disable-next-line no-console
    console.error('LoginHost: remote render error', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24 }}>
          <h3>Login failed to render</h3>
          <pre>{String(this.state.error)}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

const LoginHost: React.FC = () => {
  const navigate = useNavigate();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<ReactDOM.Root | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const handleLoginSuccess = () => {
      // debug
      // eslint-disable-next-line no-console
      console.info('LoginHost: handleLoginSuccess invoked');
      // Redirect to application landing at '/home' because the admin router
      // now mounts the main app UI under '/home' to avoid clashing with the
      // LoginHost which is mounted at '/'.
      navigate('/home');
    };

    // Listen for a custom window event dispatched by the Login microfrontend
    window.addEventListener('login-success', handleLoginSuccess as EventListener);
    // Also listen for postMessage from popup/parent windows
    const messageHandler = (ev: MessageEvent) => {
      try {
        // debug
        // eslint-disable-next-line no-console
        console.info('LoginHost: message received', ev?.data);
        if (ev?.data?.type === 'login-success') {
          // eslint-disable-next-line no-console
          console.info('LoginHost: message indicates login-success, invoking handler');
          handleLoginSuccess();
        }
      } catch (e) {
        // ignore
      }
    };
    window.addEventListener('message', messageHandler as EventListener);

    // Fallback: watch localStorage flag 'isAuthenticated'
    const interval = setInterval(() => {
      try {
        const v = localStorage.getItem('isAuthenticated');
        if (v === 'true') {
          clearInterval(interval);
          // Use '/home' to land in the application layout (sidebar + content)
          // instead of the login root, which now stays reserved for the LoginHost.
          navigate('/home');
        }
      } catch (e) {
        // ignore
      }
    }, 500);

    // When mounted, load the remote module and mount it into its own React root
    (async () => {
      try {
        const Module = await loadRemoteModule(['loginApp', 'login-app', 'login'], './LoginApp');
        // eslint-disable-next-line no-console
        console.info('LoginHost: loaded remote module shape', Module);
        const Component = Module?.default ?? Module;

        if (!mounted) return;

        // create a container div inside our mountRef (rendered below)
        if (!mountRef.current) return;
        const container = mountRef.current;

        // Create a separate React root to render the remote app in isolation
        rootRef.current = ReactDOM.createRoot(container);

        // Render the remote, wrapped with BrowserRouter so absolute routes work
        rootRef.current.render(
          <React.StrictMode>
            <BrowserRouter>
              <RemoteErrorBoundary>
                <Component />
              </RemoteErrorBoundary>
            </BrowserRouter>
          </React.StrictMode>
        );
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error('LoginHost: failed to load and mount remote', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      window.removeEventListener('login-success', handleLoginSuccess as EventListener);
      window.removeEventListener('message', messageHandler as EventListener);
      clearInterval(interval);
      if (rootRef.current) {
        try {
          rootRef.current.unmount();
        } catch (e) {
          // ignore
        }
        rootRef.current = null;
      }
    };
  }, [navigate]);


  // Render a placeholder container for the remote to mount into.
  // Keep this element inside the host layout so the Admin/Public layout remains intact.
  return (
    <div style={{ minHeight: 200 }}>
      {loading && <div />}
      <div ref={mountRef} />
    </div>
  );
};

export default LoginHost;

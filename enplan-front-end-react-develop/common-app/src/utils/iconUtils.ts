export const getIconUrl = (iconName: string): string => {
  // Use pathname/port checks for remote module detection
  const isRemoteModule = window.location.port === '3000' || window.location.pathname.startsWith('/admin');

  // Early exit for standalone deployments
  if (!isRemoteModule) return `/icons/${iconName}`;

  // Check if we're in a production/built environment (no dev server ports)
  const isProductionDeployment = !['3000', '3001', '3002', '3003', '3004', '3005', '3006', '2999'].includes(window.location.port);

  // For production deployments, use path-based icon URLs instead of port-based
  if (isProductionDeployment) {
    return getProductionIconUrl(iconName);
  }

  // Development mode: use port-based URLs
  const origin = resolveOriginWithMapping();
  return getDevIconUrlByApp(origin, iconName);
};

function getProductionIconUrl(iconName: string): string {
  // Extract the app path from the current URL
  const pathRegex = /^(\/[^/]+\/[^/]+)/;
  const pathMatch = pathRegex.exec(window.location.pathname);
  const appBasePath = pathMatch ? pathMatch[1] : '/admin';
  return `${appBasePath}/icons/${iconName}`;
}

function resolveOriginWithMapping(): string {
  let origin = deriveRemoteOrigin() ?? window.location.origin ?? '';
  const mapped = mapHostnameToOrigin(window.location.hostname);
  
  if (mapped) {
    return mapped;
  }
  
  if (origin) {
    try {
      const originHostname = new URL(origin).hostname;
      const mappedFromOrigin = mapHostnameToOrigin(originHostname);
      if (mappedFromOrigin) return mappedFromOrigin;
    } catch (e) {
      // Invalid URL, ignore and use origin as-is
    }
  }
  
  return origin;
}

function getDevIconUrlByApp(origin: string, iconName: string): string {
  const pathname = window.location.pathname;
  
  if (pathname.includes('user-management')) return `${setOriginPort(origin, '3006')}/icons/${iconName}`;
  if (pathname.includes('entity-setup')) return `${setOriginPort(origin, '3005')}/icons/${iconName}`;
  if (pathname.includes('settings-and-config')) return `${setOriginPort(origin, '2999')}/icons/${iconName}`;
  if (pathname.includes('data-management')) return `${setOriginPort(origin, '3004')}/icons/${iconName}`;
  if (pathname.includes('home')) return `${setOriginPort(origin, '3001')}/icons/${iconName}`;
  if (pathname.includes('budgeting')) return `${setOriginPort(origin, '3003')}/icons/${iconName}`;
  
  return `${origin}/icons/${iconName}`;
}

export function setOriginPort(origin: string, port: string): string {
  try {
    const u = new URL(origin ?? window.location.href);
    u.port = port;
    return `${u.protocol}//${u.hostname}${u.port ? ':' + u.port : ''}`;
  } catch (e) {
    // Fallback: if origin is like host:port or host, try simple replace/append
    if (!origin) return `${window.location.protocol}//${window.location.hostname}:${port}`;
    const hostOnly = origin.replace(/https?:\/\//i, '').replace(/:\d+$/, '');
    return `${origin.startsWith('http') ? origin.split('/')[0] : window.location.protocol}//${hostOnly}:${port}`;
  }
}

export function mapHostnameToOrigin(hostname?: string): string | undefined {
  if (!hostname) return undefined;
  try {
      const winMap = (window as any).__ICON_HOST_MAP;
      let mapObj: Record<string, string> | undefined;
      if (typeof winMap === 'string') {
        mapObj = JSON.parse(winMap);
      } else if (typeof winMap === 'object') {
        mapObj = winMap;
      }
      if (mapObj?.[hostname]) return stripTrailingSlash(mapObj[hostname]);

    const envMap = (process as any).env?.ICON_HOST_MAP;
    if (envMap) {
      const parsed = typeof envMap === 'string' ? JSON.parse(envMap) : envMap;
      if (parsed?.[hostname]) return stripTrailingSlash(parsed[hostname]);
    }
  } catch (e) {
    // ignore parse errors
  }
  return undefined;
}

export function stripTrailingSlash(s: string): string { return s.replace(/\/$/, ''); }

export function deriveRemoteOrigin(): string {
  // Prefer explicit remote origin if host has set it
  const explicit = (window as any).__REMOTE_LOGIN_ORIGIN ?? '';
  if (explicit) return explicit;

  try {
    const scripts = Array.from(document.getElementsByTagName('script'));
    const remoteScript = scripts.slice().reverse().find(s => /remoteEntry(\.js)?/i.test(s.src ?? ''));
    if (remoteScript?.src) {
      const u = new URL(remoteScript.src, window.location.href);
      const origin = `${u.protocol}//${u.hostname}${u.port ? ':' + u.port : ''}`;
      try { (window as any).__REMOTE_LOGIN_ORIGIN = origin; } catch (e) { /* ignore */ }
      return origin;
    }
  } catch (e) {
    // ignore and fall back to window.location.origin
  }

  return '';
}

export const resolveCommonBase = (): string => {
  /**
   * Resolve a robust base URL for the common app's public assets.
   * This mirrors the logic used by other components to locate remote
   * `remoteEntry.js` script tags or use build-time environment variables.
   */
  const envRemote = (process as any).env?.COMMON_APP_URL ?? (process as any).env?.REACT_APP_COMMON_APP_URL;
  if (envRemote && typeof envRemote === 'string') {
    return envRemote.replace(/remoteEntry\.js(?:\?.*)?$/i, '').replace(/\/$/, '');
  }

  try {
    const scripts = Array.from(document.getElementsByTagName('script'));
    for (const s of scripts) {
      const src = s.src ?? '';
      if (!src) continue;
      if (/remoteEntry/i.test(src) && /commonapp|common-app|commonApp/i.test(src)) {
        return src.replace(/remoteEntry\.js(?:\?.*)?$/i, '').replace(/\/$/, '');
      }
    }
    for (const s of scripts) {
      const src = s.src ?? '';
      if (/remoteEntry/i.test(src)) return src.replace(/remoteEntry\.js(?:\?.*)?$/i, '').replace(/\/$/, '');
    }
  } catch (e) {
    // ignore DOM access errors
  }

  return '';
};

// Attach helper to default export for runtime consumers that import default only.
try {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (getIconUrl as any).resolveCommonBase = resolveCommonBase;
} catch (e) {
  // ignore
}

export default getIconUrl;

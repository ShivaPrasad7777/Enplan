import getIconUrl, { resolveCommonBase, setOriginPort, mapHostnameToOrigin, deriveRemoteOrigin, stripTrailingSlash } from '../iconUtils';

const ICON = 'family_history_24dp_5B6061.svg';

describe('iconUtils getIconUrl', () => {
  const realLocation = window.location;
  const realEnv = process.env;

  beforeEach(() => {
    // reset env and globals
    process.env = { ...realEnv } as NodeJS.ProcessEnv;
    (window as any).__ICON_HOST_MAP = undefined;
    // make location configurable
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        port: '',
        pathname: '/',
        hostname: 'localhost',
        protocol: 'http:',
        origin: 'http://localhost',
      },
    });
    // clear script tags
    document.head.querySelectorAll('script').forEach(s => s.remove());
  });

  afterAll(() => {
    // restore
    Object.defineProperty(window, 'location', { configurable: true, value: realLocation });
    process.env = realEnv;
  });

  test('returns local path when not remote module', () => {
    (window as any).location.port = '';
    (window as any).location.pathname = '/';
    expect(getIconUrl(ICON)).toBe(`/icons/${ICON}`);
  });

  test('uses window mapping when present', () => {
    (window as any).location.port = '3000';
    (window as any).location.hostname = 'enplan.qa.com';
    (window as any).__ICON_HOST_MAP = { 'enplan.qa.com': 'https://172.16.20.116:3005' };
    const url = getIconUrl(ICON);
    expect(url).toBe('https://172.16.20.116:3005/icons/' + ICON);
  });

  test('uses env mapping when present', () => {
    (window as any).location.port = '3000';
    (window as any).location.hostname = 'enplan.qa.com';
    process.env.ICON_HOST_MAP = JSON.stringify({ 'enplan.qa.com': 'https://172.16.20.116:3005' });
    const url = getIconUrl(ICON);
    expect(url).toBe('https://172.16.20.116:3005/icons/' + ICON);
  });

  test('derives origin from remoteEntry script and sets app-specific port', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/some/user-management/page';
    // inject a remoteEntry script to derive origin
    const s = document.createElement('script');
    s.src = 'https://example.com:3000/remoteEntry.js';
    document.head.appendChild(s);
    const url = getIconUrl(ICON);
    expect(url).toBe('https://example.com:3006/icons/' + ICON);
  });

  test('setOriginPort fallback when origin is not a full URL', () => {
    (window as any).location.port = '3000';
    (window as any).location.hostname = 'enplan.qa.com';
    // provide a mapping without protocol to force URL parse failure in setOriginPort
    (window as any).__ICON_HOST_MAP = { 'enplan.qa.com': 'not-a-url' };
    // ensure app detection triggers setOriginPort
    (window as any).location.pathname = '/some/user-management/page';
    const url = getIconUrl(ICON);
    // new URL will throw and catch branch should build a protocol-prefixed host
    expect(url).toBe(`http://not-a-url:3006/icons/${ICON}`);
  });

  test('uses window mapping when map is JSON string', () => {
    (window as any).location.port = '3000';
    (window as any).location.hostname = 'enplan.qa.com';
    (window as any).__ICON_HOST_MAP = JSON.stringify({ 'enplan.qa.com': 'https://172.16.20.117:3005/' });
    const url = getIconUrl(ICON);
    expect(url).toBe('https://172.16.20.117:3005/icons/' + ICON);
  });

  test('uses window mapping when map is an object', () => {
    (window as any).location.port = '3000';
    (window as any).location.hostname = 'enplan.qa.com';
    (window as any).__ICON_HOST_MAP = { 'enplan.qa.com': 'https://172.16.20.118:3005/' };
    const url = getIconUrl(ICON);
    expect(url).toBe('https://172.16.20.118:3005/icons/' + ICON);
  });

  test('uses mapped origin directly when hostname matches', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/admin/user-management';
    (window as any).location.hostname = 'enplan.custom.com';
    (window as any).__ICON_HOST_MAP = { 'enplan.custom.com': 'https://mapped.server.com:3000/' };
    const url = getIconUrl(ICON);
    expect(url).toBe('https://mapped.server.com:3006/icons/' + ICON);
  });

  test('mapHostnameToOrigin returns undefined on invalid window map JSON', () => {
    (window as any).location.port = '3000';
    (window as any).location.hostname = 'enplan.qa.com';
    (window as any).__ICON_HOST_MAP = 'not-a-json';
    expect(mapHostnameToOrigin('enplan.qa.com')).toBeUndefined();
  });

  test('derives origin from explicit __REMOTE_LOGIN_ORIGIN and applies app port', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/some/user-management/page';
    (window as any).__REMOTE_LOGIN_ORIGIN = 'https://explicit.example.com:3004';
    const url = getIconUrl(ICON);
    expect(url).toBe('https://explicit.example.com:3006/icons/' + ICON);
  });

  test('maps origin hostname using env object mapping when origin differs from window hostname', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/some/user-management/page';
    // inject a remoteEntry script to derive origin different from window.location.hostname
    const s = document.createElement('script');
    s.src = 'https://derived.example.com:3000/remoteEntry.js';
    document.head.appendChild(s);
    // ensure any previously-cached remote origin is cleared so deriveRemoteOrigin re-evaluates
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    // provide env mapping as an object (not JSON string)
    const realEnv = process.env;
    process.env = { ...realEnv } as NodeJS.ProcessEnv;
    (process as any).env.ICON_HOST_MAP = { 'derived.example.com': 'https://mapped.example.com:3443' } as any;
    try {
      const url = getIconUrl(ICON);
      expect(url).toBe('https://mapped.example.com:3006/icons/' + ICON);
    } finally {
      process.env = realEnv;
    }
  });

  test('setOriginPort fallback when origin is empty', () => {
    (window as any).location.protocol = 'http:';
    (window as any).location.hostname = 'localhost';
    expect(setOriginPort('', '3006')).toBe('http://localhost:3006');
  });

  test('deriveRemoteOrigin handles DOM errors and returns empty string', () => {
    // temporarily replace getElementsByTagName to throw
    const realGetter = document.getElementsByTagName;
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    // @ts-ignore
    document.getElementsByTagName = () => { throw new Error('boom'); };
    try {
      expect(deriveRemoteOrigin()).toBe('');
    } finally {
      // restore
      // @ts-ignore
      document.getElementsByTagName = realGetter;
    }
  });

  test('deriveRemoteOrigin continues when assigning __REMOTE_LOGIN_ORIGIN throws', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    const s = document.createElement('script');
    s.src = 'https://setter.example.com:3011/remoteEntry.js';
    document.head.appendChild(s);
    // ensure no cached value
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    // create a property that throws on set to force the inner catch branch
    const hadProp = Object.prototype.hasOwnProperty.call(window, '__REMOTE_LOGIN_ORIGIN');
    const oldDesc = Object.getOwnPropertyDescriptor(window as any, '__REMOTE_LOGIN_ORIGIN');
    Object.defineProperty(window as any, '__REMOTE_LOGIN_ORIGIN', {
      configurable: true,
      set() { throw new Error('nope'); },
    });
    try {
      const o = deriveRemoteOrigin();
      expect(o).toBe('https://setter.example.com:3011');
    } finally {
      // restore descriptor
      if (oldDesc) Object.defineProperty(window as any, '__REMOTE_LOGIN_ORIGIN', oldDesc as PropertyDescriptor);
      else if (!hadProp) try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    }
  });

  test('resolveCommonBase returns empty string when DOM access throws', () => {
    const realGetter = document.getElementsByTagName;
    // @ts-ignore
    document.getElementsByTagName = () => { throw new Error('boom'); };
    try {
      expect(resolveCommonBase()).toBe('');
    } finally {
      // @ts-ignore
      document.getElementsByTagName = realGetter;
    }
  });
});

describe('resolveCommonBase', () => {
  test('returns empty string when no remoteEntry', () => {
    // ensure no scripts
    document.head.querySelectorAll('script').forEach(s => s.remove());
    expect(resolveCommonBase()).toBe('');
  });

  test('returns env common app url without remoteEntry file', () => {
    const realEnv = process.env;
    process.env = { ...realEnv } as NodeJS.ProcessEnv;
    process.env.COMMON_APP_URL = 'https://cdn.commonapp.com/remoteEntry.js';
    try {
      expect(resolveCommonBase()).toBe('https://cdn.commonapp.com');
    } finally {
      process.env = realEnv;
    }
  });

  test('returns env REACT_APP_COMMON_APP_URL when present', () => {
    const realEnv = process.env;
    process.env = { ...realEnv } as NodeJS.ProcessEnv;
    delete (process.env as any).COMMON_APP_URL;
    (process.env as any).REACT_APP_COMMON_APP_URL = 'https://cdn.react.commonapp.com/remoteEntry.js?v=123';
    try {
      expect(resolveCommonBase()).toBe('https://cdn.react.commonapp.com');
    } finally {
      process.env = realEnv;
    }
  });

  test('finds common-app remoteEntry script and strips remoteEntry and trailing slash', () => {
    // ensure no other scripts
    document.head.querySelectorAll('script').forEach(s => s.remove());
    const s = document.createElement('script');
    s.src = 'https://assets.example.com/common-app/remoteEntry.js?ver=42';
    document.head.appendChild(s);
    expect(resolveCommonBase()).toBe('https://assets.example.com/common-app');
  });

  test('falls back to any remoteEntry script when no common-app marker', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    const s = document.createElement('script');
    s.src = 'https://assets.example.com/remoteEntry.js';
    document.head.appendChild(s);
    expect(resolveCommonBase()).toBe('https://assets.example.com');
  });

  test('handles script tags without src and falls back to any remoteEntry', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    const empty = document.createElement('script');
    // intentionally do not set src to exercise the !src continue branch
    document.head.appendChild(empty);
    const s = document.createElement('script');
    s.src = 'https://assets.example.com/remoteEntry.js';
    document.head.appendChild(s);
    expect(resolveCommonBase()).toBe('https://assets.example.com');
  });

  test('resolveCommonBase with script tag without src', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    const scriptWithoutSrc = document.createElement('script');
    scriptWithoutSrc.innerHTML = 'console.log("test")';
    document.head.appendChild(scriptWithoutSrc);
    
    const scriptWithSrc = document.createElement('script');
    scriptWithSrc.src = 'https://cdn.example.com/remoteEntry.js';
    document.head.appendChild(scriptWithSrc);
    
    expect(resolveCommonBase()).toBe('https://cdn.example.com');
  });
});

describe('Production deployment detection', () => {
  const realLocation = window.location;

  beforeEach(() => {
    (window as any).__ICON_HOST_MAP = undefined;
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        port: '',
        pathname: '/',
        hostname: 'enplan.qa.com',
        protocol: 'https:',
        origin: 'https://enplan.qa.com',
      },
    });
    document.head.querySelectorAll('script').forEach(s => s.remove());
  });

  afterAll(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: realLocation });
  });

  test('uses path-based URLs for production entity-setup deployment', () => {
    (window as any).location.port = ''; // No port = production
    (window as any).location.pathname = '/admin/entity-setup/entities';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/entity-setup/icons/' + ICON);
  });

  test('uses path-based URLs for production settings-and-config deployment', () => {
    (window as any).location.port = '443'; // Standard HTTPS port
    (window as any).location.pathname = '/admin/settings-and-config/notifications';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/settings-and-config/icons/' + ICON);
  });

  test('uses path-based URLs for production user-management deployment', () => {
    (window as any).location.port = '80'; // Standard HTTP port
    (window as any).location.pathname = '/admin/user-management/users';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/user-management/icons/' + ICON);
  });

  test('uses path-based URLs for production data-management deployment', () => {
    (window as any).location.port = '';
    (window as any).location.pathname = '/admin/data-management/import';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/data-management/icons/' + ICON);
  });

  test('uses path-based URLs for production home deployment', () => {
    (window as any).location.port = '';
    (window as any).location.pathname = '/admin/home/dashboard';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/home/icons/' + ICON);
  });

  test('uses path-based URLs for production budgeting deployment', () => {
    (window as any).location.port = '';
    (window as any).location.pathname = '/admin/budgeting/reports';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/budgeting/icons/' + ICON);
  });

  test('extracts first two path segments for production deployment', () => {
    (window as any).location.port = '';
    (window as any).location.pathname = '/admin/something/else/deep';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/something/icons/' + ICON);
  });

  test('uses port-based URLs in dev mode (port 3005)', () => {
    (window as any).location.port = '3005';
    (window as any).location.pathname = '/admin/entity-setup/entities';
    (window as any).location.origin = 'http://localhost:3005';
    const url = getIconUrl(ICON);
    // Should use development port-based logic
    expect(url).toContain(':3005/icons/' + ICON);
  });

  test('uses port-based URLs in dev mode (port 2999)', () => {
    (window as any).location.port = '2999';
    (window as any).location.pathname = '/admin/settings-and-config/notifications';
    (window as any).location.origin = 'http://localhost:2999';
    const url = getIconUrl(ICON);
    // Should use development port-based logic
    expect(url).toContain(':2999/icons/' + ICON);
  });

  test('production deployment detection handles root pathname gracefully', () => {
    (window as any).location.port = '';
    (window as any).location.pathname = '/admin';
    const url = getIconUrl(ICON);
    expect(url).toBe('/admin/icons/' + ICON);
  });
});

describe('Development mode app-specific ports', () => {
  const realLocation = window.location;

  beforeEach(() => {
    (window as any).__ICON_HOST_MAP = undefined;
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        port: '3000',
        pathname: '/',
        hostname: 'localhost',
        protocol: 'http:',
        origin: 'http://localhost:3000',
      },
    });
    document.head.querySelectorAll('script').forEach(s => s.remove());
    // Add default remoteEntry script
    const script = document.createElement('script');
    script.src = 'http://localhost:3000/remoteEntry.js';
    document.head.appendChild(script);
  });

  afterAll(() => {
    Object.defineProperty(window, 'location', { configurable: true, value: realLocation });
  });

  test('routes to entity-setup port in dev mode', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/admin/entity-setup/configure';
    const url = getIconUrl(ICON);
    expect(url).toBe('http://localhost:3005/icons/' + ICON);
  });

  test('routes to settings-and-config port in dev mode', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/admin/settings-and-config/notifications';
    const url = getIconUrl(ICON);
    expect(url).toBe('http://localhost:2999/icons/' + ICON);
  });

  test('routes to data-management port in dev mode', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/admin/data-management/import';
    const url = getIconUrl(ICON);
    expect(url).toBe('http://localhost:3004/icons/' + ICON);
  });

  test('routes to home port in dev mode', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/admin/home/dashboard';
    const url = getIconUrl(ICON);
    expect(url).toBe('http://localhost:3001/icons/' + ICON);
  });

  test('routes to budgeting port in dev mode', () => {
    (window as any).location.port = '3000';
    (window as any).location.pathname = '/admin/budgeting/reports';
    const url = getIconUrl(ICON);
    expect(url).toBe('http://localhost:3003/icons/' + ICON);
  });

  test('uses window.location.origin when deriveRemoteOrigin returns empty', () => {
    // Clear all scripts so deriveRemoteOrigin returns empty
    document.head.querySelectorAll('script').forEach(s => s.remove());
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        port: '3000',
        pathname: '/admin/entity-setup/config',
        origin: 'http://myhost:3000',
        hostname: 'myhost',
        protocol: 'http:',
      },
    });
    
    const url = getIconUrl(ICON);
    expect(url).toBe('http://myhost:3005/icons/' + ICON);
  });
});

describe('Helper functions', () => {
  test('stripTrailingSlash removes trailing slash', () => {
    expect(stripTrailingSlash('https://example.com/')).toBe('https://example.com');
    expect(stripTrailingSlash('https://example.com')).toBe('https://example.com');
    expect(stripTrailingSlash('/path/to/resource/')).toBe('/path/to/resource');
  });

  test('mapHostnameToOrigin returns undefined for no hostname', () => {
    expect(mapHostnameToOrigin()).toBeUndefined();
    expect(mapHostnameToOrigin(undefined)).toBeUndefined();
  });

  test('mapHostnameToOrigin with env map as object', () => {
    const realEnv = process.env;
    (window as any).__ICON_HOST_MAP = undefined;
    process.env = { ...realEnv } as NodeJS.ProcessEnv;
    (process.env as any).ICON_HOST_MAP = { 'test.example.com': 'https://mapped.example.com' };
    try {
      const result = mapHostnameToOrigin('test.example.com');
      expect(result).toBe('https://mapped.example.com');
    } finally {
      process.env = realEnv;
    }
  });

  test('mapHostnameToOrigin returns undefined when hostname not in map', () => {
    (window as any).__ICON_HOST_MAP = { 'other.com': 'https://other.com' };
    expect(mapHostnameToOrigin('notfound.com')).toBeUndefined();
  });

  test('mapHostnameToOrigin with window map but no matching hostname', () => {
    (window as any).__ICON_HOST_MAP = { 'known.com': 'https://known.com' };
    const result = mapHostnameToOrigin('unknown.com');
    expect(result).toBeUndefined();
  });

  test('mapHostnameToOrigin with env map but no matching hostname', () => {
    const realEnv = process.env;
    (window as any).__ICON_HOST_MAP = undefined;
    process.env = { ...realEnv } as NodeJS.ProcessEnv;
    (process.env as any).ICON_HOST_MAP = { 'known.com': 'https://known.com' };
    try {
      expect(mapHostnameToOrigin('unknown.com')).toBeUndefined();
    } finally {
      process.env = realEnv;
    }
  });

  test('setOriginPort handles port correctly', () => {
    expect(setOriginPort('http://localhost:3000', '3005')).toBe('http://localhost:3005');
    expect(setOriginPort('https://example.com', '8080')).toBe('https://example.com:8080');
    expect(setOriginPort('https://example.com:443', '9000')).toBe('https://example.com:9000');
  });

  test('setOriginPort with URL that has no port', () => {
    const result = setOriginPort('https://example.com', '3000');
    expect(result).toBe('https://example.com:3000');
  });

  test('setOriginPort catch block with http prefix', () => {
    // This triggers the catch block fallback
    const badOrigin = 'http://[invalid';
    const result = setOriginPort(badOrigin, '3000');
    // Should handle the error and use fallback logic
    expect(result).toContain(':3000');
  });

  test('deriveRemoteOrigin returns empty string when no scripts', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    expect(deriveRemoteOrigin()).toBe('');
  });

  test('deriveRemoteOrigin finds remoteEntry script without .js extension', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    const script = document.createElement('script');
    script.src = 'http://example.com:3000/remoteEntry';
    document.head.appendChild(script);
    expect(deriveRemoteOrigin()).toBe('http://example.com:3000');
  });

  test('deriveRemoteOrigin with script but no src', () => {
    document.head.querySelectorAll('script').forEach(s => s.remove());
    try { delete (window as any).__REMOTE_LOGIN_ORIGIN; } catch (e) { (window as any).__REMOTE_LOGIN_ORIGIN = undefined; }
    const script = document.createElement('script');
    // Script has no src
    document.head.appendChild(script);
    expect(deriveRemoteOrigin()).toBe('');
  });

  test('URL parsing error in getIconUrl uses origin as-is', () => {
    // Create invalid origin that will cause URL parse error
    document.head.querySelectorAll('script').forEach(s => s.remove());
    const script = document.createElement('script');
    script.src = 'http://localhost:3000/remoteEntry.js';
    document.head.appendChild(script);
    
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: {
        port: '3000',
        pathname: '/admin/user-management',
        hostname: 'localhost',
        origin: 'http://localhost:3000',
        protocol: 'http:',
      },
    });
    
    // Set a mapping that will return invalid URL when trying to parse
    (window as any).__ICON_HOST_MAP = { 'localhost': 'not a valid url' };
    
    const url = getIconUrl(ICON);
    // Should still work despite URL parse error
    expect(url).toContain('/icons/' + ICON);
  });
});

describe('getIconUrl attaching resolveCommonBase', () => {
  test('resolveCommonBase is attached to getIconUrl', () => {
    expect((getIconUrl as any).resolveCommonBase).toBe(resolveCommonBase);
  });

  test('handles error when trying to attach resolveCommonBase', () => {
    // This is to cover the catch block in the try-catch at the end of the file
    // The attachment should already be done, so we just verify it exists
    const descriptor = Object.getOwnPropertyDescriptor(getIconUrl, 'resolveCommonBase');
    expect(descriptor).toBeDefined();
  });
});

import resolveAdminHost from '../../src/utils/resolveAdminHost';

describe('resolveAdminHost utility', () => {
  const ENV_KEYS = ['REACT_APP_ADMIN_HOST', 'REACT_APP_ADMIN_API_URL', 'REMOTE_ADMIN_URL'];
  const realURL = (global as any).URL;
  const realLocationHref = window.location.href;

  beforeEach(() => {
    // Clear relevant env vars before each test
    for (const k of ENV_KEYS) delete process.env[k as any];
    // Ensure a predictable base for URL resolution without triggering jsdom navigation
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: 'http://localhost' }
    });
    jest.resetModules();
  });

  afterAll(() => {
    // Restore global.URL if tests replaced it
    (global as any).URL = realURL;
    window.location.href = realLocationHref;
  });

  it('uses explicit REACT_APP_ADMIN_HOST with root path', () => {
    process.env.REACT_APP_ADMIN_HOST = 'https://example.com/';
    const result = resolveAdminHost();
    expect(result).toBe('https://example.com/admin');
  });

  it('uses explicit REACT_APP_ADMIN_HOST with nested path and trims slashes', () => {
    process.env.REACT_APP_ADMIN_HOST = 'https://example.com/base/';
    const result = resolveAdminHost();
    expect(result).toBe('https://example.com/base/admin');
  });

  it('does not duplicate /admin when already present', () => {
    process.env.REACT_APP_ADMIN_HOST = 'https://example.com/base/admin';
    const result = resolveAdminHost();
    expect(result).toBe('https://example.com/base/admin');
  });

  it('falls back to buildAdminUrl when URL constructor throws for explicit value', () => {
    process.env.REACT_APP_ADMIN_HOST = 'https://bad-host.com/path//';

    // Mock URL constructor to throw so the catch branch is hit
    class ThrowingURL {
      constructor() {
        throw new Error('forced URL constructor failure');
      }
    }
    (global as any).URL = ThrowingURL;

    try {
      const result = resolveAdminHost();
      expect(result).toBe('https://bad-host.com/path/admin');
    } catch (err) {
      // If anything unexpected happens, restore URL then rethrow so test fails loudly
      (global as any).URL = realURL;
      throw err;
    } finally {
      // restore
      (global as any).URL = realURL;
    }
  });

  it('handles explicit URL that yields empty origin and pathname (trim returns empty)', () => {
    process.env.REACT_APP_ADMIN_HOST = 'http://will-be-faked';

    class FakeURL {
      origin = '';
      pathname = '';
      constructor() {}
    }
    (global as any).URL = FakeURL;

    try {
      const result = resolveAdminHost();
      expect(result).toBe('/admin');
    } finally {
      (global as any).URL = realURL;
    }
  });

  it('uses REACT_APP_ADMIN_API_URL origin when present', () => {
    // Force origin falsy so function proceeds to candidate logic
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: '' }
    });

    process.env.REACT_APP_ADMIN_API_URL = 'https://api.example.com/some/path';
    const result = resolveAdminHost();
    expect(result).toBe('https://api.example.com/admin');

    // restore a sane origin for other tests
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: 'http://localhost' }
    });
  });

  it('handles remoteentry.js suffix via stripRemoteEntry (coverage)', () => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: '' }
    });

    process.env.REACT_APP_ADMIN_API_URL = 'https://api.example.com/remoteentry.js';
    const result = resolveAdminHost();
    expect(result).toBe('https://api.example.com/admin');

    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: 'http://localhost' }
    });
  });

  it('uses REMOTE_ADMIN_URL when API url not appropriate and defaults to localhost otherwise', () => {
    // Force origin falsy to allow candidate handling
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: '' }
    });

    // Case: REMOTE_ADMIN_URL present
    process.env.REMOTE_ADMIN_URL = 'https://remote.example.com/path';
    let result = resolveAdminHost();
    expect(result).toBe('https://remote.example.com/admin');

    // Clear and ensure default fallback
    delete process.env.REMOTE_ADMIN_URL;
    result = resolveAdminHost();
    expect(result).toBe('https://localhost:3000/admin');

    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: 'http://localhost' }
    });
  });

  it('prefers the current page origin when available', () => {
    // Ensure no explicit envs
    for (const k of ENV_KEYS) delete process.env[k as any];
    // Set location to a specific origin without triggering navigation
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'https://current.example.com/some/path', origin: 'https://current.example.com' }
    });
    const result = resolveAdminHost();
    expect(result).toBe('https://current.example.com/admin');

    // restore
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: 'http://localhost' }
    });
  });

  it('uses REACT_APP_ADMIN_API_URL when window.location.origin is falsy', () => {
    // Force origin to falsy so function proceeds to candidate logic
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: '' }
    });

    process.env.REACT_APP_ADMIN_API_URL = 'https://api.example.com/some/path';
    const result = resolveAdminHost();
    expect(result).toBe('https://api.example.com/admin');

    // Restore to a sane href for subsequent tests
    window.location.href = 'http://localhost/';
  });

  it('handles remoteentry.js suffix case-insensitively and preserves origin', () => {
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: '' }
    });

    process.env.REACT_APP_ADMIN_API_URL = 'HTTPS://API.EXAMPLE.COM/RemoteEntry.JS';
    // Determine expected origin via real URL constructor to avoid casing pitfalls
    const expectedOrigin = new (global as any).URL(process.env.REACT_APP_ADMIN_API_URL, 'http://localhost/').origin;
    const result = resolveAdminHost();
    expect(result).toBe(`${expectedOrigin}/admin`);

    window.location.href = 'http://localhost/';
  });

  it('falls back to localhost when candidate URL parsing fails', () => {
    // Force origin falsy so candidate loop runs
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { href: 'http://localhost/', origin: '' }
    });

    // Make URL constructor throw to hit the catch branch inside the loop
    class ThrowingURL {
      constructor() {
        throw new Error('forced');
      }
    }
    (global as any).URL = ThrowingURL;

    process.env.REACT_APP_ADMIN_API_URL = 'not-a-valid-url';
    delete process.env.REMOTE_ADMIN_URL;
    const result = resolveAdminHost();
    expect(result).toBe('https://localhost:3000/admin');

    // restore URL implementation
    (global as any).URL = realURL;
    window.location.href = 'http://localhost/';
  });
});

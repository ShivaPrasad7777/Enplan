import resolveAdminHost from '../../src/utils/resolveAdminHost';
import { normalizeStoredEncrypted, redirectToAdmin } from '../../src/utils/authUtils';

jest.mock('../../src/utils/resolveAdminHost', () => ({ __esModule: true, default: jest.fn() }));

const mockedResolveAdminHost = resolveAdminHost as unknown as jest.MockedFunction<() => string | null | undefined>;

describe('authUtils', () => {
  const originalLocation = window.location;

  afterEach(() => {
    mockedResolveAdminHost.mockReset();
    // restore original location
    Object.defineProperty(window, 'location', { value: originalLocation, writable: true });
    jest.restoreAllMocks();
  });

  describe('normalizeStoredEncrypted', () => {
    it('returns null for undefined and null inputs', () => {
      expect(normalizeStoredEncrypted(undefined)).toBeNull();
      expect(normalizeStoredEncrypted(null)).toBeNull();
    });

    it('trims strings and strips surrounding single quotes', () => {
      expect(normalizeStoredEncrypted("'abc' ")).toBe('abc');
      expect(normalizeStoredEncrypted("  'x'  ")).toBe('x');
    });

    it('trims strings and strips surrounding double quotes', () => {
      expect(normalizeStoredEncrypted('"hello"')).toBe('hello');
    });

    it('returns trimmed string when no surrounding quotes', () => {
      expect(normalizeStoredEncrypted('  plain  ')).toBe('plain');
      expect(normalizeStoredEncrypted('')).toBe('');
    });

    it('returns non-strings unchanged', () => {
      expect(normalizeStoredEncrypted(123)).toBe(123);
      const obj = { a: 1 };
      expect(normalizeStoredEncrypted(obj)).toBe(obj);
    });
  });

  describe('redirectToAdmin', () => {
    function setWindowLocationStub(setter?: (value: string) => void) {
      const loc: any = {};
      Object.defineProperty(loc, 'href', {
        configurable: true,
        get() {
          return this._href || '';
        },
        set(v: string) {
          if (setter) setter(v);
          this._href = v;
        },
      });
      Object.defineProperty(window, 'location', { value: loc, writable: true });
      return loc;
    }

    it('sets window.location.href to resolved admin host replaced with /home', () => {
      mockedResolveAdminHost.mockReturnValue('https://example.com/admin');
      const loc = setWindowLocationStub();
      redirectToAdmin();
      expect(loc.href).toBe('https://example.com/home');
    });

    it('handles resolved host with trailing slash /admin/', () => {
      mockedResolveAdminHost.mockReturnValue('https://example.com/admin/');
      const loc = setWindowLocationStub();
      redirectToAdmin();
      expect(loc.href).toBe('https://example.com/home');
    });

    it('falls back to /home when resolveAdminHost is falsy', () => {
      mockedResolveAdminHost.mockReturnValue(undefined);
      const loc = setWindowLocationStub();
      redirectToAdmin();
      expect(loc.href).toBe('/home');
    });

    it('when direct assignment throws twice, uses provided navigate fallback', () => {
      mockedResolveAdminHost.mockReturnValue('https://example.com/admin');
      // First assignment throws, second assignment throws -> navigate called
      let assignCount = 0;
      const throwingSetter = () => {
        assignCount += 1;
        throw new Error('assignment failed');
      };
      // stub location so that setting href triggers throwingSetter
      const loc: any = {};
      Object.defineProperty(loc, 'href', {
        configurable: true,
        get() {
          return this._href || '';
        },
        set() {
          throwingSetter();
        },
      });
      Object.defineProperty(window, 'location', { value: loc, writable: true });

      const navigate = jest.fn();
      redirectToAdmin(navigate);
      expect(navigate).toHaveBeenCalledWith('/home');
      expect(assignCount).toBeGreaterThanOrEqual(2);
    });
  });
});

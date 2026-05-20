import { getCsrf, setCsrf, readCookie, readCsrfFromHeaders, CSRF_COOKIE_NAME, CSRF_HEADER_NAME } from '../../src/http/csrf';

describe('csrf helpers', () => {
  beforeEach(() => {
    setCsrf(null);
    // ensure document.cookie writable for tests
    (global as any).document = (global as any).document || {};
    Object.defineProperty(document, 'cookie', { writable: true, value: '' });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('getCsrf/setCsrf cache behavior', () => {
    expect(getCsrf()).toBeNull();
    setCsrf('abc');
    expect(getCsrf()).toBe('abc');
    setCsrf(null);
    expect(getCsrf()).toBeNull();
  });

  test('readCookie returns cookie value when present', () => {
    document.cookie = `${CSRF_COOKIE_NAME}=the-token; other=1`;
    expect(readCookie(CSRF_COOKIE_NAME)).toBe('the-token');
    expect(readCookie('other')).toBe('1');
  });

  test('readCsrfFromHeaders reads configured header and x-csrf-token', () => {
    const h1 = { [CSRF_HEADER_NAME]: 'from-header' } as any;
    expect(readCsrfFromHeaders(h1)).toBe('from-header');

    const h2 = { 'x-csrf-token': 'from-x' } as any;
    expect(readCsrfFromHeaders(h2)).toBe('from-x');

    expect(readCsrfFromHeaders(undefined)).toBeNull();
  });

  test('setCsrf logs when value provided and not when null', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    setCsrf('log-me');
    expect(spy).toHaveBeenCalledWith('CSRF cached: ', 'log-me');
    spy.mockClear();
    setCsrf(null);
    expect(spy).not.toHaveBeenCalled();
  });


  test('readCookie returns null on exception from document.cookie getter', () => {
    // simulate decodeURIComponent throwing by using malformed percent-encoding
    document.cookie = `${CSRF_COOKIE_NAME}=%E0`;
    expect(readCookie(CSRF_COOKIE_NAME)).toBeNull();
  });

  test('readCookie decodes encoded values and skips empty segments', () => {
    document.cookie = `; ; ${CSRF_COOKIE_NAME}=enc%20value; empty=; other=2`;
    expect(readCookie(CSRF_COOKIE_NAME)).toBe('enc value');
  });

  test('readCsrfFromHeaders is case-insensitive and prefers configured header', () => {
    const headers = { 'request-token': 'lower', 'x-csrf-token': 'xval' } as any;
    expect(readCsrfFromHeaders(headers)).toBe('lower');
    const headers2 = { 'X-CSRF-TOKEN': 'upper-x' } as any;
    expect(readCsrfFromHeaders(headers2)).toBe('upper-x');
  });

  it('reads cookie value by name', () => {
    document.cookie = `${CSRF_COOKIE_NAME}=cookie-token; path=/`;
    expect(readCookie(CSRF_COOKIE_NAME)).toBe('cookie-token');
  });

  it('sets and gets csrf in memory', () => {
    expect(getCsrf()).toBeNull();
    setCsrf('abc');
    expect(getCsrf()).toBe('abc');
    
  });

  test('readCookie returns null when document is undefined', () => {
    // remove document to simulate non-browser environment
    (global as any).document = undefined;
    expect(readCookie(CSRF_COOKIE_NAME)).toBeNull();
  });

  test('readCsrfFromHeaders returns null when header values are empty', () => {
    const headers = { [CSRF_HEADER_NAME]: '', 'x-csrf-token': '' } as any;
    expect(readCsrfFromHeaders(headers)).toBeNull();
  });

  test('readCsrfFromHeaders reads x-request-token header', () => {
    const headers = { 'x-request-token': 'xr-token' } as any;
    expect(readCsrfFromHeaders(headers)).toBe('xr-token');
  });

  test('readCsrfFromHeaders parses x-upstream-set-cookie and decodes token', () => {
    const upstream = '__Secure-Request-Token=tok%20val; Path=/; HttpOnly';
    const headers = { 'x-upstream-set-cookie': upstream } as any;
    expect(readCsrfFromHeaders(headers)).toBe('tok val');
  });

  test('readCsrfFromHeaders returns null when x-upstream-set-cookie has no token', () => {
    const headers = { 'x-upstream-set-cookie': 'OTHER=1; Path=/' } as any;
    expect(readCsrfFromHeaders(headers)).toBeNull();
  });

  test('readCookie handles values containing multiple equals signs', () => {
    document.cookie = `m=part1=part2=part3; another=1`;
    expect(readCookie('m')).toBe('part1=part2=part3');
  });

  test('readCookie returns null when cookie name not present', () => {
    document.cookie = `a=1; b=2`;
    expect(readCookie('nope')).toBeNull();
  });

  test('readCsrfFromHeaders returns null when upstream token decode throws', () => {
    const upstream = '__Secure-Request-Token=%E0; Path=/';
    const headers = { 'x-upstream-set-cookie': upstream } as any;
    expect(readCsrfFromHeaders(headers)).toBeNull();
  });
});

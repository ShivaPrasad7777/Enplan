import '@testing-library/jest-dom';

describe('saveHelpers', () => {
  const ORIGINAL_ENV = process.env.REACT_APP_DATA_API_URL;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  afterEach(() => {
    // restore env var precisely
    if (ORIGINAL_ENV === undefined) {
      delete process.env.REACT_APP_DATA_API_URL;
    } else {
      process.env.REACT_APP_DATA_API_URL = ORIGINAL_ENV as string;
    }
  });

  test('exports SAVE_API_PATH constant', async () => {
    const mod = await import('../../src/services/saveHelpers');
    expect(mod.SAVE_API_PATH).toBe('/api/v1/data/Data/SaveData');
  });

  test('getSaveEndpoint uses default when env var undefined', async () => {
    delete process.env.REACT_APP_DATA_API_URL;
    const { getSaveEndpoint, SAVE_API_PATH } = await import('../../src/services/saveHelpers');
    const endpoint = getSaveEndpoint();
    expect(endpoint).toBe(`https://172.16.20.116:50005${SAVE_API_PATH}`);
  });

  test('getSaveEndpoint respects provided env without trailing slash', async () => {
    process.env.REACT_APP_DATA_API_URL = 'https://example.com';
    const { getSaveEndpoint, SAVE_API_PATH } = await import('../../src/services/saveHelpers');
    expect(getSaveEndpoint()).toBe(`https://example.com${SAVE_API_PATH}`);
  });

  test('getSaveEndpoint trims trailing slash from env url', async () => {
    process.env.REACT_APP_DATA_API_URL = 'https://example.com/';
    const { getSaveEndpoint, SAVE_API_PATH } = await import('../../src/services/saveHelpers');
    expect(getSaveEndpoint()).toBe(`https://example.com${SAVE_API_PATH}`);
  });

  test('getSaveEndpoint with empty string env returns just SAVE_API_PATH prefix', async () => {
    process.env.REACT_APP_DATA_API_URL = '';
    const { getSaveEndpoint, SAVE_API_PATH } = await import('../../src/services/saveHelpers');
    expect(getSaveEndpoint()).toBe(`${SAVE_API_PATH}`);
  });

  test('escapeSingleQuotes returns same string when no single quotes present', async () => {
    const { escapeSingleQuotes } = await import('../../src/services/saveHelpers');
    const s = 'plain text';
    expect(escapeSingleQuotes(s)).toBe(s);
  });

  test('escapeSingleQuotes doubles single quotes correctly', async () => {
    const { escapeSingleQuotes } = await import('../../src/services/saveHelpers');
    expect(escapeSingleQuotes("O'Connor")).toBe("O''Connor");
    expect(escapeSingleQuotes("a'b'c")).toBe("a''b''c");
    expect(escapeSingleQuotes("''")).toBe("''''");
  });

  test('quoteString returns NULL for null/undefined', async () => {
    const { quoteString } = await import('../../src/services/saveHelpers');
    expect(quoteString(null)).toBe('NULL');
    expect(quoteString(undefined)).toBe('NULL');
  });

  test('quoteString wraps and escapes values correctly', async () => {
    const { quoteString } = await import('../../src/services/saveHelpers');
    expect(quoteString('abc')).toBe("'abc'");
    expect(quoteString("a'b")).toBe("'a''b'");
    expect(quoteString('')).toBe("''");
    // non-string input should be stringified
    expect(quoteString((123 as any))).toBe("'123'");
  });
});

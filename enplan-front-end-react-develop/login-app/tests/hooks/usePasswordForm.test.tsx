import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';

jest.mock('react-router-dom', () => ({
  useLocation: jest.fn(),
}));

import usePasswordForm from '../../src/hooks/usePasswordForm';
import { useLocation } from 'react-router-dom';

const mockedUseLocation = useLocation as jest.MockedFunction<typeof useLocation>;

function TestComponent() {
  const {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    submitting,
    setSubmitting,
    emailFromUrl,
    confirmError,
    passwordValid,
  } = usePasswordForm();

  return (
    <div>
      <div data-testid="email">{emailFromUrl}</div>
      <div data-testid="passwordValid">{String(passwordValid)}</div>
      <div data-testid="password">{password}</div>
      <div data-testid="confirmPassword">{confirmPassword}</div>
      <div data-testid="confirmError">{String(confirmError)}</div>
      <div data-testid="submitting">{String(submitting)}</div>

      <button onClick={() => setPassword('secret')} data-testid="set-password-secret">
        set-password-secret
      </button>
      <button onClick={() => setPassword('Abcdef1!')} data-testid="set-password-valid">
        set-password-valid
      </button>
      <button onClick={() => setPassword('abcdefg1!')} data-testid="set-password-no-uppercase">
        set-password-no-uppercase
      </button>
      <button onClick={() => setPassword('Abcdefgh!')} data-testid="set-password-no-digit">
        set-password-no-digit
      </button>
      <button onClick={() => setPassword('Abcdefg1')} data-testid="set-password-no-special">
        set-password-no-special
      </button>
      <button onClick={() => setPassword('Ab1!')} data-testid="set-password-too-short">
        set-password-too-short
      </button>
      <button onClick={() => setConfirmPassword('other')} data-testid="set-confirm-other">
        set-confirm-other
      </button>
      <button onClick={() => setConfirmPassword('secret')} data-testid="set-confirm-secret">
        set-confirm-secret
      </button>
      <button onClick={() => setSubmitting(true)} data-testid="set-submitting-true">
        set-submitting-true
      </button>
      <button onClick={() => setSubmitting(false)} data-testid="set-submitting-false">
        set-submitting-false
      </button>
    </div>
  );
}

describe('usePasswordForm hook (rendered)', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('parses email from valid search params', () => {
    mockedUseLocation.mockReturnValue({ search: '?email=test%40example.com' } as any);

    render(<TestComponent />);

    expect(screen.getByTestId('email').textContent).toBe('test@example.com');
    expect(screen.getByTestId('password').textContent).toBe('');
    expect(screen.getByTestId('confirmPassword').textContent).toBe('');
    expect(screen.getByTestId('submitting').textContent).toBe('false');
    expect(screen.getByTestId('confirmError').textContent).toBe('false');
  });

  it('returns empty email when no email param present', () => {
    mockedUseLocation.mockReturnValue({ search: '?foo=bar' } as any);

    render(<TestComponent />);

    expect(screen.getByTestId('email').textContent).toBe('');
  });

  it('handles malformed search by returning empty email (catch branch)', () => {
    const badSearch: any = {};
    Object.defineProperty(badSearch, 'toString', {
      get() {
        throw new Error('malformed');
      },
    });

    mockedUseLocation.mockReturnValue({ search: badSearch } as any);

    render(<TestComponent />);

    expect(screen.getByTestId('email').textContent).toBe('');
  });

  it('sets password and confirmPassword and computes confirmError correctly', () => {
    mockedUseLocation.mockReturnValue({ search: '' } as any);

    render(<TestComponent />);

    act(() => {
      fireEvent.click(screen.getByTestId('set-password-secret'));
    });
    expect(screen.getByTestId('password').textContent).toBe('secret');
    expect(screen.getByTestId('confirmError').textContent).toBe('false');

    act(() => {
      fireEvent.click(screen.getByTestId('set-confirm-other'));
    });
    expect(screen.getByTestId('confirmPassword').textContent).toBe('other');
    expect(screen.getByTestId('confirmError').textContent).toBe('true');

    act(() => {
      fireEvent.click(screen.getByTestId('set-confirm-secret'));
    });
    expect(screen.getByTestId('confirmPassword').textContent).toBe('secret');
    expect(screen.getByTestId('confirmError').textContent).toBe('false');
  });

  it('toggles submitting state via setter', () => {
    mockedUseLocation.mockReturnValue({ search: '' } as any);

    render(<TestComponent />);

    act(() => {
      fireEvent.click(screen.getByTestId('set-submitting-true'));
    });
    expect(screen.getByTestId('submitting').textContent).toBe('true');

    act(() => {
      fireEvent.click(screen.getByTestId('set-submitting-false'));
    });
    expect(screen.getByTestId('submitting').textContent).toBe('false');
  });

  it('validates password rules (length, uppercase, digit, special)', () => {
    mockedUseLocation.mockReturnValue({ search: '' } as any);

    render(<TestComponent />);

    // valid password: length>=8, has uppercase, digit, special
    act(() => {
      fireEvent.click(screen.getByTestId('set-password-valid'));
    });
    expect(screen.getByTestId('password').textContent).toBe('Abcdef1!');
    expect(screen.getByTestId('passwordValid').textContent).toBe('true');

    // missing uppercase
    act(() => {
      fireEvent.click(screen.getByTestId('set-password-no-uppercase'));
    });
    expect(screen.getByTestId('password').textContent).toBe('abcdefg1!');
    expect(screen.getByTestId('passwordValid').textContent).toBe('false');

    // missing digit
    act(() => {
      fireEvent.click(screen.getByTestId('set-password-no-digit'));
    });
    expect(screen.getByTestId('password').textContent).toBe('Abcdefgh!');
    expect(screen.getByTestId('passwordValid').textContent).toBe('false');

    // missing special character
    act(() => {
      fireEvent.click(screen.getByTestId('set-password-no-special'));
    });
    expect(screen.getByTestId('password').textContent).toBe('Abcdefg1');
    expect(screen.getByTestId('passwordValid').textContent).toBe('false');

    // too short
    act(() => {
      fireEvent.click(screen.getByTestId('set-password-too-short'));
    });
    expect(screen.getByTestId('password').textContent).toBe('Ab1!');
    expect(screen.getByTestId('passwordValid').textContent).toBe('false');
  });
});

/* ---------- Tests for settingsAndConfig-app saveServiceUtils.ts ---------- */

jest.mock('axios');
const axios = require('axios');

import * as saveUtils from '../../../settingsAndConfig-app/src/utils/saveServiceUtils';

describe('saveServiceUtils functions', () => {
  const realEnv = process.env;
  let consoleLogSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...realEnv };
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = realEnv;
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('escapeSingleQuotes and quoteString handle values and nulls', () => {
    expect(saveUtils.escapeSingleQuotes("noquotes")).toBe('noquotes');
    expect(saveUtils.escapeSingleQuotes("o'ne"))
      .toBe("o''ne");

    expect(saveUtils.quoteString(undefined)).toBe('NULL');
    expect(saveUtils.quoteString(null)).toBe('NULL');
    expect(saveUtils.quoteString("a'b")).toBe("'a''b'");
  });

  it('formatTimestampFromDate and formatDateToTimestamp produce expected format', () => {
    const ts = '2025-01-02T03:04:05.678Z';
    const formatted = saveUtils.formatTimestampFromDate(ts);
    expect(formatted).toBe("'2025-01-02 03:04:05'");

    const formatted2 = saveUtils.formatDateToTimestamp(ts);
    expect(formatted2).toBe("'2025-01-02 03:04:05'");
  });

  it('formatTimestampForJson returns ISO without ms and Z', () => {
    const fakeIso = '2025-01-02T03:04:05.678Z';
    const orig = Date.prototype.toISOString;
    Date.prototype.toISOString = () => fakeIso;
    try {
      const out = saveUtils.formatTimestampForJson();
      expect(out).toBe('2025-01-02T03:04:05');
    } finally {
      Date.prototype.toISOString = orig;
    }
  });

  it('quoteJSON returns quoted JSON or NULL on stringify error', () => {
    expect(saveUtils.quoteJSON({ a: 1 })).toBe("'{\"a\":1}'" );

    const circular: any = {};
    circular.self = circular;
    const out = saveUtils.quoteJSON(circular);
    expect(out).toBe('NULL');
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('getSaveEndpoint and getQueryEndpoint use env vars and default', () => {
    delete process.env.REACT_APP_DATA_API_URL;
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    expect(saveUtils.getSaveEndpoint()).toContain('http://localhost:8099');

    process.env.REACT_APP_DATA_API_URL = 'http://data.example';
    expect(saveUtils.getSaveEndpoint()).toContain('http://data.example');
    expect(saveUtils.getQueryEndpoint()).toContain('http://data.example');

    delete process.env.REACT_APP_DATA_API_URL;
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://settings.example';
    expect(saveUtils.getSaveEndpoint()).toContain('http://settings.example');
  });

  it('buildCsvFromColumns and createSaveApiBody work as expected', () => {
    const cols = [
      { name: 'a', include: true, value: '1' },
      { name: 'b', include: false, value: '2' },
      { name: 'c', include: true, value: '3' },
    ];
    const csv = saveUtils.buildCsvFromColumns(cols as any);
    expect(csv.headers).toBe('a|c');
    expect(csv.row).toBe('1|3');

    const body = saveUtils.createSaveApiBody(csv.headers, csv.row, 'mytable', 'uid');
    expect(body.tableName).toBe('mytable');
    expect(body.csvData[0]).toBe('a|c');
  });

  it('buildInitialCsvColumns handles ops and errors', () => {
    const ncols = saveUtils.buildInitialCsvColumns('n');
    expect(ncols[0].value).toBe('n');

    const ucols = saveUtils.buildInitialCsvColumns('u', '123', 'ID');
    expect(ucols[1].value).toBe('123');
    expect(ucols[1].name).toBe('ID');

    expect(() => saveUtils.buildInitialCsvColumns('u')).toThrow('id is required');
  });

  it('log helpers call console appropriately', () => {
    saveUtils.logCsvData('h', 'r', { x: 1 });
    expect(consoleLogSpy).toHaveBeenCalled();

    saveUtils.logOperationStart('save', { a: 1 });
    expect(consoleLogSpy).toHaveBeenCalled();

    saveUtils.logOperationEnd(5);
    expect(consoleLogSpy).toHaveBeenCalled();

    saveUtils.logSaveSuccess('T', 5, { extra: true });
    expect(consoleLogSpy).toHaveBeenCalled();
  });

  describe('makeSaveApiCall behavior', () => {
    it('returns data on success status Ok', async () => {
      axios.post.mockResolvedValue({ data: { status: 'Ok', result: 1 } });
      const res = await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Save');
      expect(res.result).toBe(1);
    });

    it('throws when response status is Error', async () => {
      axios.post.mockResolvedValue({ data: { status: 'Error', message: 'boom' } });
      try {
        await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Save');
        throw new Error('expected to throw');
      } catch (e: any) {
        expect(e.responseData).toBeDefined();
        expect(e.responseData.message).toBe('boom');
        expect(e.originalError).toBeUndefined();
      }
    });

    it('extracts message from error.response.data string', async () => {
      const err: any = new Error('Network Error');
      err.response = { data: 'server fail', status: 500 };
      axios.post.mockRejectedValue(err);
      try {
        await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Op');
        throw new Error('expected to throw');
      } catch (e: any) {
        expect(e.responseData).toBe('server fail');
        expect(e.status).toBe(500);
        expect(e.originalError).toBe(err);
      }
    });

    it('extracts message from error.response.data.message', async () => {
      const err: any = new Error('Network Error');
      err.response = { data: { message: 'inner' }, status: 400 };
      axios.post.mockRejectedValue(err);
      try {
        await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Op');
        throw new Error('expected to throw');
      } catch (e: any) {
        expect(e.responseData).toEqual({ message: 'inner' });
        expect(e.status).toBe(400);
      }
    });

    it('extracts message from error.response.data.error', async () => {
      const err: any = new Error('Network Error');
      err.response = { data: { error: 'errval' }, status: 400 };
      axios.post.mockRejectedValue(err);
      try {
        await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Op');
        throw new Error('expected to throw');
      } catch (e: any) {
        expect(e.responseData).toEqual({ error: 'errval' });
        expect(e.status).toBe(400);
      }
    });

    it('extracts message from error.message when no response', async () => {
      const err: any = new Error('network');
      axios.post.mockRejectedValue(err);
      try {
        await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Op');
        throw new Error('expected to throw');
      } catch (e: any) {
        expect(e.message).toContain('network');
        expect(e.originalError).toBe(err);
      }
    });

    it('falls back to default message when nothing present', async () => {
      axios.post.mockRejectedValue({});
      try {
        await saveUtils.makeSaveApiCall({ tableName: 't', csvData: [], hasHeaders: true }, 'Op');
        throw new Error('expected to throw');
      } catch (e: any) {
        expect(e.message).toContain('Error saving data.');
      }
    });
  });
});


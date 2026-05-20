/* eslint-disable @typescript-eslint/no-var-requires */
// Mocks must be declared before importing the module under test
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((s: string) => `"${s}"`),
}));

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers: string, row: string, table: string, idField: string) => ({ headers, row, table, idField })),
  makeSaveApiCall: jest.fn(async (body: any, desc: string) => ({ body, desc, ok: true })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

import { buildTwoFactorAuthConfigCsv, saveTwoFactorAuthConfig } from '../../src/services/twoFactorAuthConfigSaveService';
import { quoteString } from '../../src/utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logOperationStart,
  logCsvData,
  logOperationEnd,
  logSaveSuccess,
} from '../../src/services/serviceUtils';

describe('twoFactorAuthConfigSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('build CSV for new operation with numeric strings', () => {
    const form = {
      authentication_method: 'SMS',
      retry_limit: '5',
      otp_expiry_time: '60',
    } as any;

    const { headers, row } = buildTwoFactorAuthConfigCsv(form, 'n');

    expect(headers).toBe('_ops|id|authentication_method|retry_limit|otp_expiry_time');
    expect(row).toBe('n||"SMS"|5|60');

    expect((quoteString as jest.Mock).mock.calls.length).toBe(1);
    expect(logOperationStart).toHaveBeenCalledWith('BUILD TWO FACTOR AUTH CONFIG CSV', expect.objectContaining({ Operation: 'n' }));
    expect(logCsvData).toHaveBeenCalledWith(headers, row);
    expect(logOperationEnd).toHaveBeenCalledWith(24);
  });

  test('build CSV handles non-numeric and empty values', () => {
    const form = {
      authentication_method: '',
      retry_limit: 'abc',
      otp_expiry_time: '',
    } as any;

    const { headers, row } = buildTwoFactorAuthConfigCsv(form, 'n');

    expect(headers).toBe('_ops|id|authentication_method|retry_limit|otp_expiry_time');
    // authentication_method is falsy => 'NULL', retry_limit non-numeric => 'NULL', otp_expiry_time empty => default 0
    expect(row).toBe('n||NULL|NULL|0');
    // quoteString should NOT be called because authentication_method was falsy
    expect((quoteString as jest.Mock).mock.calls.length).toBe(0);
  });

  test('build CSV for update operation includes id and numeric forms', () => {
    const form = {
      id: 42,
      authentication_method: 'Email',
      retry_limit: 2,
      otp_expiry_time: '30',
    } as any;

    const { headers, row } = buildTwoFactorAuthConfigCsv(form, 'u');

    expect(headers).toBe('_ops|id|authentication_method|retry_limit|otp_expiry_time');
    expect(row).toBe('u|42|"Email"|2|30');
  });

  test('update/delete without id throws error', () => {
    const formNoId = {
      authentication_method: 'Email',
    } as any;

    expect(() => buildTwoFactorAuthConfigCsv(formNoId, 'u')).toThrow('id is required for update/delete operations');
    expect(() => buildTwoFactorAuthConfigCsv(formNoId, 'd')).toThrow('id is required for update/delete operations');
  });

  test('build CSV for delete operation with id', () => {
    const form = { id: 7, authentication_method: 'Authenticator App' } as any;

    const { headers, row } = buildTwoFactorAuthConfigCsv(form, 'd');
    expect(headers).toBe('_ops|id|authentication_method|retry_limit|otp_expiry_time');
    // missing numeric fields -> retry_limit NULL, otp_expiry_time default 0
    expect(row).toBe('d|7|"Authenticator App"|NULL|0');
  });

  test('handles zero and numeric edge cases correctly', () => {
    const form = { authentication_method: 'ZeroTest', retry_limit: 0, otp_expiry_time: 0 } as any;
    const { headers, row } = buildTwoFactorAuthConfigCsv(form, 'n');
    expect(headers).toBe('_ops|id|authentication_method|retry_limit|otp_expiry_time');
    expect(row).toBe('n||"ZeroTest"|0|0');
  });

  test('parseOptionalIntegerOrNull and Default handle NaN and non-numeric values', () => {
    // retry_limit NaN (number) => NULL
    const formA = { authentication_method: 'A', retry_limit: NaN, otp_expiry_time: 'abc' } as any;
    const resA = buildTwoFactorAuthConfigCsv(formA, 'n');
    expect(resA.row).toBe('n||"A"|NULL|0');

    // otp_expiry_time NaN (number) => default 0
    const formB = { authentication_method: 'B', retry_limit: 'abc', otp_expiry_time: NaN } as any;
    const resB = buildTwoFactorAuthConfigCsv(formB, 'n');
    expect(resB.row).toBe('n||"B"|NULL|0');
  });

  test('saveTwoFactorAuthConfig works for update operation with id', async () => {
    const form = { id: 99, authentication_method: 'Email', retry_limit: '3' } as any;
    const result = await saveTwoFactorAuthConfig(form, 'u');

    // createSaveApiBody called once for the update
    expect(createSaveApiBody).toHaveBeenCalledTimes(1);
    const callArgs = (createSaveApiBody as jest.Mock).mock.calls[0];
    expect(callArgs[2]).toBe('two_factor_auth_config');
    // makeSaveApiCall called
    expect(makeSaveApiCall).toHaveBeenCalledWith(expect.any(Object), 'Save Two Factor Auth Config');
    expect(result).toEqual({ body: expect.any(Object), desc: 'Save Two Factor Auth Config', ok: true });
  });

  test('fractional numeric values are floored correctly', () => {
    const form = { authentication_method: 'FloatTest', retry_limit: 3.9, otp_expiry_time: 7.1 } as any;
    const { row } = buildTwoFactorAuthConfigCsv(form, 'n');
    // retry_limit floored to 3, otp_expiry_time floored to 7
    expect(row).toBe('n||"FloatTest"|3|7');
  });

  test('saveTwoFactorAuthConfig falls back to "new" when authentication_method missing', async () => {
    const form = { retry_limit: '2' } as any;
    const result = await saveTwoFactorAuthConfig(form, 'n');

    expect(createSaveApiBody).toHaveBeenCalled();
    expect(makeSaveApiCall).toHaveBeenCalled();
    // Ensure logSaveSuccess used 'new' as second arg
    expect(logSaveSuccess).toHaveBeenCalledWith('Two factor auth config', 'new', expect.any(Object));
    expect(result).toEqual({ body: expect.any(Object), desc: 'Save Two Factor Auth Config', ok: true });
  });

  test('saveTwoFactorAuthConfig calls createSaveApiBody, makeSaveApiCall and logs success', async () => {
    const form = {
      authentication_method: 'Authenticator App',
    } as any;

    const result = await saveTwoFactorAuthConfig(form, 'n');

    // ensure the build produced headers/row used by createSaveApiBody
    expect(createSaveApiBody).toHaveBeenCalledTimes(1);
    const callArgs = (createSaveApiBody as jest.Mock).mock.calls[0];
    // callArgs = [headers, row, 'two_factor_auth_config', 'id']
    expect(callArgs[2]).toBe('two_factor_auth_config');
    expect(callArgs[3]).toBe('id');

    expect(makeSaveApiCall).toHaveBeenCalledWith(expect.any(Object), 'Save Two Factor Auth Config');
    expect(logSaveSuccess).toHaveBeenCalledWith('Two factor auth config', form.authentication_method, expect.any(Object));

    expect(result).toEqual({ body: expect.any(Object), desc: 'Save Two Factor Auth Config', ok: true });
  });
});

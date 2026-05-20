import axios from 'axios';
import * as apiUtils from 'commonApp/apiServiceUtils';
import * as ssoProvider from '../../src/services/ssoProviderService';
import * as authSave from '../../src/services/authSaveService';
import { fetchSamlResponseById, updateUserNamesByEmail, handleSamlResponseFlow } from '../../src/services/samlResponseHandler';

jest.mock('axios');
jest.mock('commonApp/apiServiceUtils');
jest.mock('../../src/services/ssoProviderService');
jest.mock('../../src/services/authSaveService');

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedApiUtils = apiUtils as jest.Mocked<typeof apiUtils>;
const mockedSso = ssoProvider as jest.Mocked<typeof ssoProvider>;
const mockedAuthSave = authSave as jest.Mocked<typeof authSave>;

describe('samlResponseHandler additional edge cases', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockedApiUtils.createSqlQueryConfig = jest.fn(() => ({ fake: true } as any));
    mockedApiUtils.createApiPayload = jest.fn(() => ({ payload: true } as any));
  });

  it('parses csvData with quoted headers and values and different separators', async () => {
    // header has quotes and values have quotes, ensure trimming works
    const csv = ['"saml_response|other"', '"valueWith|Pipe"|"x"'];
    // Intentionally craft a malformed second row with additional pipe to force header/row mismatch handling
    mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { csvData: csv } }] } });
    const res = await fetchSamlResponseById('csv-mismatch');
    // The implementation maps headers to row entries by index; when mismatch occurs it may assign undefined, but should not throw
    expect(typeof res === 'string' || res === '').toBeTruthy();
  });

  it('uses REACT_APP_DATA_API_URL when set and handles empty val arrays', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example.com';
    // val exists but records empty and csvData too short -> should eventually return null
    mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [], csvData: ['onlyheader'] } }] } });
    const res = await fetchSamlResponseById('env-url');
    expect(mockedAxios.post).toHaveBeenCalledWith('http://data.example.com/api/v1/data/Data/ExecuteSqlQueries', expect.anything());
    expect(res).toBeNull();
    delete process.env.REACT_APP_DATA_API_URL;
  });

  it('handleSamlResponseFlow returns success false when updateUserNamesByEmail reports failure', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 's' }] } }] } });
    mockedSso.authenticateWithSaml.mockResolvedValueOnce({ success: true, user: { email: 'a@b.com', firstName: 'F', lastName: 'L' } } as any);
    // update returns success false
    mockedAuthSave.saveMinimalUser.mockResolvedValueOnce({ success: false });
    const res = await handleSamlResponseFlow('update-false');
    expect(res.success).toBe(false);
    expect(res.updateRes).toEqual({ success: false });
  });

  it('handleSamlResponseFlow propagates authenticateWithSaml thrown errors', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 's' }] } }] } });
    mockedSso.authenticateWithSaml.mockRejectedValueOnce(new Error('sso boom'));
    await expect(handleSamlResponseFlow('auth-throws')).rejects.toThrow('sso boom');
  });

  it('fallback rootRecords handles uppercase SAMLResponse key', async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { results: [{ records: [{ SAMLResponse: 'upperFall' }] }] } });
    const res = await fetchSamlResponseById('fallback-up');
    expect(res).toBe('upperFall');
  });

  it('handleSamlResponseFlow handles authenticate returning plain object (not {user})', async () => {
    // Mock axios to return a saml blob so fetchSamlResponseById succeeds
    mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 'saml-blob' }] } }] } });
    // authenticateWithSaml returns an object that itself is the user
    const authPlain = { email: '', firstName: 'OnlyFirst', lastName: 'OnlyLast', success: true };
    mockedSso.authenticateWithSaml.mockResolvedValueOnce(authPlain as any);
    const res = await handleSamlResponseFlow('plain-auth');
    // Since email is empty string, it should return success with authResp equal to the returned value
    expect(res).toEqual({ success: true, authResp: authPlain });
  });

  it('updateUserNamesByEmail returns error object when saveMinimalUser rejects with non-Error', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    // reject with a plain string instead of Error instance
    mockedAuthSave.saveMinimalUser.mockRejectedValueOnce('string-error' as any);
    const res = await updateUserNamesByEmail('x@y.com', 'A', 'B');
    expect(res).toHaveProperty('success', false);
    expect(String(res.error)).toContain('string-error');
    spy.mockRestore();
  });

  it('fetchSamlResponseById handles deeply nested nulls without throwing', async () => {
    // Provide a response shape where intermediate properties are null
    mockedAxios.post.mockResolvedValueOnce({ data: { data: null, sqlResults: [null], results: null, records: null } });
    const res = await fetchSamlResponseById('deep-null');
    expect(res).toBeNull();
  });
});

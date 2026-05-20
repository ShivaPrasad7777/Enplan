import axios from 'axios';
import * as apiUtils from 'commonApp/apiServiceUtils';
import * as ssoProvider from '../../src/services/ssoProviderService';
import * as authSave from '../../src/services/authSaveService';
import * as handler from '../../src/services/samlResponseHandler';
const { fetchSamlResponseById, updateUserNamesByEmail, handleSamlResponseFlow } = handler as any;

jest.mock('axios');
jest.mock('commonApp/apiServiceUtils');
jest.mock('../../src/services/ssoProviderService');
jest.mock('../../src/services/authSaveService');

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedApiUtils = apiUtils as jest.Mocked<typeof apiUtils>;
const mockedSso = ssoProvider as jest.Mocked<typeof ssoProvider>;
const mockedAuthSave = authSave as jest.Mocked<typeof authSave>;

describe('samlResponseHandler', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    // default implementations for api utils
    mockedApiUtils.createSqlQueryConfig = jest.fn(() => ({ fake: true } as any));
    mockedApiUtils.createApiPayload = jest.fn(() => ({ payload: true } as any));
  });

  describe('fetchSamlResponseById', () => {
    it('returns saml_response from records.saml_response', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 'abc' }] } }] } });
      const res = await fetchSamlResponseById('id1');
      expect(res).toBe('abc');
      expect(mockedAxios.post).toHaveBeenCalled();
    });

    it('returns SAMLResponse when saml_response missing', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ SAMLResponse: 'upcase' }] } }] } });
      const res = await fetchSamlResponseById('id2');
      expect(res).toBe('upcase');
    });

    it('parses csvData shape and returns saml_response', async () => {
      const csv = ["'saml_response|other'", "'csvvalue|x'"];
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { csvData: csv } }] } });
      const res = await fetchSamlResponseById('id3');
      expect(res).toBe('csvvalue');
    });

    it('handles missing data and falls back to root sqlResults records', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: { sqlResults: [{ records: [{ saml_response: 'fromRoot' }] }] } });
      const res = await fetchSamlResponseById('id4');
      expect(res).toBe('fromRoot');
    });

    it('returns null when nothing found', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: {} });
      const res = await fetchSamlResponseById('id5');
      expect(res).toBeNull();
    });

    it('returns null on axios error and logs', async () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      mockedAxios.post.mockRejectedValueOnce(new Error('network'));
      const res = await fetchSamlResponseById('id6');
      expect(res).toBeNull();
      expect(spy).toHaveBeenCalledWith(expect.stringContaining('fetchSamlResponseById failed'), expect.any(Error));
      spy.mockRestore();
    });
  });

  describe('updateUserNamesByEmail', () => {
    it('returns success when saveMinimalUser resolves', async () => {
      mockedAuthSave.saveMinimalUser.mockResolvedValueOnce({ success: true });
      const res = await updateUserNamesByEmail('a@b.com', 'First', 'Last');
      expect(res).toEqual({ success: true });
      expect(mockedAuthSave.saveMinimalUser).toHaveBeenCalledWith('First', 'Last', 'a@b.com');
    });

    it('returns error object when saveMinimalUser throws', async () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      mockedAuthSave.saveMinimalUser.mockRejectedValueOnce(new Error('save fail'));
      const res = await updateUserNamesByEmail('a@b.com', 'F', 'L');
      expect(res).toHaveProperty('success', false);
      expect(String(res.error)).toContain('Error');
      spy.mockRestore();
    });
  });

  describe('handleSamlResponseFlow', () => {
    it('returns error when no saml response found', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: {} });
      const res = await handleSamlResponseFlow('x');
      expect(res).toEqual({ success: false, error: 'SAML response not found' });
    });

    it('returns error when authenticateWithSaml fails', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 'saml' }] } }] } });
      mockedSso.authenticateWithSaml.mockResolvedValueOnce({ success: false });
      const res = await handleSamlResponseFlow('y');
      expect(res.success).toBe(false);
      expect(res.error).toBe('SSO authentication failed');
      expect(res.data).toEqual({ success: false });
    });

    it('updates user when email present and returns update result', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 'saml' }] } }] } });
      const authObj = { success: true, user: { email: 'a@b.com', firstName: 'F', lastName: 'L' } };
      mockedSso.authenticateWithSaml.mockResolvedValueOnce(authObj as any);
      mockedAuthSave.saveMinimalUser.mockResolvedValueOnce({ success: true });
      const res = await handleSamlResponseFlow('z');
      expect(res.success).toBe(true);
      expect(res.authResp).toBe(authObj);
      expect(res.updateRes).toEqual({ success: true });
    });

    it('returns success when auth has no email', async () => {
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'saml_response', value: { records: [{ saml_response: 'saml' }] } }] } });
      const authObj = { success: true, user: { } };
      mockedSso.authenticateWithSaml.mockResolvedValueOnce(authObj as any);
      const res = await handleSamlResponseFlow('noemail');
      expect(res).toEqual({ success: true, authResp: authObj });
    });
  });
});

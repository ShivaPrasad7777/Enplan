import axios from 'axios';
import * as apiUtils from 'commonApp/apiServiceUtils';

import { fetchUserPermissionsByEmail, fetchEnabledModulesForSessionEmail } from '../../src/services/userPermissionsService';

jest.mock('axios');
jest.mock('commonApp/apiServiceUtils');

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedApiUtils = apiUtils as unknown as {
  createSqlQueryConfig: jest.Mock<any, any>;
  createApiPayload: jest.Mock<any, any>;
  parseCsvToDtos: jest.Mock<any, any>;
};

beforeEach(() => {
  jest.resetAllMocks();
  // default simple mocks
  mockedApiUtils.createSqlQueryConfig.mockImplementation((...args: any[]) => ({ args }));
  mockedApiUtils.createApiPayload.mockImplementation((q: any) => ({ q }));
  mockedApiUtils.parseCsvToDtos.mockImplementation((csv: any) => csv.map((r: any) => r));
  // ensure sessionStorage is clean (guarded for environments where sessionStorage
  // is missing or where calling `clear` may throw)
  try {
    if (typeof sessionStorage !== 'undefined' && sessionStorage && typeof sessionStorage.clear === 'function') {
      sessionStorage.clear();
    }
  } catch (e) {
    // Some test environments or browsers may throw when accessing or clearing
    // sessionStorage (e.g. privacy modes). Log a non-fatal warning so CI/debug
    // output shows the underlying problem while allowing tests to continue.
    // eslint-disable-next-line no-console
    console.warn('sessionStorage.clear() failed during test setup:', e);
  }
  delete process.env.REACT_APP_DATA_API_URL;
});

test('fetchUserPermissionsByEmail returns null when no records present', async () => {
  mockedAxios.post.mockResolvedValue({ data: {} });
  const res = await fetchUserPermissionsByEmail('nosuch@x.com');
  expect(res).toBeNull();
});

test('fetchUserPermissionsByEmail handles records array with permissions object', async () => {
  const perms = { enabledModules: ['A', 'B'], activeModule: 'M', activeSubmodule: 'S', selectedPermissions: ['p'] };
  mockedAxios.post.mockResolvedValue({ data: { data: [{ key: 'user_management', value: { records: [{ id: 1, permissions: perms, emailid: 'u@x' }] } }] } });

  const res = await fetchUserPermissionsByEmail('u@x');
  expect(res).not.toBeNull();
  expect(res?.enabledModules).toEqual(['A', 'B']);
  expect(res?.activeModule).toBe('M');
  expect(res?.activeSubmodule).toBe('S');
  expect(res?.selectedPermissions).toEqual(['p']);
  // sessionStorage should have stored the permissions
  expect(sessionStorage.getItem('userPermissions')).toBe(JSON.stringify(perms));
});

test('fetchUserPermissionsByEmail parses permissions when stored as JSON string and handles non-JSON string gracefully', async () => {
  // valid JSON string
  const jsonString = JSON.stringify({ enabledmodules: ['X'], activeModule: 'AM' });
  mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'user_management', value: [{ id: 1, permissions: jsonString }] }] } });
  const ok = await fetchUserPermissionsByEmail('x@x');
  expect(ok?.enabledModules).toEqual(['X']);
  expect(ok?.activeModule).toBe('AM');

  // invalid JSON string - should be returned as raw string and not throw
  mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'user_management', value: [{ id: 1, permissions: 'not-json' }] }] } });
  const bad = await fetchUserPermissionsByEmail('y@y');
  expect(bad?.enabledModules).toEqual([]);
  expect(bad?.activeModule).toBeNull();
  // sessionStorage should store the raw string (stringified)
  expect(sessionStorage.getItem('userPermissions')).toBe(JSON.stringify('not-json'));
});

test('fetchUserPermissionsByEmail handles csvData via parseCsvToDtos and fallback to sqlResults', async () => {
  // csvData path
  const csvRow = { id: 2, permissions: { enabled: ['C'] } };
  mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'user_management', value: { csvData: ['r1'] } }] } });
  mockedApiUtils.parseCsvToDtos.mockReturnValueOnce([csvRow]);
  const csvRes = await fetchUserPermissionsByEmail('c@c');
  expect(csvRes?.enabledModules).toEqual(['C']);

  // fallback to sqlResults
  mockedAxios.post.mockResolvedValueOnce({ data: { sqlResults: [{ records: [{ id: 3, permissions: { enabledModules: ['S'] } }] }] } });
  const sqlRes = await fetchUserPermissionsByEmail('s@s');
  expect(sqlRes?.enabledModules).toEqual(['S']);
});

test('fetchUserPermissionsByEmail copes when sessionStorage.setItem throws', async () => {
  const perms = { enabledModules: ['E'] };
  mockedAxios.post.mockResolvedValue({ data: { data: [{ key: 'user_management', value: { records: [{ id: 4, permissions: perms }] } }] } });
  jest.spyOn(sessionStorage, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  const res = await fetchUserPermissionsByEmail('throw@x');
  expect(res?.enabledModules).toEqual(['E']);
});

test('fetchUserPermissionsByEmail returns null on axios error', async () => {
  mockedAxios.post.mockRejectedValue(new Error('network'));
  const res = await fetchUserPermissionsByEmail('err@x');
  expect(res).toBeNull();
});

// Tests for fetchEnabledModulesForSessionEmail
test('fetchEnabledModulesForSessionEmail returns [] when no email in sessionStorage', async () => {
  const res = await fetchEnabledModulesForSessionEmail();
  expect(res).toEqual([]);
});

test('fetchEnabledModulesForSessionEmail reads JSON session entries and returns enabled modules array', async () => {
  // session with JSON containing email
  sessionStorage.setItem('email', JSON.stringify({ email: 'j@x' }));
  mockedAxios.post.mockResolvedValue({ data: { data: [{ key: 'user_management', value: { records: [{ permissions: { enabledModules: ['AA'] } }] } }] } });
  const res = await fetchEnabledModulesForSessionEmail();
  expect(res).toEqual(['AA']);
  expect(sessionStorage.getItem('userPermissions')).toBe(JSON.stringify({ enabledModules: ['AA'] }));
});

test('fetchEnabledModulesForSessionEmail handles plain email string and single enabledModule value', async () => {
  sessionStorage.setItem('currentUserEmail', 'plain@x');
  mockedAxios.post.mockResolvedValue({ data: { data: [{ key: 'user_management', value: { records: [{ permissions: { enabledModules: 'SINGLE' } }] } }] } });
  const res = await fetchEnabledModulesForSessionEmail();
  expect(res).toEqual(['SINGLE']);
});

test('fetchEnabledModulesForSessionEmail parses permissions when string JSON and returns [] when permissions missing', async () => {
  sessionStorage.setItem('email', JSON.stringify({ emailid: 'k@x' }));
  // permissions as JSON string
  mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'user_management', value: { records: [{ permissions: JSON.stringify({ enabledModules: ['Z'] }) }] } }] } });
  const res1 = await fetchEnabledModulesForSessionEmail();
  expect(res1).toEqual(['Z']);

  // permissions missing
  mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'user_management', value: { records: [{ permissions: '' }] } }] } });
  const res2 = await fetchEnabledModulesForSessionEmail();
  expect(res2).toEqual([]);
});

test('fetchEnabledModulesForSessionEmail returns [] on axios error', async () => {
  sessionStorage.setItem('email', 'a@b');
  mockedAxios.post.mockRejectedValue(new Error('boom'));
  const res = await fetchEnabledModulesForSessionEmail();
  expect(res).toEqual([]);
});

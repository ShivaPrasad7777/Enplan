import axios from 'axios';
import { authenticateUser } from '../../src/services/authService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('authService.authenticateUser', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...OLD_ENV };
    delete process.env.REACT_APP_AUTH_API_URL;
    delete process.env.REACT_APP_DATA_API_URL;
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  it('calls API with REACT_APP_AUTH_API_URL when set and returns explicit success shape', async () => {
    process.env.REACT_APP_AUTH_API_URL = 'https://auth.example';
    mockedAxios.post.mockResolvedValue({ data: { success: true, message: 'ok', data: { id: 1 } } });

    const res = await authenticateUser('a@b', 'pw');

    expect(mockedAxios.post).toHaveBeenCalledWith('https://auth.example/api/v1/authenticate', { email: 'a@b', password: 'pw' });
    expect(res).toEqual({ success: true, message: 'ok', data: { id: 1 } });
  });

  it('falls back to REACT_APP_DATA_API_URL when AUTH URL undefined', async () => {
    process.env.REACT_APP_DATA_API_URL = 'https://data.example';
    mockedAxios.post.mockResolvedValue({ data: { success: true, data: { x: 2 } } });

    const res = await authenticateUser('u', 'p');

    expect(mockedAxios.post).toHaveBeenCalledWith('https://data.example/api/v1/authenticate', { email: 'u', password: 'p' });
    expect(res.success).toBe(true);
  });

  it('uses relative API path when no env vars provided', async () => {
    mockedAxios.post.mockResolvedValue({ data: { success: true } });

    await authenticateUser('x', 'y');

    expect(mockedAxios.post).toHaveBeenCalledWith('/api/v1/authenticate', { email: 'x', password: 'y' });
  });

  it('returns No response when backend returns falsy body', async () => {
    mockedAxios.post.mockResolvedValue({ data: null });

    const res = await authenticateUser('e', 'p');

    expect(res).toEqual({ success: false, message: 'No response' });
  });

  it('accepts isAuthenticated true shape', async () => {
    const payload = { isAuthenticated: true, user: { name: 'A' } };
    mockedAxios.post.mockResolvedValue({ data: payload });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: true, data: payload });
  });

  it('accepts authenticated true shape', async () => {
    const payload = { authenticated: true, info: 5 };
    mockedAxios.post.mockResolvedValue({ data: payload });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: true, data: payload });
  });

  it('accepts non-empty token shape', async () => {
    const payload = { token: 'abc.def', meta: 'm' };
    mockedAxios.post.mockResolvedValue({ data: payload });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: true, data: payload });
  });

  it('does not accept empty token (falls through to default)', async () => {
    const payload = { token: '' };
    mockedAxios.post.mockResolvedValue({ data: payload });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: false, data: payload });
  });

  it('accepts ok true shape', async () => {
    const payload = { ok: true };
    mockedAxios.post.mockResolvedValue({ data: payload });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: true, data: payload });
  });

  it('accepts primitive true response', async () => {
    mockedAxios.post.mockResolvedValue({ data: true });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: true, data: true });
  });

  it('returns failure for unknown object shapes', async () => {
    const payload = { some: 'value' };
    mockedAxios.post.mockResolvedValue({ data: payload });

    const res = await authenticateUser('u', 'p');

    expect(res).toEqual({ success: false, data: payload });
  });

  it('handles error with response.data.message', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const err = { response: { data: { message: 'bad auth' } } };
    mockedAxios.post.mockRejectedValue(err);

    const res = await authenticateUser('u', 'p');

    expect(consoleSpy).toHaveBeenCalled();
    expect(res).toEqual({ success: false, message: 'bad auth' });
    consoleSpy.mockRestore();
  });

  it('handles thrown Error with message', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedAxios.post.mockRejectedValue(new Error('boom'));

    const res = await authenticateUser('u', 'p');

    expect(consoleSpy).toHaveBeenCalled();
    expect(res).toEqual({ success: false, message: 'boom' });
    consoleSpy.mockRestore();
  });

  it("handles non-error throw (null) and uses fallback message", async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedAxios.post.mockRejectedValue(null as any);

    const res = await authenticateUser('u', 'p');

    expect(consoleSpy).toHaveBeenCalled();
    expect(res).toEqual({ success: false, message: 'Authentication failed' });
    consoleSpy.mockRestore();
  });
});

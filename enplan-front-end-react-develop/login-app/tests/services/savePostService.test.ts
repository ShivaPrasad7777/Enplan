import axios from 'axios';
import * as savePostService from '../../src/services/savePostService';
import * as saveHelpers from '../../src/services/saveHelpers';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('savePostService.postSaveBody', () => {
  const originalEnv = process.env;
  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...originalEnv };
    jest.spyOn(saveHelpers, 'getSaveEndpoint').mockReturnValue('https://example.com/api/v1/data/Data/SaveData');
  });
  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  test('returns success when response status 200 and status string is ok', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { status: 'OK', payload: { id: 1 } } });
    const res = await savePostService.postSaveBody({ foo: 'bar' });
    expect(res).toEqual({ success: true, data: { status: 'OK', payload: { id: 1 } }, status: 200 });
    expect(saveHelpers.getSaveEndpoint).toHaveBeenCalled();
    expect(mockedAxios.post).toHaveBeenCalledWith('https://example.com/api/v1/data/Data/SaveData', { foo: 'bar' }, expect.any(Object));
  });

  test('returns success when response status 200 and status string is success (case-insensitive)', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { status: 'success' } });
    const res = await savePostService.postSaveBody({});
    expect(res.success).toBe(true);
    expect(res.status).toBe(200);
  });

  test('returns success when response status 200 and status missing (treated as success)', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { payload: 'ok' } });
    const res = await savePostService.postSaveBody({});
    expect(res.success).toBe(true);
  });

  test('returns failure when response status is not 200 even if status string is ok', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 500, data: { status: 'OK' } });
    const res = await savePostService.postSaveBody({});
    expect(res.success).toBe(false);
    expect(res.status).toBe(500);
  });

  test('handles axios error with response.data and returns error message', async () => {
    const error = { response: { data: { message: 'backend error' } }, message: 'fail' };
    mockedAxios.post.mockRejectedValueOnce(error);
    const res = await savePostService.postSaveBody({});
    expect(res.success).toBe(false);
    expect(res.error).toEqual({ message: 'backend error' });
  });

  test('handles axios error without response.data and returns message string', async () => {
    const error = new Error('network error');
    mockedAxios.post.mockRejectedValueOnce(error);
    const res = await savePostService.postSaveBody({});
    expect(res.success).toBe(false);
    expect(typeof res.error).toBe('string');
    expect((res.error as string).toLowerCase()).toContain('network error');
  });

  test('handles error with non-standard shape and returns stringified error', async () => {
    const error: any = { some: 'thing' };
    mockedAxios.post.mockRejectedValueOnce(error);
    const res = await savePostService.postSaveBody({});
    expect(res.success).toBe(false);
    expect(typeof res.error).toBe('string');
  });
});

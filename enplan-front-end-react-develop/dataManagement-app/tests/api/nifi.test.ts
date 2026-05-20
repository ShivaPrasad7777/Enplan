jest.mock('../../src/http/nifiClient', () => {
  return {
    __esModule: true,
    default: {
      post: jest.fn(),
      get: jest.fn(),
      request: jest.fn(),
    },
    setAuthToken: jest.fn(),
    warmupCurrentUser: jest.fn(),
  };
});

import nifiClient, { setAuthToken, warmupCurrentUser } from '../../src/http/nifiClient';
import { fetchNiFiToken, createProcessGroup, setAuthBearer } from '../../src/api/nifi';

describe('nifi api', () => {
  beforeEach(() => {
    (nifiClient.post as jest.Mock).mockReset();
    (nifiClient.get as jest.Mock).mockReset();
    (setAuthToken as jest.Mock).mockReset();
    (warmupCurrentUser as jest.Mock).mockReset();
  });

  test('fetchNiFiToken posts form and sets token and warms up', async () => {
    (nifiClient.post as jest.Mock).mockImplementation((url: string, body: any, cfg: any) => {
      // execute transformResponse if provided to cover inline transformer
      if (cfg && Array.isArray(cfg.transformResponse) && typeof cfg.transformResponse[0] === 'function') {
        const transformed = cfg.transformResponse[0]('jwt-token');
        return Promise.resolve({ data: transformed });
      }
      return Promise.resolve({ data: 'jwt-token' });
    });

    const t = await fetchNiFiToken('u', 'p');
    expect(t).toBe('jwt-token');
    expect(nifiClient.post).toHaveBeenCalledWith('/access/token', expect.any(String), expect.objectContaining({ headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }));
    expect(setAuthToken).toHaveBeenCalledWith('jwt-token');
    expect(warmupCurrentUser).toHaveBeenCalled();
  });

  test('createProcessGroup posts correct body and returns data', async () => {
    const resp = { data: { id: 'new-id' } };
    (nifiClient.post as jest.Mock).mockResolvedValue(resp);

    const out = await createProcessGroup('parent', 'nm', 1, 2);
    expect(nifiClient.post).toHaveBeenCalledWith('/process-groups/parent/process-groups', {
      revision: { version: 0, clientId: 'web' },
      component: { name: 'nm', position: { x: 1, y: 2 } },
    }, expect.objectContaining({ headers: expect.any(Object) }));
    expect(out).toEqual(resp.data);
  });

  test('fetchNiFiToken returns empty string and does not set token when response has no data', async () => {
    (nifiClient.post as jest.Mock).mockResolvedValue(null);

    const t = await fetchNiFiToken('u2', 'p2');
    expect(t).toBe('');
    expect(setAuthToken).not.toHaveBeenCalled();
    expect(warmupCurrentUser).not.toHaveBeenCalled();
  });

  test('createProcessGroup uses default x/y when not provided', async () => {
    const resp = { data: { id: 'new-id-2' } };
    (nifiClient.post as jest.Mock).mockResolvedValue(resp);

    const out = await createProcessGroup('parent2', 'nm2');
    expect(nifiClient.post).toHaveBeenCalledWith('/process-groups/parent2/process-groups', {
      revision: { version: 0, clientId: 'web' },
      component: { name: 'nm2', position: { x: 10, y: 10 } },
    }, expect.objectContaining({ headers: expect.any(Object) }));
    expect(out).toEqual(resp.data);
  });

  test('setAuthBearer forwards token (including null) to setAuthToken', () => {
    setAuthBearer('abc123');
    expect(setAuthToken).toHaveBeenCalledWith('abc123');

    setAuthToken.mockReset();
    setAuthBearer(null);
    expect(setAuthToken).toHaveBeenCalledWith(null);
  });
});

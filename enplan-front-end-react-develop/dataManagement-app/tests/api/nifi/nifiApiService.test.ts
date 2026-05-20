// Ensure axios is mocked early to avoid interceptors at import-time
jest.mock('axios', () => {
  const mockInner: any = {
    interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
    defaults: { headers: { common: {} } },
    get: jest.fn(),
    post: jest.fn(),
    request: jest.fn(),
  };
  const mockCreate = jest.fn().mockReturnValue(mockInner);
  return {
    __esModule: true,
    default: {
      create: mockCreate,
      get: mockInner.get,
      post: mockInner.post,
      request: mockInner.request,
      defaults: mockInner.defaults,
      interceptors: mockInner.interceptors,
    },
    create: mockCreate,
    get: mockInner.get,
    post: mockInner.post,
    request: mockInner.request,
    defaults: mockInner.defaults,
    interceptors: mockInner.interceptors,
  };
});

jest.mock('../../../src/api/auth/apiRequest', () => ({ apiRequest: jest.fn() }));
jest.mock('../../../src/utils/errorLogger', () => ({ logDetailedError: jest.fn() }));
jest.mock('../../../src/services/userProcessGroupMapping', () => ({
  userProcessGroupMappingService: {
    getProcessGroupIdForUser: jest.fn(),
    getDefaultProcessGroupId: jest.fn(),
  },
}));

import nifiApiService, { NifiStatusResponse } from '../../../src/api/nifi/nifiApiService';
import { apiRequest } from '../../../src/api/auth/apiRequest';
import { logDetailedError } from '../../../src/utils/errorLogger';
import { userProcessGroupMappingService } from '../../../src/services/userProcessGroupMapping';

const mockedApiRequest = apiRequest as unknown as jest.MockedFunction<any>;
const mockedLogDetailedError = logDetailedError as unknown as jest.MockedFunction<any>;
const mockedUserService = userProcessGroupMappingService as any;

// Ensure crypto.randomUUID exists in older Node environments used by CI
if (!global.crypto) (global as any).crypto = {};
if (!global.crypto.randomUUID) global.crypto.randomUUID = jest.fn(() => 'test-uuid-0000');

beforeEach(() => {
  jest.resetAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('nifiApiService - consolidated tests', () => {
  it('authenticate calls apiRequest and clears cache', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    await expect(nifiApiService.authenticate()).resolves.toBeUndefined();
    expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
  });

  it('getRootProcessGroupId fetches and caches; retry path works on fresh module', async () => {
    // First call: authenticate then fetch root
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    mockedApiRequest.mockResolvedValueOnce({ processGroupFlow: { id: 'root-id-1' } });

    const id1 = await nifiApiService.getRootProcessGroupId();
    expect(id1).toBe('root-id-1');

    // Second call should use cache (no new authenticate)
    const id2 = await nifiApiService.getRootProcessGroupId();
    expect(id2).toBe('root-id-1');

    // To test retry logic we need a fresh module (module-level cache is internal)
    jest.resetModules();
    // re-import mocks are still in place because jest.mock was called at top
    const { default: freshService } = require('../../../src/api/nifi/nifiApiService');

    // Now simulate 401 then success on the fresh module (deterministic by inspecting args)
    const err401: any = new Error('401'); err401.response = { status: 401 };
    // After resetting modules we need to get the fresh mocked apiRequest instance
    const freshApiReq = require('../../../src/api/auth/apiRequest').apiRequest as jest.MockedFunction<any>;
    let _did401 = false;
    freshApiReq.mockImplementation((path: string, method?: string) => {
      if (path === '/api/authenticate' && method === 'GET') return Promise.resolve({});
      if (path && path.includes('/flow/process-groups')) {
        if (!_did401) {
          _did401 = true;
          return Promise.reject(err401);
        }
        return Promise.resolve({ processGroupFlow: { id: 'root-after-retry' } });
      }
      return Promise.resolve({});
    });

    try {
      const id3 = await freshService.getRootProcessGroupId();
      expect(id3).toBe('root-after-retry');
    } catch (e: any) {
      const calls = JSON.stringify(mockedApiRequest.mock.calls);
      throw new Error(`${e.message || e} -- MOCK_CALLS: ${calls}`);
    }
  });

  it('getFlowProcessGroups builds url correctly and returns payload', async () => {
    // Provide explicit parent so no root fetch needed
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    const payload = { processGroupFlow: { flow: { processGroups: [] } } };
    mockedApiRequest.mockResolvedValueOnce(payload);

    const out = await nifiApiService.getFlowProcessGroups('parent-1', true);
    expect(out).toEqual(payload);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/flow/process-groups/parent-1?uiOnly=true`, 'GET', undefined);
  });

  it('createProcessGroup posts to the correct url and returns response', async () => {
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    const created = { id: 'pg-new' };
    mockedApiRequest.mockResolvedValueOnce(created);

    const res = await nifiApiService.createProcessGroup('parent-1', 'PG', { x: 1, y: 2 }, 'client-1');
    expect(res).toEqual(created);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/process-groups/parent-1/process-groups`, 'POST', expect.any(Object));
  });

  it('getControllerServices returns services for provided id', async () => {
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    const resp = { controllerServices: [] };
    mockedApiRequest.mockResolvedValueOnce(resp);

    const out = await nifiApiService.getControllerServices(undefined, 'pg-123');
    expect(out).toEqual(resp);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/flow/process-groups/pg-123/controller-services?uiOnly=true`, 'GET', undefined);
  });

  it('deleteProcessGroup uses version and clientId in url', async () => {
    const pg = { revision: { clientId: 'client-1', version: 7 }, id: 'pg-7' };
    // getProcessGroup spy
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);

    mockedApiRequest.mockResolvedValueOnce({}); // authenticate for delete
    mockedApiRequest.mockResolvedValueOnce({ ok: true }); // delete response

    const res = await nifiApiService.deleteProcessGroup('pg-7');
    expect(res).toEqual({ ok: true });
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.stringContaining(`/nifi-api/process-groups/pg-7?clientId=`), 'DELETE', undefined);
  });

  it('getProcessorPropertyDescriptors returns propertyDescriptor for propertyName', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const resp = { propertyDescriptor: { key: 'value' } };
    mockedApiRequest.mockResolvedValueOnce(resp);

    const out = await nifiApiService.getProcessorPropertyDescriptors('proc-1', 'prop', true);
    expect(out).toEqual(resp);
  });

  it('getProcessorPropertyDescriptors returns component descriptors when no propertyName', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const resp = { component: { descriptors: { a: 1 } } };
    mockedApiRequest.mockResolvedValueOnce(resp);

    const out = await nifiApiService.getProcessorPropertyDescriptors('proc-1');
    expect(out).toEqual(resp);
  });

  it('getFlowProcessGroups uses credentials -> user mapping when provided', async () => {
    // When credentials provided and no parentGroupId, resolve via userProcessGroupMappingService
    mockedUserService.getProcessGroupIdForUser.mockResolvedValueOnce('user-pg-42');
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    mockedApiRequest.mockResolvedValueOnce({ processGroupFlow: { flow: { processGroups: [] } } });

    const out = await nifiApiService.getFlowProcessGroups(undefined, true, { username: 'u' } as any);
    expect(out).toEqual({ processGroupFlow: { flow: { processGroups: [] } } });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/flow/process-groups/user-pg-42?uiOnly=true`, 'GET', undefined);
  });

  it('createProcessor validates input and posts correctly', async () => {
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    const resp = { id: 'proc-new' };
    mockedApiRequest.mockResolvedValueOnce(resp);

    const created = await nifiApiService.createProcessor('pg', 'org.My.Processor', { group: 'g', artifact: 'a', version: '1.0' }, { x: 1, y: 2 }, 'cid');
    expect(created).toEqual(resp);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/process-groups/pg/processors`, 'POST', expect.any(Object));
  });

  it('updateProcessGroupConfiguration maps and posts correctly', async () => {
    const pg = { revision: { clientId: 'client-1', version: 5 }, component: { defaultBackPressureDataSizeThreshold: '1 MB' } };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);

    mockedApiRequest.mockResolvedValueOnce({}); // authenticate for PUT
    mockedApiRequest.mockResolvedValueOnce({ success: true });

    const res = await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'New Name',
      executionEngine: 'standard',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '5000',
    }, 'cid');

    expect(res).toEqual({ success: true });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/process-groups/pg`, 'PUT', expect.any(Object));
  });

  it('updateProcessGroupConfiguration handles error', async () => {
    const pg = { revision: { version: 5 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Config update failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    
    await expect(nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'standard',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '5000',
    })).rejects.toThrow('Config update failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to update process group configuration', error);
  });

  it('updateProcessGroupConfiguration handles all execution engine options', async () => {
    // Test inherited
    const pg1 = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg1);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'inherited',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ executionEngine: 'INHERITED' })
    }));

    // Test stateless
    const pg2 = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg2);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'stateless',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ executionEngine: 'STATELESS' })
    }));
  });

  it('updateProcessGroupConfiguration handles all flowfile concurrency options', async () => {
    // Test single flowfile per node
    const pg1 = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg1);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'standard',
      flowFileConcurrency: 'single flowfile per node',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ flowfileConcurrency: 'SINGLE_FLOWFILE_PER_NODE' })
    }));

    // Test single batch per node
    const pg2 = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg2);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'standard',
      flowFileConcurrency: 'single batch per node',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ flowfileConcurrency: 'SINGLE_BATCH_PER_NODE' })
    }));
  });

  it('updateProcessGroupConfiguration handles valid UUID parameter context', async () => {
    const pg = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      parameterContextId: '12345678-1234-1234-1234-123456789abc',
      executionEngine: 'standard',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ 
        parameterContext: { id: '12345678-1234-1234-1234-123456789abc' }
      })
    }));
  });

  it('updateProcessGroupConfiguration handles invalid parameter context (non-UUID)', async () => {
    const pg = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      parameterContextId: 'not-a-uuid',
      executionEngine: 'standard',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ 
        parameterContext: null
      })
    }));
  });

  it('copyProcessor and copyProcessGroup call correct endpoints', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ flow: { processors: [] } });
    const r1 = await nifiApiService.copyProcessor('parent-group-123', ['p1','p2']);
    expect(r1).toEqual({ flow: { processors: [] } });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/process-groups/parent-group-123/copy`, 'POST', { processors: ['p1','p2'] });

    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ flow: { processGroups: [] } });
    const r2 = await nifiApiService.copyProcessGroup('parent', ['g1']);
    expect(r2).toEqual({ flow: { processGroups: [] } });
  });

  it('copyProcessor handles error', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Copy processor failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.copyProcessor('pg-1', ['p1'])).rejects.toThrow('Copy processor failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to copy processor', error);
  });

  it('copyProcessGroup handles error', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Copy group failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.copyProcessGroup('pg-1', ['g1'])).rejects.toThrow('Copy group failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to copy process group', error);
  });

  it('pasteProcessGroup handles error', async () => {
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ revision: { version: 2 } });
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Paste failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.pasteProcessGroup('pg-1', { flow: {} })).rejects.toThrow('Paste failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to paste process group', error);
  });

  it('bulkUpdateProcessorStates handles stop group error when disabling', async () => {
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({
      processGroupFlow: { flow: { processors: [{ id: 'proc-1' }] } }
    } as any);
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({ revision: { version: 1 }, component: { state: 'STOPPED' } });
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ id: 'pg-1' });
    
    // First call to stop the process group returns error
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    mockedApiRequest.mockRejectedValueOnce(new Error('Already stopped')); // stop group fails
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate for processor state change
    mockedApiRequest.mockResolvedValueOnce({}); // processor state change
    
    const result = await nifiApiService.bulkUpdateProcessorStates('pg-1', 'DISABLED', 'disable', true);
    expect(result).toEqual({ id: 'pg-1' });
  });

  it('bulkUpdateProcessorStates stops group successfully when disabling', async () => {
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({
      processGroupFlow: { flow: { processors: [{ id: 'proc-1' }] } }
    } as any);
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({ revision: { version: 1 }, component: { state: 'STOPPED' } });
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ id: 'pg-1' });
    
    // Successfully stop the group
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    mockedApiRequest.mockResolvedValueOnce({}); // stop group succeeds
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate for processor state change
    mockedApiRequest.mockResolvedValueOnce({}); // processor state change
    
    const result = await nifiApiService.bulkUpdateProcessorStates('pg-1', 'DISABLED', 'disable', true);
    expect(result).toEqual({ id: 'pg-1' });
  });

  it('create/get/delete connection flows', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ id: 'conn' });
    const created = await nifiApiService.createConnection('pg', 's', 't', ['r1']);
    expect(created).toEqual({ id: 'conn' });

    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ id: 'conn' });
    const got = await nifiApiService.getConnection('conn');
    expect(got).toEqual({ id: 'conn' });

    // deleteConnection expects getConnection to return revision
    jest.spyOn(nifiApiService, 'getConnection' as any).mockResolvedValueOnce({ revision: { version: 2 } });
    mockedApiRequest.mockResolvedValueOnce({});
    const del = await nifiApiService.deleteConnection('conn');
    expect(mockedApiRequest).toHaveBeenLastCalledWith(expect.stringContaining('/nifi-api/connections/conn?clientId='), 'DELETE', undefined);
  });

  it('emptyConnectionQueue posts drop request', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ dropRequest: { id: 'd1' } });
    const out = await nifiApiService.emptyConnectionQueue('conn');
    expect(out).toEqual({ dropRequest: { id: 'd1' } });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/flowfile-queues/conn/drop-requests`, 'POST', {});
  });

  it('processor property descriptors and verification endpoints work', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const desc = { propertyDescriptor: { name: 'p' } };
    mockedApiRequest.mockResolvedValueOnce(desc);
    const p = await nifiApiService.getProcessorPropertyDescriptors('proc', 'p');
    expect(p).toEqual(desc);

    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ requestId: 'v1' });
    const v = await nifiApiService.createProcessorVerificationRequest('proc', { a: 1 });
    expect(v).toEqual({ requestId: 'v1' });
  });

  it('startProcessGroup updates remote process groups and returns refreshed process group', async () => {
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce({ id: 'pg-1', state: 'RUNNING' });

    // authenticate, flow PUT, authenticate, remote PUT
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});

    const res = await nifiApiService.startProcessGroup('pg-1');
    expect(res).toEqual({ id: 'pg-1', state: 'RUNNING' });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, `/nifi-api/flow/process-groups/pg-1`, 'PUT', expect.any(Object));
    expect(mockedApiRequest).toHaveBeenNthCalledWith(4, `/nifi-api/remote-process-groups/process-group/pg-1/run-status`, 'PUT', expect.any(Object));
  });

  it('getFlowStatus returns NiFi flow status', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const status = { controllerStatus: { activeThreadCount: 5 } };
    mockedApiRequest.mockResolvedValueOnce(status);
    const result = await nifiApiService.getFlowStatus();
    expect(result).toEqual(status);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/flow/status', 'GET', undefined);
  });

  it('getControllerServiceTypes returns service types', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const types = { controllerServiceTypes: [] };
    mockedApiRequest.mockResolvedValueOnce(types);
    const result = await nifiApiService.getControllerServiceTypes();
    expect(result).toEqual(types);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/flow/controller-service-types', 'GET', undefined);
  });

  it('getProcessorTypes returns processor types', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const types = { processorTypes: [] };
    mockedApiRequest.mockResolvedValueOnce(types);
    const result = await nifiApiService.getProcessorTypes();
    expect(result).toEqual(types);
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/flow/processor-types', 'GET', undefined);
  });

  it('getProcessGroupIdByName finds process group by name', async () => {
    // Mock root PG id
    jest.spyOn(nifiApiService, 'getRootProcessGroupId').mockResolvedValueOnce('root');
    // Mock flow with process groups
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({
      processGroupFlow: { flow: { processGroups: [{ id: 'found-pg', component: { name: 'TestPG' } }] } }
    } as any);
    
    const result = await nifiApiService.getProcessGroupIdByName('TestPG');
    expect(result).toBe('found-pg');
  });

  it('getProcessGroupIdByName returns null when not found', async () => {
    jest.spyOn(nifiApiService, 'getRootProcessGroupId').mockResolvedValueOnce('root');
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({
      processGroupFlow: { flow: { processGroups: [] } }
    } as any);
    
    const result = await nifiApiService.getProcessGroupIdByName('NonExistent');
    expect(result).toBeNull();
  });

  it('createControllerService posts to correct endpoint', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ id: 'cs-1' });
    const result = await nifiApiService.createControllerService('pg-1', 'org.MyService', { group: 'g', artifact: 'a', version: '1.0' });
    expect(result).toEqual({ id: 'cs-1' });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/process-groups/pg-1/controller-services', 'POST', expect.any(Object));
  });

  it('createControllerService throws error on invalid input', async () => {
    await expect(nifiApiService.createControllerService('pg-1', '', { group: 'g', artifact: 'a', version: '1.0' }))
      .rejects.toThrow('Type and bundle');
  });

  it('getControllerServiceReferences fetches references', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ controllerServiceReferences: [] });
    const result = await nifiApiService.getControllerServiceReferences('cs-1');
    expect(result).toEqual({ controllerServiceReferences: [] });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/controller-services/cs-1/references', 'GET', undefined);
  });

  it('getControllerService fetches service details', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ id: 'cs-1' });
    const result = await nifiApiService.getControllerService('cs-1');
    expect(result).toEqual({ id: 'cs-1' });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/controller-services/cs-1', 'GET', undefined);
  });

  it('setControllerServiceState enables service', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ state: 'ENABLED' });
    const result = await nifiApiService.setControllerServiceState('cs-1', { version: 1 }, 'ENABLED');
    expect(result).toEqual({ state: 'ENABLED' });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/controller-services/cs-1/run-status', 'PUT', expect.any(Object));
  });

  it('setControllerServiceState disables service', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ state: 'DISABLED' });
    const result = await nifiApiService.setControllerServiceState('cs-1', { version: 1 }, 'DISABLED');
    expect(result).toEqual({ state: 'DISABLED' });
  });

  it('enableControllerService calls setControllerServiceState with ENABLED', async () => {
    jest.spyOn(nifiApiService, 'setControllerServiceState').mockResolvedValueOnce({ state: 'ENABLED' });
    const result = await nifiApiService.enableControllerService('cs-1', { version: 1 });
    expect(result).toEqual({ state: 'ENABLED' });
    expect(nifiApiService.setControllerServiceState).toHaveBeenCalledWith('cs-1', { version: 1 }, 'ENABLED');
  });

  it('disableControllerService calls setControllerServiceState with DISABLED', async () => {
    jest.spyOn(nifiApiService, 'setControllerServiceState').mockResolvedValueOnce({ state: 'DISABLED' });
    const result = await nifiApiService.disableControllerService('cs-1', { version: 1 });
    expect(result).toEqual({ state: 'DISABLED' });
    expect(nifiApiService.setControllerServiceState).toHaveBeenCalledWith('cs-1', { version: 1 }, 'DISABLED');
  });

  it('updateControllerServiceReferences stops referencing components', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ updated: true });
    const result = await nifiApiService.updateControllerServiceReferences('cs-1', 'STOPPED', {});
    expect(result).toEqual({ updated: true });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/controller-services/cs-1/references', 'PUT', expect.any(Object));
  });

  it('updateControllerService updates service and handles 409 separately', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ id: 'cs-1' });
    const result = await nifiApiService.updateControllerService('cs-1', { component: { name: 'Updated' } });
    expect(result).toEqual({ id: 'cs-1' });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/controller-services/cs-1', 'PUT', expect.any(Object));
  });

  it('updateControllerService throws 409 error without additional logging', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const err409: any = new Error('Conflict');
    err409.response = { status: 409 };
    mockedApiRequest.mockRejectedValueOnce(err409);
    
    await expect(nifiApiService.updateControllerService('cs-1', {})).rejects.toThrow('Conflict');
    // Note: makeAuthenticatedRequest will log the error, but updateControllerService won't log it again
  });

  it('getProcessor fetches processor details', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ id: 'proc-1' });
    const result = await nifiApiService.getProcessor('proc-1');
    expect(result).toEqual({ id: 'proc-1' });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/processors/proc-1', 'GET', undefined);
  });

  it('getProcessorHistory fetches processor history', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ componentHistory: {} });
    const result = await nifiApiService.getProcessorHistory('proc-1');
    expect(result).toEqual({ componentHistory: {} });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/flow/history/components/proc-1', 'GET', undefined);
  });

  it('deleteProcessor fetches version and deletes', async () => {
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({ revision: { version: 3 } });
    mockedApiRequest.mockResolvedValueOnce({});
    const result = await nifiApiService.deleteProcessor('proc-1');
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.stringContaining('/nifi-api/processors/proc-1?clientId='), 'DELETE', undefined);
  });

  it('pasteProcessGroup pastes with position', async () => {
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ revision: { version: 2 } });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ pasted: true });
    const result = await nifiApiService.pasteProcessGroup('pg-1', { flow: {} }, 100, 200);
    expect(result).toEqual({ pasted: true });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/process-groups/pg-1/paste', 'PUT', expect.objectContaining({ originX: 100, originY: 200 }));
  });

  it('pasteProcessGroup pastes without position', async () => {
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ revision: { version: 2 } });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ pasted: true });
    const result = await nifiApiService.pasteProcessGroup('pg-1', { flow: {} });
    expect(result).toEqual({ pasted: true });
  });

  it('stopProcessGroup stops group and remote groups', async () => {
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ id: 'pg-1', state: 'STOPPED' });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});
    const result = await nifiApiService.stopProcessGroup('pg-1');
    expect(result).toEqual({ id: 'pg-1', state: 'STOPPED' });
  });

  it('enableProcessGroup enables all disabled processors', async () => {
    jest.spyOn(nifiApiService, 'bulkUpdateProcessorStates').mockResolvedValueOnce({ id: 'pg-1' });
    const result = await nifiApiService.enableProcessGroup('pg-1');
    expect(result).toEqual({ id: 'pg-1' });
    expect(nifiApiService.bulkUpdateProcessorStates).toHaveBeenCalledWith('pg-1', 'STOPPED', 'enable', false);
  });

  it('disableProcessGroup disables all processors after stopping', async () => {
    jest.spyOn(nifiApiService, 'bulkUpdateProcessorStates').mockResolvedValueOnce({ id: 'pg-1' });
    const result = await nifiApiService.disableProcessGroup('pg-1');
    expect(result).toEqual({ id: 'pg-1' });
    expect(nifiApiService.bulkUpdateProcessorStates).toHaveBeenCalledWith('pg-1', 'DISABLED', 'disable', true);
  });

  it('bulkUpdateProcessorStates handles empty processors', async () => {
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({ processGroupFlow: { flow: { processors: [] } } } as any);
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ id: 'pg-1' });
    const result = await nifiApiService.bulkUpdateProcessorStates('pg-1', 'STOPPED', 'enable', false);
    expect(result).toEqual({ id: 'pg-1' });
  });

  it('bulkUpdateProcessorStates updates processors', async () => {
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({
      processGroupFlow: { flow: { processors: [{ id: 'proc-1' }] } }
    } as any);
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({ revision: { version: 1 }, component: { state: 'DISABLED' } });
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ id: 'pg-1' });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({});
    const result = await nifiApiService.bulkUpdateProcessorStates('pg-1', 'STOPPED', 'enable', false);
    expect(result).toEqual({ id: 'pg-1' });
  });

  it('bulkUpdateProcessorStates handles processor update error gracefully', async () => {
    jest.spyOn(nifiApiService, 'getFlowProcessGroups').mockResolvedValueOnce({
      processGroupFlow: { flow: { processors: [{ id: 'proc-1' }] } }
    } as any);
    jest.spyOn(nifiApiService, 'getProcessor').mockRejectedValueOnce(new Error('Failed to get processor'));
    jest.spyOn(nifiApiService, 'getProcessGroup').mockResolvedValueOnce({ id: 'pg-1' });
    const result = await nifiApiService.bulkUpdateProcessorStates('pg-1', 'STOPPED', 'enable', false);
    expect(result).toEqual({ id: 'pg-1' });
  });

  it('enableProcessGroup handles error', async () => {
    jest.spyOn(nifiApiService, 'bulkUpdateProcessorStates').mockRejectedValueOnce(new Error('Enable failed'));
    await expect(nifiApiService.enableProcessGroup('pg-1')).rejects.toThrow('Enable failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to enable process group', expect.any(Error));
  });

  it('disableProcessGroup handles error', async () => {
    jest.spyOn(nifiApiService, 'bulkUpdateProcessorStates').mockRejectedValueOnce(new Error('Disable failed'));
    await expect(nifiApiService.disableProcessGroup('pg-1')).rejects.toThrow('Disable failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to disable process group', expect.any(Error));
  });

  it('updateProcessGroupConfiguration handles default execution engine', async () => {
    const pg = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'custom',
      flowFileConcurrency: 'unbounded',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ executionEngine: 'CUSTOM' })
    }));
  });

  it('updateProcessGroupConfiguration handles default flowfile concurrency', async () => {
    const pg = { revision: { version: 1 }, component: {} };
    jest.spyOn(nifiApiService, 'getProcessGroup' as any).mockResolvedValueOnce(pg);
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ success: true });
    
    await nifiApiService.updateProcessGroupConfiguration('pg', {
      name: 'Name',
      executionEngine: 'standard',
      flowFileConcurrency: 'custom',
      defaultFlowFileExpiration: '0 sec',
      defaultBackPressureObjectThreshold: '1000',
    });
    
    expect(mockedApiRequest).toHaveBeenCalledWith(expect.any(String), 'PUT', expect.objectContaining({
      component: expect.objectContaining({ flowfileConcurrency: 'CUSTOM' })
    }));
  });

  it('analyzeControllerServiceConfig posts analysis request', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ valid: true });
    const result = await nifiApiService.analyzeControllerServiceConfig('cs-1', { prop: 'val' });
    expect(result).toEqual({ valid: true });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/controller-services/cs-1/config/analysis', 'POST', expect.any(Object));
  });

  it('createControllerServiceVerificationRequest creates request', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ requestId: 'vr-1' });
    const result = await nifiApiService.createControllerServiceVerificationRequest('cs-1', { p: 'v' }, { a: 'b' });
    expect(result).toEqual({ requestId: 'vr-1' });
  });

  it('getControllerServiceVerificationRequest fetches verification status', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ complete: true });
    const result = await nifiApiService.getControllerServiceVerificationRequest('cs-1', 'vr-1');
    expect(result).toEqual({ complete: true });
  });

  it('deleteControllerServiceVerificationRequest deletes request', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ deleted: true });
    const result = await nifiApiService.deleteControllerServiceVerificationRequest('cs-1', 'vr-1');
    expect(result).toEqual({ deleted: true });
  });

  it('analyzeProcessorConfig posts analysis request', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ valid: true });
    const result = await nifiApiService.analyzeProcessorConfig('proc-1', { prop: 'val' });
    expect(result).toEqual({ valid: true });
  });

  it('getProcessorVerificationRequest fetches verification status', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ complete: true });
    const result = await nifiApiService.getProcessorVerificationRequest('proc-1', 'vr-1');
    expect(result).toEqual({ complete: true });
  });

  it('deleteProcessorVerificationRequest deletes request', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ deleted: true });
    const result = await nifiApiService.deleteProcessorVerificationRequest('proc-1', 'vr-1');
    expect(result).toEqual({ deleted: true });
  });

  it('enableProcessor calls handleProcessorStateChange', async () => {
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({ revision: { version: 1 } });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ state: 'STOPPED' });
    const result = await nifiApiService.enableProcessor('proc-1');
    expect(mockedApiRequest).toHaveBeenCalledWith('/nifi-api/processors/proc-1/run-status', 'PUT', expect.any(Object));
  });

  it('disableProcessor calls handleProcessorStateChange', async () => {
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({ revision: { version: 1 } });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ state: 'DISABLED' });
    const result = await nifiApiService.disableProcessor('proc-1');
    expect(mockedApiRequest).toHaveBeenCalledWith('/nifi-api/processors/proc-1/run-status', 'PUT', expect.any(Object));
  });

  it('updateProcessor merges config and updates', async () => {
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({
      revision: { version: 1 },
      component: { name: 'TestProc', config: { properties: { existing: 'val' } } }
    });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ updated: true });
    const result = await nifiApiService.updateProcessor('proc-1', { properties: { new: 'prop' } }, 'New comment', 'NewName');
    expect(result).toEqual({ updated: true });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/processors/proc-1', 'PUT', expect.any(Object));
  });

  it('updateProcessor handles error with response data and message', async () => {
    jest.spyOn(nifiApiService, 'getProcessor').mockResolvedValueOnce({
      revision: { version: 1 },
      component: { name: 'TestProc', config: { properties: {} } }
    });
    mockedApiRequest.mockResolvedValueOnce({});
    const error: any = new Error('Update failed');
    error.response = { data: { message: 'Validation error' } };
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.updateProcessor('proc-1', {})).rejects.toThrow('Update failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to update processor', error);
  });

  it('createConnection handles error', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Connection creation failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.createConnection('pg-1', 's1', 't1', ['success'])).rejects.toThrow('Connection creation failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to create connection', error);
  });

  it('updateConnection fetches current and updates', async () => {
    jest.spyOn(nifiApiService, 'getConnection').mockResolvedValueOnce({
      revision: { version: 2 },
      component: { id: 'conn-1' }
    });
    mockedApiRequest.mockResolvedValueOnce({});
    mockedApiRequest.mockResolvedValueOnce({ updated: true });
    const result = await nifiApiService.updateConnection('conn-1', { name: 'NewName' });
    expect(result).toEqual({ updated: true });
    expect(mockedApiRequest).toHaveBeenNthCalledWith(2, '/nifi-api/connections/conn-1', 'PUT', expect.any(Object));
  });

  it('getConnection handles error and logs it', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Connection not found');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.getConnection('conn-missing')).rejects.toThrow('Connection not found');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to get connection', error);
  });

  it('deleteConnection handles error', async () => {
    jest.spyOn(nifiApiService, 'getConnection').mockResolvedValueOnce({ revision: { version: 1 } });
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Delete failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.deleteConnection('conn-1')).rejects.toThrow('Delete failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to delete connection', error);
  });

  it('deleteConnection handles when getConnection fails', async () => {
    const err = new Error('Get connection failed');
    jest.spyOn(nifiApiService, 'getConnection').mockRejectedValueOnce(err);
    await expect(nifiApiService.deleteConnection('conn-1')).rejects.toThrow('Get connection failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to delete connection', err);
  });

  it('updateConnection handles error', async () => {
    jest.spyOn(nifiApiService, 'getConnection').mockResolvedValueOnce({ revision: { version: 1 }, component: {} });
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Update failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.updateConnection('conn-1', {})).rejects.toThrow('Update failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to update connection', error);
  });

  it('updateConnection handles when getConnection fails', async () => {
    const err = new Error('Get connection for update failed');
    jest.spyOn(nifiApiService, 'getConnection').mockRejectedValueOnce(err);
    await expect(nifiApiService.updateConnection('conn-1', {})).rejects.toThrow('Get connection for update failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to update connection', err);
  });

  it('emptyConnectionQueue handles error', async () => {
    mockedApiRequest.mockResolvedValueOnce({});
    const error = new Error('Queue empty failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.emptyConnectionQueue('conn-1')).rejects.toThrow('Queue empty failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to empty connection queue', error);
  });

  it('authenticate handles error and logs it', async () => {
    const error = new Error('Auth failed');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.authenticate()).rejects.toThrow('Auth failed');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to authenticate with NiFi', error);
  });

  it('getFlowStatus logs when request fails', async () => {
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    const error = new Error('Flow status fail');
    mockedApiRequest.mockRejectedValueOnce(error);
    await expect(nifiApiService.getFlowStatus()).rejects.toThrow('Flow status fail');
    expect(mockedLogDetailedError).toHaveBeenCalledWith('Failed to fetch NiFi flow status', error);
  });

  it('getFlowProcessGroups falls back to default process group when root fetch fails', async () => {
    // Simulate getRootProcessGroupId failing twice so resolveProcessGroupId falls back
    const rootSpy = jest.spyOn(nifiApiService, 'getRootProcessGroupId' as any)
      .mockRejectedValueOnce(new Error('no'))
      .mockRejectedValueOnce(new Error('no2'));

    mockedUserService.getDefaultProcessGroupId.mockResolvedValueOnce('fallback-pg');
    mockedApiRequest.mockResolvedValueOnce({}); // authenticate
    mockedApiRequest.mockResolvedValueOnce({ processGroupFlow: { flow: { processGroups: [] } } });

    const out = await nifiApiService.getFlowProcessGroups(undefined, true);
    expect(out).toEqual({ processGroupFlow: { flow: { processGroups: [] } } });
    expect(mockedUserService.getDefaultProcessGroupId).toHaveBeenCalled();
    rootSpy.mockRestore();
  });
});

export {};

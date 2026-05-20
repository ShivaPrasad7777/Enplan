import { nifiApiService } from '../src/api/nifi/nifiApiService';

jest.mock('../src/auth/apiRequest', () => ({
  makeAuthenticatedRequest: jest.fn().mockResolvedValue({ ok: true })
}));

const { makeAuthenticatedRequest } = require('../src/auth/apiRequest');

jest.mock('../src/api/nifi/nifiApiService', () => {
  const actual = jest.requireActual('../src/api/nifi/nifiApiService');
  return {
    nifiApiService: {
      ...actual.nifiApiService,
      getProcessor: jest.fn().mockResolvedValue({
        revision: { version: 3 },
        component: { name: 'ExecuteSQL', config: { comments: '' } },
      }),
      updateProcessor: actual.nifiApiService.updateProcessor,
    },
  };
});

describe('nifiApiService.updateProcessor', () => {
  test('builds payload and calls makeAuthenticatedRequest with PUT', async () => {
    const processorId = 'e37eb087-019a-1000-c769-9b94665531f8';
    const config = {
      penaltyDuration: '30 sec',
      yieldDuration: '1 sec',
      bulletinLevel: 'WARN',
      schedulingStrategy: 'TIMER_DRIVEN',
      concurrentlySchedulableTaskCount: 1,
      schedulingPeriod: '0 sec',
      executionNode: 'ALL',
      autoTerminatedRelationships: [],
      retriedRelationships: [],
      properties: { 'Database Connection Pooling Service': 'ControllerService-1' },
    };

    await nifiApiService.updateProcessor(processorId, config, 'test comments');

    expect(makeAuthenticatedRequest).toHaveBeenCalledTimes(1);
    const [url, method, body] = makeAuthenticatedRequest.mock.calls[0];
    expect(url).toBe(`/nifi-api/processors/${processorId}`);
    expect(method).toBe('PUT');
    expect(body).toMatchObject({
      revision: expect.any(Object),
      disconnectedNodeAcknowledged: false,
      component: {
        id: processorId,
        name: 'ExecuteSQL',
        config: {
          penaltyDuration: '30 sec',
          yieldDuration: '1 sec',
          bulletinLevel: 'WARN',
          schedulingStrategy: 'TIMER_DRIVEN',
          concurrentlySchedulableTaskCount: 1,
          schedulingPeriod: '0 sec',
          executionNode: 'ALL',
          autoTerminatedRelationships: [],
          retriedRelationships: [],
          properties: expect.any(Object),
          comments: 'test comments',
        },
      },
    });
  });
});

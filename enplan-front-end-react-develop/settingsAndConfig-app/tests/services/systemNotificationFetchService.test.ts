import { jest } from '@jest/globals';

// Mock common utilities before importing the service under test
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn((csvData: any[], _headerMapping: any, rowParser: any) => csvData.map((r) => rowParser(r))),
  createSqlQueryConfig: jest.fn((...args: any[]) => ({ mocked: true, args })),
}));

// Mock fetchServiceHelper (the module imported relatively by the service file)
jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

import { fetchSystemNotificationsFromApi } from '../../src/services/systemNotificationFetchService';
import * as apiUtils from 'commonApp/apiServiceUtils';
import * as fetchHelper from '../../src/services/fetchServiceHelper';

describe('systemNotificationFetchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('parses CSV-like rows and maps to models (arrays, JSON strings, comma-lists)', async () => {
    const csvRows = [
      { id: '1', frequency_option: 'F1', enable_push_notification: '1', time_of_delivery: '09:00', days_of_delivery: ['Mon', 'Tue'], is_active: 'true', created_at: 'c1', updated_at: 'u1' },
      { id: '2', frequency_option: 'F2', enable_push_notification: 'TRUE', time_of_delivery: '10:00', days_of_delivery: '["Wed","Thu"]', is_active: 'false', created_at: 'c2', updated_at: 'u2' },
      { id: '3', frequency_option: 'F3', enable_push_notification: 't', time_of_delivery: '11:00', days_of_delivery: 'Fri, Sat', is_active: '0', created_at: 'c3', updated_at: 'u3' },
      { id: '4', frequency_option: 'F4', enable_push_notification: false, time_of_delivery: '12:00', days_of_delivery: '', is_active: null, created_at: 'c4', updated_at: 'u4' },
    ];

    // Make executeQueryAndParse call the parseCsvAndMap function that the service passes
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchSystemNotificationsFromApi();

    expect(models).toHaveLength(4);
    expect(models[0]).toMatchObject({ id: '1', frequency: 'F1', enablePush: true, timeOfDelivery: '09:00', daysOfDelivery: ['Mon', 'Tue'], isActive: true });
    expect(models[1].daysOfDelivery).toEqual(['Wed', 'Thu']);
    expect(models[2].daysOfDelivery).toEqual(['Fri', 'Sat']);
    expect(models[3].daysOfDelivery).toEqual([]);

    // Ensure createSqlQueryConfig was called to build the query config
    expect((apiUtils.createSqlQueryConfig as unknown as jest.Mock).mock.calls.length).toBeGreaterThan(0);
  });

  it('returns empty array when csvData is empty', async () => {
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap([]) : [];
      }
    );

    const models = await fetchSystemNotificationsFromApi();
    expect(models).toEqual([]);
  });

  it('uses mapRecordsToModels when records path is used', async () => {
    const records = [
      { id: '100', frequency_option: 'G', enable_push_notification: false, time_of_delivery: '08:00', days_of_delivery: ['A'], is_active: true, created_at: 'c', updated_at: 'u' },
    ];

    // Simulate an executeQueryAndParse implementation that calls the mapRecordsToModels callback
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
        return mapRecordsToModels(records as any);
      }
    );

    const models = await fetchSystemNotificationsFromApi();
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({ id: '100', frequency: 'G', enablePush: false, daysOfDelivery: ['A'] });
  });

  it('handles days_of_delivery property throwing when accessed (outer try-catch)', async () => {
    const bad = { id: '200', frequency_option: 'H', enable_push_notification: 'false', time_of_delivery: '07:00', is_active: 'true', created_at: 'c', updated_at: 'u' } as any;
    Object.defineProperty(bad, 'days_of_delivery', {
      get: () => {
        throw new Error('boom');
      },
      enumerable: false,
    });

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
        return mapRecordsToModels([bad] as any);
      }
    );

    const models = await fetchSystemNotificationsFromApi();
    expect(models).toHaveLength(1);
    expect(models[0].daysOfDelivery).toEqual([]);
  });

  it('parses multiple boolean representations for enable_push_notification correctly', async () => {
    const csvRows = [
      { id: '10', frequency_option: 'B', enable_push_notification: true, time_of_delivery: '', days_of_delivery: '', is_active: true },
      { id: '11', frequency_option: 'C', enable_push_notification: 't', time_of_delivery: '', days_of_delivery: '', is_active: '1' },
      { id: '12', frequency_option: 'D', enable_push_notification: 'TRUE', time_of_delivery: '', days_of_delivery: '', is_active: 'false' },
      { id: '13', frequency_option: 'E', enable_push_notification: '0', time_of_delivery: '', days_of_delivery: '', is_active: null },
    ];

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchSystemNotificationsFromApi();
    expect(models.map((m) => m.enablePush)).toEqual([true, true, true, false]);
  });

  it('handles JSON.parse returning non-array (falls back to comma split)', async () => {
    const csvRows = [
      { id: '20', frequency_option: 'J', enable_push_notification: 'true', time_of_delivery: '', days_of_delivery: '"notanarray"', is_active: 'true' },
    ];

    // Force parseCsvToDtos to return a DTO where days_of_delivery is a JSON string that parses to a string
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchSystemNotificationsFromApi();
    // When JSON.parse returns a primitive (string), code uses comma split on the trimmed original string
    expect(models[0].daysOfDelivery).toEqual(['"notanarray"']);
  });
});

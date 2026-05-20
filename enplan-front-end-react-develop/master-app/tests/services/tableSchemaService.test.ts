import { jest } from '@jest/globals';
import * as tableSchemaService from '../../src/services/tableSchemaService';

describe('tableSchemaService', () => {
  const origFetch = (global as any).fetch;
  const origConsoleError = console.error;

  beforeEach(() => {
    (global as any).fetch = jest.fn();
    console.error = jest.fn();
  });

  afterEach(() => {
    (global as any).fetch = origFetch;
    console.error = origConsoleError;
    jest.resetAllMocks();
  });

  test('getMasterTables returns array when response.data is array', async () => {
    const mockData = [{ id: 1 }];
    (global as any).fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ data: mockData })
    });

    const res = await tableSchemaService.getMasterTables();
    expect(res).toEqual(mockData);

    // verify correct endpoint and request body
    expect((global as any).fetch).toHaveBeenCalledTimes(1);
    const [calledUrl, opts] = (global as any).fetch.mock.calls[0];
    expect(calledUrl).toContain('/api/v1/data/MasterTables/GetMasterTables');
    expect(opts.method).toBe('POST');
    expect(opts.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(opts.body)).toEqual({});
  });

  test('getMasterTables returns [] when response.data is not array', async () => {
    (global as any).fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ data: { something: 'nope' } })
    });

    const res = await tableSchemaService.getMasterTables();
    expect(res).toEqual([]);
  });

  test('getMasterTables returns [] and logs on fetch error', async () => {
    const err = new Error('network');
    (global as any).fetch.mockRejectedValue(err);

    const res = await tableSchemaService.getMasterTables();
    expect(res).toEqual([]);
    expect(console.error).toHaveBeenCalled();
    const call = (console.error as jest.Mock).mock.calls[0][0];
    expect(call).toContain('getMasterTables failed');
  });

  test('getTablesSchema default params and success path', async () => {
    const mockData = [{ name: 't' }];
    (global as any).fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ data: mockData })
    });

    const res = await tableSchemaService.getTablesSchema();
    expect(res).toEqual(mockData);

    expect((global as any).fetch).toHaveBeenCalledTimes(1);
    const [calledUrl, opts] = (global as any).fetch.mock.calls[0];
    expect(calledUrl).toContain('/api/v1/data/Data/GetTablesSchema');
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body)).toEqual({ tableType: 1, includeColumns: true });
  });

  test('getTablesSchema with explicit params sends them in body', async () => {
    (global as any).fetch.mockResolvedValue({
      json: jest.fn().mockResolvedValue({ data: [] })
    });

    await tableSchemaService.getTablesSchema(2, false);
    const [, opts] = (global as any).fetch.mock.calls[0];
    expect(JSON.parse(opts.body)).toEqual({ tableType: 2, includeColumns: false });
  });

  test('getTablesSchema returns [] when non-array and logs on error', async () => {
    // non-array
    (global as any).fetch.mockResolvedValueOnce({ json: jest.fn().mockResolvedValue({ data: {} }) });
    const r1 = await tableSchemaService.getTablesSchema(3, true);
    expect(r1).toEqual([]);

    // error
    const err = new Error('boom');
    (global as any).fetch.mockRejectedValueOnce(err);
    const r2 = await tableSchemaService.getTablesSchema(1, true);
    expect(r2).toEqual([]);
    expect(console.error).toHaveBeenCalled();
  });

  test('default export has functions', () => {
    const def = (tableSchemaService as any).default;
    expect(def.getMasterTables).toBeDefined();
    expect(def.getTablesSchema).toBeDefined();
  });
});

import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { fetchSmsGatewaysFromApi } from '../../src/services/smsGatewayFetchService';

jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(() => ({})),
  createApiPayload: jest.fn(() => ({})),
}));

describe('smsGatewayFetchService', () => {
  let mockAxios: MockAdapter;
  const API_URL = process.env.REACT_APP_DATA_API_URL || 'https://localhost:3000';
  const API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
    jest.clearAllMocks();
    process.env.REACT_APP_DATA_API_URL = 'https://localhost:3000';
  });

  afterEach(() => {
    mockAxios.restore();
  });

  it('returns empty array when REACT_APP_DATA_API_URL not set', async () => {
    const original = process.env.REACT_APP_DATA_API_URL;
    delete (process.env as any).REACT_APP_DATA_API_URL;

    const res = await fetchSmsGatewaysFromApi();

    expect(res).toEqual([]);

    process.env.REACT_APP_DATA_API_URL = original;
  });

  it('returns records when entry.value is array', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        { key: 'sms_gateway', value: [{ gateway_id: '1', name: 'G1' }] },
      ],
    };
    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toHaveLength(1);
    expect(res[0]).toMatchObject({ gateway_id: '1', name: 'G1' });
  });

  it('returns records when entry.value has records property', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        { key: 'sms_gateway', value: { records: [{ gateway_id: '2', name: 'G2' }] } },
      ],
    };
    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toHaveLength(1);
    expect(res[0].gateway_id).toBe('2');
  });

  it('parses csvData with quoted values and strips quotes', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        {
          key: 'sms_gateway',
          value: {
            csvData: [
              'gateway_id|name',
              "'3'|'Name with \"quotes\"'",
              '4|Unquoted',
            ],
          },
        },
      ],
    };

    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toHaveLength(2);
    expect(res[0].gateway_id).toBe('3');
    expect(res[0].name).toBe('Name with "quotes"');
    expect(res[1].gateway_id).toBe('4');
  });

  it('returns empty array when csvData only has header', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        { key: 'sms_gateway', value: { csvData: ['gateway_id|name'] } },
      ],
    };
    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toHaveLength(0);
  });

  it('falls back to root.results[0].records', async () => {
    const mockResponse = { results: [{ records: [{ gateway_id: '5', name: 'G5' }] }] };
    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toHaveLength(1);
    expect(res[0].gateway_id).toBe('5');
  });

  it('falls back to root.records', async () => {
    const mockResponse = { records: [{ gateway_id: '6', name: 'G6' }] };
    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toHaveLength(1);
    expect(res[0].gateway_id).toBe('6');
  });

  it('returns empty array when status not Ok or unexpected shape', async () => {
    const mockResponse = { status: 'Error', data: [] };
    mockAxios.onPost().reply(200, mockResponse);

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toEqual([]);
  });

  it('handles network or axios errors and returns empty array', async () => {
    mockAxios.onPost().networkError();

    const res = await fetchSmsGatewaysFromApi();
    expect(res).toEqual([]);
  });
});

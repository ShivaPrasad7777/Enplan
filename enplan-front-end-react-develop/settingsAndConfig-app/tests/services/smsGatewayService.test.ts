import axios from 'axios';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock the fetch service module that's imported by smsGatewayService
jest.mock('../../src/services/smsGatewayFetchService');
import smsGatewayFetchService from '../../src/services/smsGatewayFetchService';

import smsGatewayService from '../../src/services/smsGatewayService';
import { SmsCredentials } from '../../src/services/smsGatewayService';

describe('smsGatewayService', () => {
  const envBackup = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...envBackup };
  });

  afterAll(() => {
    process.env = envBackup;
  });

  test('fetchSmsGateways maps dotnet returned entries', async () => {
    const mockFetch = (smsGatewayFetchService as any).fetchSmsGatewaysFromApi as jest.MockedFunction<any>;
    mockFetch.mockResolvedValue([{ gateway_id: '2', name: 'Example' }]);

    const result = await smsGatewayService.fetchSmsGateways();
    expect(result).toEqual([{ gateway_id: 2, name: 'Example' }]);
    expect(mockFetch).toHaveBeenCalled();
  });

  test('fetchSmsGateways handles null return from dotnet service', async () => {
    const mockFetch = (smsGatewayFetchService as any).fetchSmsGatewaysFromApi as jest.MockedFunction<any>;
    mockFetch.mockResolvedValue(null);

    const result = await smsGatewayService.fetchSmsGateways();
    expect(result).toEqual([]);
  });

  test('fetchSmsGateways falls back to axios.get when dotnet fetch fails and returns data', async () => {
    const mockFetch = (smsGatewayFetchService as any).fetchSmsGatewaysFromApi as jest.MockedFunction<any>;
    mockFetch.mockRejectedValue(new Error('dotnet down'));

    mockedAxios.get.mockResolvedValue({ data: [{ gateway_id: 3, name: 'Fallback' }] } as any);

    const result = await smsGatewayService.fetchSmsGateways();
    expect(mockedAxios.get).toHaveBeenCalled();
    expect(result).toEqual([{ gateway_id: 3, name: 'Fallback' }]);
  });

  test('fetchSmsGateways fallback returns empty array when axios returns no data', async () => {
    const mockFetch = (smsGatewayFetchService as any).fetchSmsGatewaysFromApi as jest.MockedFunction<any>;
    mockFetch.mockRejectedValue(new Error('dotnet down'));

    mockedAxios.get.mockResolvedValue({} as any);

    const result = await smsGatewayService.fetchSmsGateways();
    expect(result).toEqual([]);
  });

  test('validateTwilio posts correct payload using REACT_APP_CHANNEL_API_URL', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://channel.example';
    const creds: SmsCredentials = { account_sid: 'AC123', auth_token: 'T', phone_number: '+100' };

    mockedAxios.post.mockResolvedValue({ status: 200 } as any);

    const resp = await smsGatewayService.validateTwilio(creds);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://channel.example/api/sms-gateway/twilio/validate',
      { accountSid: 'AC123', authToken: 'T', phoneNumber: '+100' },
      { withCredentials: true }
    );
    expect(resp).toBeDefined();
  });

  test('validateNexmo posts correct payload using REACT_APP_PROXY_URL with localhost replacement', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://localhost:3000/app';
    const creds: SmsCredentials = { api_key: 'K', api_secret: 'S', brand_name: 'Brand' };

    mockedAxios.post.mockResolvedValue({ status: 200 } as any);

    await smsGatewayService.validateNexmo(creds);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8099/app/api/sms-gateway/nexmo/validate',
      { apiKey: 'K', apiSecret: 'S', brandName: 'Brand' },
      { withCredentials: true }
    );
  });

  test('saveSmsCredentials posts to default base when no env vars present', async () => {
    delete process.env.REACT_APP_CHANNEL_API_URL;
    delete process.env.REACT_APP_PROXY_URL;
    delete process.env.REACT_APP_DATA_API_URL;

    const creds: SmsCredentials = { id: 1, gateway_name: 'g' };
    mockedAxios.post.mockResolvedValue({ status: 201 } as any);

    await smsGatewayService.saveSmsCredentials(creds);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8099/api/sms-gateway/credentials',
      creds,
      { withCredentials: true }
    );
  });

  test('validateTwilio handles missing fields (undefined values) and still calls axios', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example';

    // Pass an empty object cast to SmsCredentials to exercise undefined fields
    const creds = {} as SmsCredentials;
    mockedAxios.post.mockResolvedValue({ status: 200 } as any);

    const result = await smsGatewayService.validateTwilio(creds);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://data.example/api/sms-gateway/twilio/validate',
      { accountSid: undefined, authToken: undefined, phoneNumber: undefined },
      { withCredentials: true }
    );
    expect(result).toBeDefined();
  });

  test('validateNexmo uses proxy as-is when REACT_APP_PROXY_URL does not include localhost', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://proxy.example';
    const creds: SmsCredentials = { api_key: 'K2', api_secret: 'S2', brand_name: 'Brand2' };

    mockedAxios.post.mockResolvedValue({ status: 200 } as any);

    await smsGatewayService.validateNexmo(creds);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://proxy.example/api/sms-gateway/nexmo/validate',
      { apiKey: 'K2', apiSecret: 'S2', brandName: 'Brand2' },
      { withCredentials: true }
    );
  });

  test('validateNexmo executes both proxy include and not-include branches in same test', async () => {
    // First call with localhost to hit the replace branch
    process.env.REACT_APP_PROXY_URL = 'http://localhost:4000/app';
    mockedAxios.post.mockResolvedValue({ status: 200 } as any);
    await smsGatewayService.validateNexmo({ api_key: 'A', api_secret: 'B', brand_name: 'C' } as SmsCredentials);

    // Then call with a non-localhost proxy to hit the direct return branch
    process.env.REACT_APP_PROXY_URL = 'https://proxy2.example';
    mockedAxios.post.mockResolvedValue({ status: 200 } as any);
    await smsGatewayService.validateNexmo({ api_key: 'A2', api_secret: 'B2', brand_name: 'C2' } as SmsCredentials);

    expect(mockedAxios.post).toHaveBeenCalled();
  });
});

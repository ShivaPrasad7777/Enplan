import axios from 'axios';
import { fetchSmtpConfigsFromApi } from '../smtpConfigFetchService';
import MockAdapter from 'axios-mock-adapter';

jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(() => ({})),
  createApiPayload: jest.fn(() => ({})),
  parseCsvToDtos: jest.fn((csvData, headerMapping, factory) => {
    if (csvData.length < 2) return [];
    const headers = csvData[0].split('|');
    const rows = csvData.slice(1);
    return rows.map((row: string) => {
      const values = row.split('|').map(v => v.replace(/^'|'$/g, ''));
      const obj: any = {};
      headers.forEach((header, idx) => {
        obj[header] = values[idx];
      });
      return factory(obj);
    });
  }),
}));

describe('smtpConfigFetchService', () => {
  let mockAxios: MockAdapter;
  const API_URL = process.env.REACT_APP_DATA_API_URL || 'https://localhost:3000';
  const API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
    jest.clearAllMocks();
  });

  afterEach(() => {
    mockAxios.restore();
  });

  it('fetches SMTP configs successfully from csvData', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        {
          key: 'smtp_config',
          value: {
            csvData: [
              'id|provider|smtp_server|port|encryption|username|password|from_email|is_active|created_at|updated_at',
              "3|'Outlook'|'smtp-mail.outlook.com'|587|'STARTTLS'|'test@example.com'|'password123'|'test@example.com'|True|'2025-01-01'|'2025-01-01'",
            ],
            hasHeaders: true,
            recordsCount: 1,
          },
        },
      ],
    };

    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    const result = await fetchSmtpConfigsFromApi();

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: '3',
      provider: 'Outlook',
      smtp_server: 'smtp-mail.outlook.com',
      port: 587,
      encryption: 'STARTTLS',
      username: 'test@example.com',
      password: 'password123',
      from_email: 'test@example.com',
      is_active: true,
    });
  });

  it('fetches SMTP configs successfully from records', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        {
          key: 'smtp_config',
          value: {
            records: [
              {
                id: '3',
                provider: 'Outlook',
                smtp_server: 'smtp-mail.outlook.com',
                port: 587,
                encryption: 'STARTTLS',
                username: 'test@example.com',
                password: 'password123',
                from_email: 'test@example.com',
                is_active: true,
                created_at: '2025-01-01',
                updated_at: '2025-01-01',
              },
            ],
          },
        },
      ],
    };

    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    const result = await fetchSmtpConfigsFromApi();

    expect(result).toHaveLength(1);
    expect(result[0].provider).toBe('Outlook');
  });

  it('returns empty array when no data found', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        {
          key: 'smtp_config',
          value: {
            csvData: ['id|provider|smtp_server|port|encryption|username|password|from_email|is_active|created_at|updated_at'],
          },
        },
      ],
    };

    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    const result = await fetchSmtpConfigsFromApi();

    expect(result).toHaveLength(0);
  });

  it('returns empty array on API error', async () => {
    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(500, { error: 'Internal Server Error' });

    const result = await fetchSmtpConfigsFromApi();

    expect(result).toHaveLength(0);
  });

  it('returns empty array when API_URL is not configured', async () => {
    const originalEnv = process.env.REACT_APP_DATA_API_URL;
    delete (process.env as any).REACT_APP_DATA_API_URL;

    const result = await fetchSmtpConfigsFromApi();

    expect(result).toHaveLength(0);

    process.env.REACT_APP_DATA_API_URL = originalEnv;
  });

  it('parses boolean values correctly', async () => {
    const mockResponse = {
      status: 'Ok',
      data: [
        {
          key: 'smtp_config',
          value: {
            csvData: [
              'id|provider|smtp_server|port|encryption|username|password|from_email|is_active|created_at|updated_at',
              "3|'Outlook'|'smtp-mail.outlook.com'|587|'STARTTLS'|'test@example.com'|'password123'|'test@example.com'|True|'2025-01-01'|'2025-01-01'",
            ],
          },
        },
      ],
    };

    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    const result = await fetchSmtpConfigsFromApi();

    expect(result[0].is_active).toBe(true);
    expect(result[0].is_enable).toBe(true);
  });
});


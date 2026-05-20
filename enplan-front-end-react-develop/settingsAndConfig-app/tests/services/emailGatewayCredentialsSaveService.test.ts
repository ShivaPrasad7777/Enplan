import * as svc from '../../src/services/emailGatewayCredentialsSaveService';
import * as serviceUtils from '../../src/services/serviceUtils';
import { quoteString, formatTimestamp } from '../../src/utils/saveServiceUtils';

// Mock external dependencies
jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((h: string, r: string, t: string, u: string) => ({ headers: h, row: r, tableName: t, uniqueColumn: u })),
  makeSaveApiCall: jest.fn(async () => ({ ok: true })),
  logSaveSuccess: jest.fn(),
  buildCsvFromColumns: jest.fn((columns: any[]) => ({ 
    headers: columns.filter((c: any) => c.include).map((c: any) => c.name).join('|'), 
    row: columns.filter((c: any) => c.include).map((c: any) => String(c.value)).join('|') 
  })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
}));

jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((s: string) => `"${s}"`),
  formatTimestamp: jest.fn(() => "'2024-01-01 00:00:00'"),
}));

describe('emailGatewayCredentialsSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildEmailGatewayCredentialsCsv', () => {
    test('new operation (n): includes all fields with proper defaults', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'test_token',
        from_email: 'test@example.com',
        gateway_name: 'MailerSend',
        client_id: 'client123',
        idp_url: 'https://idp.example.com',
        is_active: true,
      };

      const { headers, row } = svc.buildEmailGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(headers).toContain('api_token');
      expect(headers).toContain('from_email');
      expect(headers).toContain('gateway_name');
      expect(headers).toContain('client_id');
      expect(headers).toContain('idp_url');
      expect(headers).toContain('is_active');
      expect(headers).toContain('created_at');
      expect(headers).toContain('updated_at');

      expect(row).toContain('n');
      expect(row).toContain('"test_token"');
      expect(row).toContain('"test@example.com"');
      expect(row).toContain('"MailerSend"');
      expect(row).toContain('"client123"');
      expect(row).toContain('"https://idp.example.com"');
      expect(row).toContain('true');
      expect(row).toContain("'2024-01-01 00:00:00'");

      // Verify id is empty for new operation
      const headerParts = headers.split('|');
      const rowParts = row.split('|');
      const idIndex = headerParts.indexOf('id');
      expect(rowParts[idIndex]).toBe('');

      expect(quoteString).toHaveBeenCalled();
      expect(formatTimestamp).toHaveBeenCalled();
    });

    test('new operation with minimal required fields', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const { headers, row } = svc.buildEmailGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('api_token');
      expect(headers).toContain('from_email');
      expect(headers).toContain('is_active');
      expect(headers).toContain('created_at');
      expect(headers).toContain('updated_at');

      // Optional fields should not be present
      expect(headers).not.toContain('gateway_name');
      expect(headers).not.toContain('client_id');
      expect(headers).not.toContain('idp_url');

      expect(row).toContain('"token"');
      expect(row).toContain('"from@example.com"');
      expect(row).toContain('true'); // default is_active for new
    });

    test('new operation: is_active defaults to true when undefined', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const { row } = svc.buildEmailGatewayCredentialsCsv(form, 'n');
      expect(row).toContain('true');
    });

    test('new operation: respects explicit is_active false', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
        is_active: false,
      };

      const { row } = svc.buildEmailGatewayCredentialsCsv(form, 'n');
      expect(row).toContain('false');
    });

    test('update operation (u): includes id and updated_at but not created_at', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 42,
        api_token: 'updated_token',
        from_email: 'updated@example.com',
        gateway_name: 'UpdatedGateway',
        is_active: false,
      };

      const { headers, row } = svc.buildEmailGatewayCredentialsCsv(form, 'u');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(headers).toContain('updated_at');
      expect(headers).not.toContain('created_at');

      expect(row).toContain('u');
      expect(row).toContain('42');
      expect(row).toContain('false');
      expect(row).toContain("'2024-01-01 00:00:00'");
    });

    test('update operation: throws error when id is missing', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      expect(() => svc.buildEmailGatewayCredentialsCsv(form, 'u')).toThrow('id is required for update/delete operations');
    });

    test('update operation: is_active defaults to false when undefined', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 10,
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const { row } = svc.buildEmailGatewayCredentialsCsv(form, 'u');
      expect(row).toContain('false');
    });

    test('delete operation (d): includes id, no timestamps', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 99,
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const { headers, row } = svc.buildEmailGatewayCredentialsCsv(form, 'd');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(headers).not.toContain('created_at');
      expect(headers).not.toContain('updated_at');

      expect(row).toContain('d');
      expect(row).toContain('99');
      expect(row).toContain('false'); // is_active defaults to false for delete
    });

    test('delete operation: throws error when id is missing', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      expect(() => svc.buildEmailGatewayCredentialsCsv(form, 'd')).toThrow('id is required for update/delete operations');
    });

    test('delete operation: accepts id as 0', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 0,
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const { row } = svc.buildEmailGatewayCredentialsCsv(form, 'd');
      expect(row).toContain('0');
    });

    test('optional fields: null values are excluded', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
        gateway_name: null as any,
        client_id: null as any,
        idp_url: null as any,
      };

      const { headers } = svc.buildEmailGatewayCredentialsCsv(form, 'n');

      expect(headers).not.toContain('gateway_name');
      expect(headers).not.toContain('client_id');
      expect(headers).not.toContain('idp_url');
    });

    test('optional fields: undefined values are excluded', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
        gateway_name: undefined,
        client_id: undefined,
        idp_url: undefined,
      };

      const { headers } = svc.buildEmailGatewayCredentialsCsv(form, 'n');

      expect(headers).not.toContain('gateway_name');
      expect(headers).not.toContain('client_id');
      expect(headers).not.toContain('idp_url');
    });

    test('optional fields: empty string values are included and quoted', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
        gateway_name: '',
        client_id: '',
        idp_url: '',
      };

      const { headers, row } = svc.buildEmailGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('gateway_name');
      expect(headers).toContain('client_id');
      expect(headers).toContain('idp_url');
      expect(row).toContain('""');
    });

    test('builds CSV with proper column count and structure', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 5,
        api_token: 'token',
        from_email: 'from@example.com',
        gateway_name: 'Gateway',
        client_id: 'client',
        idp_url: 'https://idp.com',
        is_active: true,
      };

      const { headers, row } = svc.buildEmailGatewayCredentialsCsv(form, 'u');

      const headerParts = headers.split('|');
      const rowParts = row.split('|');

      expect(headerParts.length).toBe(rowParts.length);
      expect(headerParts.length).toBeGreaterThan(0);
    });
  });

  describe('saveEmailGatewayCredentials', () => {
    test('calls service utils with correct parameters for new operation', async () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
        gateway_name: 'TestGateway',
      };

      const result = await svc.saveEmailGatewayCredentials(form, 'n');

      expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'email_gateway_credentials',
        'id'
      );
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({ tableName: 'email_gateway_credentials' }),
        'Save Email Gateway Credentials'
      );
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Email gateway credentials',
        'TestGateway',
        expect.objectContaining({
          'Gateway Name': 'TestGateway',
          'From Email': 'from@example.com',
          'Is Active': undefined,
        })
      );
      expect(result).toEqual({ ok: true });
    });

    test('calls service utils with correct parameters for update operation', async () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 10,
        api_token: 'updated_token',
        from_email: 'updated@example.com',
        gateway_name: 'UpdatedGateway',
        is_active: false,
      };

      await svc.saveEmailGatewayCredentials(form, 'u');

      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Email gateway credentials',
        'UpdatedGateway',
        expect.objectContaining({
          'Is Active': false,
        })
      );
    });

    test('uses default gateway name "MailerSend" when not provided', async () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      await svc.saveEmailGatewayCredentials(form, 'n');

      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Email gateway credentials',
        'MailerSend',
        expect.any(Object)
      );
    });

    test('propagates errors from makeSaveApiCall', async () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const error = new Error('Network error');
      (serviceUtils.makeSaveApiCall as jest.Mock).mockRejectedValueOnce(error);

      await expect(svc.saveEmailGatewayCredentials(form, 'n')).rejects.toThrow('Network error');
    });

    test('handles delete operation correctly', async () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        id: 50,
        api_token: 'token',
        from_email: 'from@example.com',
      };

      await svc.saveEmailGatewayCredentials(form, 'd');

      expect(serviceUtils.createSaveApiBody).toHaveBeenCalled();
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalled();
    });

    test('returns response from makeSaveApiCall', async () => {
      const mockResponse = { ok: true, data: { id: 123 } };
      (serviceUtils.makeSaveApiCall as jest.Mock).mockResolvedValueOnce(mockResponse);

      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      const result = await svc.saveEmailGatewayCredentials(form, 'n');
      expect(result).toEqual(mockResponse);
    });
  });

  describe('OperationType', () => {
    test('accepts valid operation types', () => {
      const form: svc.EmailGatewayCredentialsFormData = {
        api_token: 'token',
        from_email: 'from@example.com',
      };

      expect(() => svc.buildEmailGatewayCredentialsCsv(form, 'n' as svc.OperationType)).not.toThrow();

      const formWithId: svc.EmailGatewayCredentialsFormData = {
        ...form,
        id: 1,
      };
      expect(() => svc.buildEmailGatewayCredentialsCsv(formWithId, 'u' as svc.OperationType)).not.toThrow();
      expect(() => svc.buildEmailGatewayCredentialsCsv(formWithId, 'd' as svc.OperationType)).not.toThrow();
    });
  });
});

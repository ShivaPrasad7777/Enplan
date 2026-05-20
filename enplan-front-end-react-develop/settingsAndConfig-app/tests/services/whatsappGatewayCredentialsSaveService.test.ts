import * as svc from '../../src/services/whatsappGatewayCredentialsSaveService';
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
  quoteString: jest.fn((s: string) => `'${s}'`),
  formatTimestamp: jest.fn(() => "'2024-01-01 00:00:00'"),
}));

describe('whatsappGatewayCredentialsSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildWhatsappGatewayCredentialsCsv', () => {
    test('new operation (n): includes all fields with proper defaults', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123456',
        auth_token: 'secret_token',
        phone_number: '+1234567890',
        is_active: true,
      };

      const { headers, row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(headers).toContain('gateway_name');
      expect(headers).toContain('account_sid');
      expect(headers).toContain('auth_token');
      expect(headers).toContain('phone_number');
      expect(headers).toContain('is_active');
      expect(headers).toContain('created_at');
      expect(headers).toContain('updated_at');

      expect(row).toContain('n');
      expect(row).toContain("'Twilio'");
      expect(row).toContain("'AC123456'");
      expect(row).toContain("'secret_token'");
      expect(row).toContain("'+1234567890'");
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

    test('uses default operation when op parameter is omitted', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      // Call without op to exercise the default parameter
      const { headers, row } = (svc.buildWhatsappGatewayCredentialsCsv as any)(form);
      expect(row).toContain('n');
      expect(headers).toContain('gateway_name');
    });

    test('new operation with minimal required fields', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      const { headers, row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('gateway_name');
      expect(headers).toContain('is_active');
      expect(headers).toContain('created_at');
      expect(headers).toContain('updated_at');

      expect(row).toContain("'Twilio'");
      expect(row).toContain('true'); // default is_active for new
    });

    test('new operation: is_active defaults to true when undefined', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      const { row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');
      expect(row).toContain('true');
    });

    test('new operation: respects explicit is_active false', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        is_active: false,
      };

      const { row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');
      expect(row).toContain('false');
    });

    test('update operation (u): includes id and updated_at but not created_at', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 42,
        gateway_name: 'Twilio',
        account_sid: 'AC_updated',
        auth_token: 'updated_token',
        phone_number: '+9876543210',
        is_active: false,
      };

      const { headers, row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'u');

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
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      expect(() => svc.buildWhatsappGatewayCredentialsCsv(form, 'u')).toThrow('id is required for update/delete operations');
    });

    test('update operation: is_active defaults to false when undefined', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 10,
        gateway_name: 'Twilio',
      };

      const { row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'u');
      expect(row).toContain('false');
    });

    test('delete operation (d): includes id, no timestamps', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 99,
        gateway_name: 'Twilio',
      };

      const { headers, row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'd');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(headers).not.toContain('created_at');
      expect(headers).not.toContain('updated_at');

      expect(row).toContain('d');
      expect(row).toContain('99');
      expect(row).toContain('false'); // is_active defaults to false for delete
    });

    test('delete operation: throws error when id is missing', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      expect(() => svc.buildWhatsappGatewayCredentialsCsv(form, 'd')).toThrow('id is required for update/delete operations');
    });

    test('delete operation: accepts id as 0', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 0,
        gateway_name: 'Twilio',
      };

      const { row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'd');
      expect(row).toContain('0');
    });

    test('optional fields: null values are excluded', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: null as any,
        auth_token: null as any,
        phone_number: null as any,
      };

      const { headers } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('gateway_name');
      expect(headers).not.toContain('account_sid');
      expect(headers).not.toContain('auth_token');
      expect(headers).not.toContain('phone_number');
    });

    test('optional fields: undefined values are excluded', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: undefined,
        auth_token: undefined,
        phone_number: undefined,
      };

      const { headers } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('gateway_name');
      expect(headers).not.toContain('account_sid');
      expect(headers).not.toContain('auth_token');
      expect(headers).not.toContain('phone_number');
    });

    test('optional fields: empty string values are included and quoted', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: '',
        account_sid: '',
        auth_token: '',
        phone_number: '',
      };

      const { headers, row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'n');

      expect(headers).toContain('gateway_name');
      expect(headers).toContain('account_sid');
      expect(headers).toContain('auth_token');
      expect(headers).toContain('phone_number');
      expect(row).toContain("''");
    });

    test('builds CSV with proper column count and structure', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 5,
        gateway_name: 'Twilio',
        account_sid: 'AC123',
        auth_token: 'token',
        phone_number: '+123',
        is_active: true,
      };

      const { headers, row } = svc.buildWhatsappGatewayCredentialsCsv(form, 'u');

      const headerParts = headers.split('|');
      const rowParts = row.split('|');

      expect(headerParts.length).toBe(rowParts.length);
      expect(headerParts.length).toBeGreaterThan(0);
    });
  });

  describe('saveWhatsappGatewayCredentials', () => {
    test('calls service utils with correct parameters for new operation', async () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
        auth_token: 'token',
        phone_number: '+123456',
      };

      const result = await svc.saveWhatsappGatewayCredentials(form, 'n');

      expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'whatsapp_gateway_credentials',
        'id'
      );
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({ tableName: 'whatsapp_gateway_credentials' }),
        'Save Whatsapp Gateway Credentials'
      );
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Whatsapp gateway credentials',
        'Twilio',
        expect.objectContaining({
          Gateway: 'Twilio',
        })
      );
      expect(result).toEqual({ ok: true });
    });

    test('calls service utils with correct parameters for update operation', async () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 10,
        gateway_name: 'Twilio',
        account_sid: 'AC_updated',
        is_active: false,
      };

      await svc.saveWhatsappGatewayCredentials(form, 'u');

      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Whatsapp gateway credentials',
        'Twilio',
        expect.any(Object)
      );
    });

    test('uses "new" as default gateway name when not provided', async () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: '',
      };

      await svc.saveWhatsappGatewayCredentials(form, 'n');

      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Whatsapp gateway credentials',
        'new',
        expect.any(Object)
      );
    });

    test('propagates errors from makeSaveApiCall', async () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      const error = new Error('Network error');
      (serviceUtils.makeSaveApiCall as jest.Mock).mockRejectedValueOnce(error);

      await expect(svc.saveWhatsappGatewayCredentials(form, 'n')).rejects.toThrow('Network error');
    });

    test('handles delete operation correctly', async () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        id: 50,
        gateway_name: 'Twilio',
      };

      await svc.saveWhatsappGatewayCredentials(form, 'd');

      expect(serviceUtils.createSaveApiBody).toHaveBeenCalled();
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalled();
    });

    test('returns response from makeSaveApiCall', async () => {
      const mockResponse = { ok: true, data: { id: 123 } };
      (serviceUtils.makeSaveApiCall as jest.Mock).mockResolvedValueOnce(mockResponse);

      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      const result = await svc.saveWhatsappGatewayCredentials(form, 'n');
      expect(result).toEqual(mockResponse);
    });

    test('save uses default operation when op parameter is omitted', async () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      await (svc.saveWhatsappGatewayCredentials as any)(form);

      // When op is omitted the default should be used and makeSaveApiCall still called
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith(
        'Whatsapp gateway credentials',
        'Twilio',
        expect.any(Object)
      );
    });

    test('console.debug is called with form details', async () => {
      const consoleSpy = jest.spyOn(console, 'debug').mockImplementation();

      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      await svc.saveWhatsappGatewayCredentials(form, 'n');

      expect(consoleSpy).toHaveBeenCalledWith(
        '[whatsappGatewayCredentialsSaveService] save called',
        expect.objectContaining({
          form,
          op: 'n',
        })
      );

      consoleSpy.mockRestore();
    });
  });

  describe('OperationType', () => {
    test('accepts valid operation types', () => {
      const form: svc.WhatsappGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      expect(() => svc.buildWhatsappGatewayCredentialsCsv(form, 'n' as svc.OperationType)).not.toThrow();

      const formWithId: svc.WhatsappGatewayCredentialsFormData = {
        ...form,
        id: 1,
      };
      expect(() => svc.buildWhatsappGatewayCredentialsCsv(formWithId, 'u' as svc.OperationType)).not.toThrow();
      expect(() => svc.buildWhatsappGatewayCredentialsCsv(formWithId, 'd' as svc.OperationType)).not.toThrow();
    });
  });
});

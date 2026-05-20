import {
  buildSmsGatewayCredentialsCsv,
  saveSmsGatewayCredentials,
  SmsGatewayCredentialsFormData,
  OperationType,
} from '../../src/services/smsGatewayCredentialsSaveService';

// Mock dependencies
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((value: string) => `'${value}'`),
  formatTimestamp: jest.fn(() => "'2025-01-15 10:30:00'"),
}));

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn: string) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  })),
  makeSaveApiCall: jest.fn(),
  buildCsvFromColumns: jest.fn((columns: any[]) => ({ 
    headers: columns.filter((c: any) => c.include).map((c: any) => c.name).join('|'), 
    row: columns.filter((c: any) => c.include).map((c: any) => String(c.value)).join('|') 
  })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

import { quoteString, formatTimestamp } from '../../src/utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logOperationStart,
  logCsvData,
  logOperationEnd,
  logSaveSuccess,
} from '../../src/services/serviceUtils';

describe('smsGatewayCredentialsSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (quoteString as jest.Mock).mockImplementation((value: string) => `'${value}'`);
    (formatTimestamp as jest.Mock).mockReturnValue("'2025-01-15 10:30:00'");
  });

  describe('buildSmsGatewayCredentialsCsv', () => {
    it('should build CSV for new operation (op="n") with Twilio gateway and all fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC1234567890',
        auth_token: 'auth_token_123',
        phone_number: '+1234567890',
        sender_id: 'sender123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('_ops');
      expect(result.headers).toContain('id');
      expect(result.headers).toContain('gateway_name');
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      expect(result.headers).toContain('sender_id');
      expect(result.headers).toContain('is_active');
      expect(result.headers).toContain('created_at');
      expect(result.headers).toContain('updated_at');
      
      expect(result.row).toContain('n');
      expect(result.row).toContain("'Twilio'");
      expect(result.row).toContain("'AC1234567890'");
      expect(result.row).toContain("'auth_token_123'");
      expect(result.row).toContain("'+1234567890'");
      expect(result.row).toContain("'sender123'");
      expect(result.row).toContain('true');
      
      // ID should be empty for new operation
      const headers = result.headers.split('|');
      const row = result.row.split('|');
      const idIndex = headers.indexOf('id');
      expect(row[idIndex]).toBe('');
      
      expect(quoteString).toHaveBeenCalledWith('Twilio');
      expect(quoteString).toHaveBeenCalledWith('AC1234567890');
      expect(quoteString).toHaveBeenCalledWith('auth_token_123');
      expect(quoteString).toHaveBeenCalledWith('+1234567890');
      expect(quoteString).toHaveBeenCalledWith('sender123');
      expect(formatTimestamp).toHaveBeenCalledTimes(2); // created_at and updated_at
      
      expect(logOperationStart).toHaveBeenCalledWith('BUILD SMS GATEWAY CREDENTIALS CSV', {
        'Operation': 'n',
        'Column count': expect.any(Number),
        'Gateway Name': 'Twilio'
      });
      expect(logCsvData).toHaveBeenCalledWith(result.headers, result.row);
      expect(logOperationEnd).toHaveBeenCalledWith(24);
    });

    it('should build CSV for new operation (op="n") with Nexmo gateway and all fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'nexmo_key_123',
        api_secret: 'nexmo_secret_456',
        brand_name: 'MyBrand',
        sender_id: 'sender456',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('_ops');
      expect(result.headers).toContain('id');
      expect(result.headers).toContain('gateway_name');
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('brand_name');
      expect(result.headers).toContain('sender_id');
      expect(result.headers).toContain('is_active');
      expect(result.headers).toContain('created_at');
      expect(result.headers).toContain('updated_at');
      
      expect(result.row).toContain('n');
      expect(result.row).toContain("'Nexmo (Vonage API)'");
      expect(result.row).toContain("'nexmo_key_123'");
      expect(result.row).toContain("'nexmo_secret_456'");
      expect(result.row).toContain("'MyBrand'");
      expect(result.row).toContain("'sender456'");
      expect(result.row).toContain('true');
      
      expect(quoteString).toHaveBeenCalledWith('Nexmo (Vonage API)');
      expect(quoteString).toHaveBeenCalledWith('nexmo_key_123');
      expect(quoteString).toHaveBeenCalledWith('nexmo_secret_456');
      expect(quoteString).toHaveBeenCalledWith('MyBrand');
      expect(quoteString).toHaveBeenCalledWith('sender456');
      expect(formatTimestamp).toHaveBeenCalledTimes(2);
    });

    it('should build CSV for new operation without optional fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('gateway_name');
      expect(result.headers).toContain('account_sid');
      // Twilio fields are now always included even if empty
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      expect(result.headers).toContain('is_active');
      expect(result.headers).toContain('created_at');
      expect(result.headers).toContain('updated_at');
      
      expect(result.row).toContain('n');
      expect(result.row).toContain("'Twilio'");
      expect(result.row).toContain("'AC123'");
      expect(result.row).toContain('true');
    });

    it('should build CSV for update operation (op="u") with id', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
        account_sid: 'AC456',
        auth_token: 'auth_token_456',
        phone_number: '+9876543210',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      expect(result.headers).toContain('_ops');
      expect(result.headers).toContain('id');
      expect(result.headers).toContain('updated_at');
      expect(result.headers).not.toContain('created_at'); // No created_at for update
      
      expect(result.row).toContain('u');
      expect(result.row).toContain('123');
      expect(result.row).toContain("'Twilio'");
      expect(result.row).toContain("'AC456'");
      expect(result.row).toContain("'auth_token_456'");
      expect(result.row).toContain("'+9876543210'");
      
      const headers = result.headers.split('|');
      const row = result.row.split('|');
      const idIndex = headers.indexOf('id');
      expect(row[idIndex]).toBe('123');
      
      expect(formatTimestamp).toHaveBeenCalledTimes(1); // Only updated_at
    });

    it('should build CSV for delete operation (op="d") with id', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 456,
        gateway_name: 'Nexmo (Vonage API)',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'd');

      expect(result.headers).toContain('_ops');
      expect(result.headers).toContain('id');
      expect(result.headers).not.toContain('created_at'); // No timestamps for delete
      expect(result.headers).not.toContain('updated_at');
      
      expect(result.row).toContain('d');
      expect(result.row).toContain('456');
      
      const headers = result.headers.split('|');
      const row = result.row.split('|');
      const idIndex = headers.indexOf('id');
      expect(row[idIndex]).toBe('456');
      
      expect(formatTimestamp).not.toHaveBeenCalled(); // No timestamps for delete
    });

    it('should throw error for update operation without id', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      expect(() => buildSmsGatewayCredentialsCsv(form, 'u')).toThrow('id is required for update/delete operations');
    });

    it('should throw error for delete operation without id', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'key123',
      };

      expect(() => buildSmsGatewayCredentialsCsv(form, 'd')).toThrow('id is required for update/delete operations');
    });

    it('should handle update operation with id as 0 (edge case - falsy value)', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 0,
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      // id: 0 is now handled correctly (implementation checks `!id && id !== 0`)
      const result = buildSmsGatewayCredentialsCsv(form, 'u');
      expect(result.headers).toContain('id');
      expect(result.row).toContain('0');
    });

    it('should handle delete operation with id as 0', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 0,
        gateway_name: 'Nexmo (Vonage API)',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'd');
      expect(result.headers).toContain('id');      expect(result.row).toContain('0');
    });

    it('should use default operation type "n" when not provided', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form);

      expect(result.row.startsWith('n|')).toBe(true);
      expect(result.headers).toContain('created_at');
      expect(result.headers).toContain('updated_at');
    });

    it('should handle Twilio gateway with only account_sid', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // All Twilio fields are included even if empty
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
    });

    it('should handle Twilio gateway with only auth_token', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        auth_token: 'token123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // All Twilio fields are included even if empty
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('phone_number');
    });

    it('should handle Twilio gateway with only phone_number', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        phone_number: '+1234567890',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // All Twilio fields are included even if empty
      expect(result.headers).toContain('phone_number');
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
    });

    it('should handle Nexmo gateway with only api_key', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'key123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // All Nexmo/Vonage fields are included even if empty
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('brand_name');
    });

    it('should handle Nexmo gateway with only api_secret', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        api_secret: 'secret123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // All Nexmo/Vonage fields are included even if empty
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('brand_name');
    });

    it('should handle Nexmo gateway with only brand_name', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        brand_name: 'MyBrand',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // All Nexmo fields are included when gateway is Nexmo/Vonage
      expect(result.headers).toContain('brand_name');
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      // Verify the row contains data
      expect(result.row).toBeTruthy();
    });

    it('should handle form without gateway_name field (edge case with account_sid)', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: '',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // gateway_name is always included (required field), even if empty
      expect(result.headers).toContain('gateway_name');      expect(result.row).toContain("''");
    });

    it('should handle empty string values for optional fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: '',
        auth_token: '',
        phone_number: '',
        sender_id: '',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // Twilio fields are always included when gateway is Twilio (even if empty)
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      // sender_id with empty string is falsy, not included
      expect(result.headers).not.toContain('sender_id');
    });

    it('should handle special characters in string fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: "AC'123'456",
        sender_id: "sender'id'123",
      };

      buildSmsGatewayCredentialsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith('Twilio');
      expect(quoteString).toHaveBeenCalledWith("AC'123'456");
      expect(quoteString).toHaveBeenCalledWith("sender'id'123");
    });

    it('should always include is_active as true', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('is_active');
      expect(result.row).toContain('true');
      expect(result.row).not.toContain('false');
    });

    it('should include updated_at but not created_at for update operation', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      expect(result.headers).toContain('updated_at');
      expect(result.headers).not.toContain('created_at');
    });

    it('should not include timestamps for delete operation', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'd');

      expect(result.headers).not.toContain('created_at');
      expect(result.headers).not.toContain('updated_at');
    });

    it('should call logOperationStart with correct parameters', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      buildSmsGatewayCredentialsCsv(form, 'n');

      expect(logOperationStart).toHaveBeenCalledWith('BUILD SMS GATEWAY CREDENTIALS CSV', {
        'Operation': 'n',
        'Column count': expect.any(Number),
        'Gateway Name': 'Twilio'
      });
    });

    it('should call logCsvData with headers and row', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(logCsvData).toHaveBeenCalledWith(result.headers, result.row);
    });

    it('should call logOperationEnd with separator length 24', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      buildSmsGatewayCredentialsCsv(form, 'n');

      expect(logOperationEnd).toHaveBeenCalledWith(24);
    });

    it('should handle update operation with all Twilio fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 999,
        gateway_name: 'Twilio',
        account_sid: 'AC999',
        auth_token: 'token999',
        phone_number: '+9999999999',
        sender_id: 'sender999',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      expect(result.row).toContain('u');
      expect(result.row).toContain('999');
      expect(result.row).toContain("'Twilio'");
      expect(result.row).toContain("'AC999'");
      expect(result.row).toContain("'token999'");
      expect(result.row).toContain("'+9999999999'");
      expect(result.row).toContain("'sender999'");
      expect(result.headers).toContain('updated_at');
      expect(result.headers).not.toContain('created_at');
    });

    it('should handle update operation with all Nexmo fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 888,
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'key888',
        api_secret: 'secret888',
        brand_name: 'Brand888',
        sender_id: 'sender888',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      expect(result.row).toContain('u');
      expect(result.row).toContain('888');
      expect(result.row).toContain("'Nexmo (Vonage API)'");
      expect(result.row).toContain("'key888'");
      expect(result.row).toContain("'secret888'");
      expect(result.row).toContain("'Brand888'");
      expect(result.row).toContain("'sender888'");
      expect(result.headers).toContain('updated_at');
      expect(result.headers).not.toContain('created_at');
    });

    it('should clear Nexmo fields when updating to Twilio gateway', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 100,
        gateway_name: 'Twilio',
        account_sid: 'AC100',
        auth_token: 'token100',
        phone_number: '+1000000000',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      // Should include Twilio fields
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      
      // Should include NULL for Nexmo fields to clear them
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('brand_name');
      expect(result.row).toContain('NULL');
    });

    it('should clear Twilio fields when updating to Nexmo gateway', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 200,
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'key200',
        api_secret: 'secret200',
        brand_name: 'Brand200',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      // Should include Nexmo fields
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('brand_name');
      
      // Should include NULL for Twilio fields to clear them
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      expect(result.row).toContain('NULL');
    });

    it('should clear Twilio fields when updating to Vonage gateway (case insensitive)', () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 300,
        gateway_name: 'vonage',
        api_key: 'key300',
        api_secret: 'secret300',
        brand_name: 'Brand300',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'u');

      // Should include Vonage fields
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('brand_name');
      
      // Should include NULL for Twilio fields
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      expect(result.row).toContain('NULL');
    });

    it('should handle form with gateway_name but no gateway-specific fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('gateway_name');
      // For Twilio gateway, these fields are always included (even as empty)
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      // Not Nexmo fields
      expect(result.headers).not.toContain('api_key');
      expect(result.headers).not.toContain('api_secret');
      expect(result.headers).not.toContain('brand_name');
    });

    it('should handle form with undefined optional fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: undefined,
        auth_token: undefined,
        phone_number: undefined,
        sender_id: undefined,
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('gateway_name');
      // Twilio fields are included even when undefined (as empty strings)
      expect(result.headers).toContain('account_sid');
      expect(result.headers).toContain('auth_token');
      expect(result.headers).toContain('phone_number');
      // sender_id is optional and only included if truthy
      expect(result.headers).not.toContain('sender_id');
      // Empty field values should be quoted empty strings
      expect(result.row).toContain("''");
    });

    it('should handle form with null optional fields', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        api_key: null as any,
        api_secret: null as any,
        brand_name: null as any,
        sender_id: null as any,
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      expect(result.headers).toContain('gateway_name');
      // Nexmo fields are included even when null (as empty strings)
      expect(result.headers).toContain('api_key');
      expect(result.headers).toContain('api_secret');
      expect(result.headers).toContain('brand_name');
      // sender_id is optional and only included if truthy
      expect(result.headers).not.toContain('sender_id');
    });

    it('should handle gateway_name that is not Twilio or Nexmo', () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Other Gateway',
        account_sid: 'AC123',
        api_key: 'key123',
      };

      const result = buildSmsGatewayCredentialsCsv(form, 'n');

      // Should include gateway_name but not gateway-specific fields
      expect(result.headers).toContain('gateway_name');
      expect(result.headers).not.toContain('account_sid');
      expect(result.headers).not.toContain('api_key');
    });
  });

  describe('saveSmsGatewayCredentials', () => {
    const mockResponse = { status: 'Ok', data: { id: 123 } };

    beforeEach(() => {
      (makeSaveApiCall as jest.Mock).mockResolvedValue(mockResponse);
    });

    it('should save SMS gateway credentials with new operation for Twilio', async () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
        auth_token: 'token123',
        phone_number: '+1234567890',
      };

      const result = await saveSmsGatewayCredentials(form, 'n');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('n|'),
        'sms_gateway_credentials',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'sms_gateway_credentials',
          uniqueColumn: 'id',
        }),
        'Save SMS Gateway Credentials'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'Twilio',
        {
          'Gateway': 'Twilio'
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should save SMS gateway credentials with new operation for Nexmo', async () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'key123',
        api_secret: 'secret123',
        brand_name: 'MyBrand',
      };

      const result = await saveSmsGatewayCredentials(form, 'n');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('n|'),
        'sms_gateway_credentials',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'sms_gateway_credentials',
          uniqueColumn: 'id',
        }),
        'Save SMS Gateway Credentials'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'Nexmo (Vonage API)',
        {
          'Gateway': 'Nexmo (Vonage API)'
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should save SMS gateway credentials with update operation', async () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
        account_sid: 'AC456',
        auth_token: 'token456',
      };

      const result = await saveSmsGatewayCredentials(form, 'u');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('u|123'),
        'sms_gateway_credentials',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'sms_gateway_credentials',
          uniqueColumn: 'id',
        }),
        'Save SMS Gateway Credentials'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'Twilio',
        {
          'Gateway': 'Twilio'
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should save SMS gateway credentials with delete operation', async () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 456,
        gateway_name: 'Nexmo (Vonage API)',
      };

      await saveSmsGatewayCredentials(form, 'd');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('d|456'),
        'sms_gateway_credentials',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'sms_gateway_credentials',
          uniqueColumn: 'id',
        }),
        'Save SMS Gateway Credentials'
      );
    });

    it('should use default operation type "n" when not provided', async () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      await saveSmsGatewayCredentials(form);

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('n|'),
        'sms_gateway_credentials',
        'id'
      );
    });

    it('should use "new" as fallback when gateway_name is undefined', async () => {
      const form: SmsGatewayCredentialsFormData = {
        account_sid: 'AC123',
        gateway_name: undefined,
      };

      await saveSmsGatewayCredentials(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'new',
        {
          'Gateway': undefined
        }
      );
    });

    it('should use "new" as fallback when gateway_name is null', async () => {
      const form: SmsGatewayCredentialsFormData = {
        account_sid: 'AC123',
        gateway_name: null as any,
      };

      await saveSmsGatewayCredentials(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'new',
        expect.objectContaining({
          'Gateway': null
        })
      );
    });

    it('should use "new" as fallback when gateway_name is empty string', async () => {
      const form: SmsGatewayCredentialsFormData = {
        account_sid: 'AC123',
        gateway_name: '',
      };

      await saveSmsGatewayCredentials(form, 'n');

      // Empty string is falsy, so should use 'new' fallback
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'new',
        expect.objectContaining({
          'Gateway': ''
        })
      );
    });

    it('should handle API call errors', async () => {
      const error = new Error('API Error');
      (makeSaveApiCall as jest.Mock).mockRejectedValue(error);

      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
        account_sid: 'AC123',
      };

      await expect(saveSmsGatewayCredentials(form, 'u')).rejects.toThrow('API Error');
      expect(makeSaveApiCall).toHaveBeenCalled();
    });

    it('should call buildSmsGatewayCredentialsCsv before making API call', async () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
        account_sid: 'AC123',
        auth_token: 'token123',
      };

      await saveSmsGatewayCredentials(form, 'u');

      // Verify that createSaveApiBody was called with the correct CSV structure
      const createSaveApiBodyCall = (createSaveApiBody as jest.Mock).mock.calls[0];
      expect(createSaveApiBodyCall[0]).toContain('_ops');
      expect(createSaveApiBodyCall[0]).toContain('id');
      expect(createSaveApiBodyCall[0]).toContain('gateway_name');
      expect(createSaveApiBodyCall[0]).toContain('account_sid');
      expect(createSaveApiBodyCall[0]).toContain('auth_token');
      expect(createSaveApiBodyCall[0]).toContain('is_active');
    });

    it('should propagate errors from buildSmsGatewayCredentialsCsv', async () => {
      const form: SmsGatewayCredentialsFormData = {
        gateway_name: 'Twilio',
        account_sid: 'AC123',
        // Missing id for update operation
      };

      await expect(saveSmsGatewayCredentials(form, 'u')).rejects.toThrow('id is required for update/delete operations');
      expect(makeSaveApiCall).not.toHaveBeenCalled();
    });

    it('should handle form with all optional fields in logSaveSuccess', async () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 123,
        gateway_name: 'Twilio',
        account_sid: 'AC123',
        auth_token: 'token123',
        phone_number: '+1234567890',
        sender_id: 'sender123',
      };

      await saveSmsGatewayCredentials(form, 'u');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'Twilio',
        {
          'Gateway': 'Twilio'
        }
      );
    });

    it('should handle form with Nexmo gateway and all fields', async () => {
      const form: SmsGatewayCredentialsFormData = {
        id: 456,
        gateway_name: 'Nexmo (Vonage API)',
        api_key: 'key456',
        api_secret: 'secret456',
        brand_name: 'Brand456',
        sender_id: 'sender456',
      };

      await saveSmsGatewayCredentials(form, 'u');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'SMS gateway credentials',
        'Nexmo (Vonage API)',
        {
          'Gateway': 'Nexmo (Vonage API)'
        }
      );
    });
  });
});


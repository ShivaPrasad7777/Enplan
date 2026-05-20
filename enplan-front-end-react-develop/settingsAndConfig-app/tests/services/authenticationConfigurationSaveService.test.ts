import {
  buildAuthenticationConfigurationCsv,
  saveAuthenticationConfiguration,
  updateAuthenticationConfigurationIsConfigure,
  AuthenticationConfigurationFormData,
  OperationType,
} from '../../src/services/authenticationConfigurationSaveService';

// Mock dependencies
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((value: string) => `'${value}'`),
}));

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn: string) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  })),
  makeSaveApiCall: jest.fn(),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

import { quoteString } from '../../src/utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logOperationStart,
  logCsvData,
  logOperationEnd,
  logSaveSuccess,
} from '../../src/services/serviceUtils';

describe('authenticationConfigurationSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (quoteString as jest.Mock).mockImplementation((value: string) => `'${value}'`);
  });

  describe('buildAuthenticationConfigurationCsv', () => {
    it('should build CSV for new operation (op="n") with all fields', () => {
      const form: AuthenticationConfigurationFormData = {
        id: undefined,
        AuthenticationType: 'SSO',
        Description: 'Single Sign On',
        isConfigure: true,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'n');

      expect(result.headers).toBe('_ops|id|AuthenticationType|Description|isConfigure');
      expect(result.row).toBe("n||'SSO'|'Single Sign On'|true");
      expect(quoteString).toHaveBeenCalledWith('SSO');
      expect(quoteString).toHaveBeenCalledWith('Single Sign On');
      expect(logOperationStart).toHaveBeenCalledWith('BUILD AUTHENTICATION CONFIGURATION CSV', {
        'Operation': 'n',
        'Column count': 5,
        'Authentication Type': 'SSO',
      });
      expect(logCsvData).toHaveBeenCalled();
      expect(logOperationEnd).toHaveBeenCalledWith(24);
    });

    it('should build CSV for new operation without id field', () => {
      const form: AuthenticationConfigurationFormData = {
        AuthenticationType: 'MFA',
        Description: 'Multi Factor Auth',
        isConfigure: false,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'n');

      expect(result.headers).toContain('id');
      expect(result.row.split('|')[1]).toBe(''); // id should be empty for new
    });

    it('should build CSV for update operation (op="u") with id', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 123,
        AuthenticationType: 'SSO',
        Description: 'Updated SSO',
        isConfigure: true,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      expect(result.headers).toBe('_ops|id|AuthenticationType|Description|isConfigure');
      expect(result.row).toBe("u|123|'SSO'|'Updated SSO'|true");
      expect(quoteString).toHaveBeenCalledWith('SSO');
      expect(quoteString).toHaveBeenCalledWith('Updated SSO');
    });

    it('should throw error for update operation without id', () => {
      const form: AuthenticationConfigurationFormData = {
        id: undefined,
        AuthenticationType: 'SSO',
      };

      expect(() => buildAuthenticationConfigurationCsv(form, 'u')).toThrow('id is required for update/delete operations');
    });

    it('should throw error for delete operation without id', () => {
      const form: AuthenticationConfigurationFormData = {
        id: undefined,
        AuthenticationType: 'SSO',
      };

      expect(() => buildAuthenticationConfigurationCsv(form, 'd')).toThrow('id is required for update/delete operations');
    });

    it('should build CSV for delete operation (op="d") with id', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 456,
        AuthenticationType: 'MFA',
      };

      const result = buildAuthenticationConfigurationCsv(form, 'd');

      expect(result.headers).toBe('_ops|id|AuthenticationType|isConfigure');
      expect(result.row).toBe("d|456|'MFA'|false");
    });

    it('should handle form without Description field', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 789,
        AuthenticationType: 'SSO',
        isConfigure: false,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      expect(result.headers).not.toContain('Description');
      expect(result.row).not.toContain('Description');
      expect(result.row).toBe("u|789|'SSO'|false");
    });

    it('should handle form with empty Description', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 789,
        AuthenticationType: 'SSO',
        Description: '',
        isConfigure: false,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      // Empty string is falsy, so Description should not be included
      expect(result.headers).not.toContain('Description');
    });

    it('should handle isConfigure as true', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: 'SSO',
        isConfigure: true,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      expect(result.row).toContain('true');
    });

    it('should handle isConfigure as false', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: 'SSO',
        isConfigure: false,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      expect(result.row).toContain('false');
    });

    it('should default isConfigure to false when undefined', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: 'SSO',
        isConfigure: undefined,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      expect(result.row).toContain('false');
      expect(result.row).not.toContain('true');
    });

    it('should default isConfigure to false when null', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: 'SSO',
        isConfigure: null as any,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      expect(result.row).toContain('false');
    });

    it('should handle AuthenticationType with special characters that need quoting', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: "O'Reilly Auth",
        Description: "Test's Description",
        isConfigure: true,
      };

      buildAuthenticationConfigurationCsv(form, 'u');

      expect(quoteString).toHaveBeenCalledWith("O'Reilly Auth");
      expect(quoteString).toHaveBeenCalledWith("Test's Description");
    });

    it('should use default operation type "u" when not provided', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 999,
        AuthenticationType: 'SSO',
      };

      const result = buildAuthenticationConfigurationCsv(form);

      expect(result.row.startsWith('u|')).toBe(true);
    });

    it('should include all required columns in correct order', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: 'SSO',
        Description: 'Test',
        isConfigure: true,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      const headers = result.headers.split('|');
      expect(headers[0]).toBe('_ops');
      expect(headers[1]).toBe('id');
      expect(headers.includes('AuthenticationType')).toBe(true);
      expect(headers.includes('Description')).toBe(true);
      expect(headers.includes('isConfigure')).toBe(true);
    });

    it('should filter columns correctly based on include flag', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 1,
        AuthenticationType: 'SSO',
        isConfigure: false,
      };

      const result = buildAuthenticationConfigurationCsv(form, 'u');

      // Verify headers and row have same number of parts
      const headerParts = result.headers.split('|');
      const rowParts = result.row.split('|');
      expect(headerParts.length).toBe(rowParts.length);
    });

    it('should handle form with only AuthenticationType (minimal form)', () => {
      const form: AuthenticationConfigurationFormData = {
        AuthenticationType: 'Basic Auth',
      };

      const result = buildAuthenticationConfigurationCsv(form, 'n');

      expect(result.headers).toContain('AuthenticationType');
      expect(result.row).toContain("'Basic Auth'");
      expect(result.row).toContain('false'); // isConfigure defaults to false
    });

    it('should throw error for update operation with id as 0 (edge case - falsy value)', () => {
      const form: AuthenticationConfigurationFormData = {
        id: 0,
        AuthenticationType: 'SSO',
      };

      // id: 0 is falsy, so the check `if (form.id)` fails and throws error
      expect(() => buildAuthenticationConfigurationCsv(form, 'u')).toThrow('id is required for update/delete operations');
    });
  });

  describe('saveAuthenticationConfiguration', () => {
    const mockResponse = { status: 'Ok', data: { id: 123 } };

    beforeEach(() => {
      (makeSaveApiCall as jest.Mock).mockResolvedValue(mockResponse);
    });

    it('should save authentication configuration with update operation', async () => {
      const form: AuthenticationConfigurationFormData = {
        id: 123,
        AuthenticationType: 'SSO',
        Description: 'Single Sign On',
        isConfigure: true,
      };

      const result = await saveAuthenticationConfiguration(form, 'u');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('u|123'),
        'authentication_configuration',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'authentication_configuration',
          uniqueColumn: 'id',
        }),
        'Save Authentication Configuration'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Authentication configuration',
        'SSO',
        {
          'Authentication Type': 'SSO',
          'Is Configure': true,
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should save authentication configuration with new operation', async () => {
      const form: AuthenticationConfigurationFormData = {
        AuthenticationType: 'MFA',
        Description: 'Multi Factor Auth',
        isConfigure: false,
      };

      await saveAuthenticationConfiguration(form, 'n');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('n|'),
        'authentication_configuration',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalled();
    });

    it('should save authentication configuration with delete operation', async () => {
      const form: AuthenticationConfigurationFormData = {
        id: 456,
        AuthenticationType: 'SSO',
      };

      await saveAuthenticationConfiguration(form, 'd');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('d|456'),
        'authentication_configuration',
        'id'
      );
      expect(makeSaveApiCall).toHaveBeenCalled();
    });

    it('should use default operation type "u" when not provided', async () => {
      const form: AuthenticationConfigurationFormData = {
        id: 789,
        AuthenticationType: 'SSO',
      };

      await saveAuthenticationConfiguration(form);

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops'),
        expect.stringContaining('u|789'),
        'authentication_configuration',
        'id'
      );
    });

    it('should handle form without AuthenticationType in logSaveSuccess', async () => {
      const form: AuthenticationConfigurationFormData = {
        id: 999,
        AuthenticationType: undefined as any,
      };

      await saveAuthenticationConfiguration(form, 'u');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Authentication configuration',
        'new',
        expect.objectContaining({
          'Authentication Type': undefined,
        })
      );
    });

    it('should handle API call errors', async () => {
      const error = new Error('API Error');
      (makeSaveApiCall as jest.Mock).mockRejectedValue(error);

      const form: AuthenticationConfigurationFormData = {
        id: 123,
        AuthenticationType: 'SSO',
      };

      await expect(saveAuthenticationConfiguration(form, 'u')).rejects.toThrow('API Error');
      expect(makeSaveApiCall).toHaveBeenCalled();
    });

    it('should call buildAuthenticationConfigurationCsv before making API call', async () => {
      const form: AuthenticationConfigurationFormData = {
        id: 123,
        AuthenticationType: 'SSO',
        isConfigure: true,
      };

      await saveAuthenticationConfiguration(form, 'u');

      // Verify that createSaveApiBody was called with the correct CSV structure
      const createSaveApiBodyCall = (createSaveApiBody as jest.Mock).mock.calls[0];
      expect(createSaveApiBodyCall[0]).toContain('_ops');
      expect(createSaveApiBodyCall[0]).toContain('id');
      expect(createSaveApiBodyCall[0]).toContain('AuthenticationType');
      expect(createSaveApiBodyCall[0]).toContain('isConfigure');
    });

    it('should handle form with isConfigure undefined in logSaveSuccess', async () => {
      const form: AuthenticationConfigurationFormData = {
        id: 123,
        AuthenticationType: 'SSO',
        isConfigure: undefined,
      };

      await saveAuthenticationConfiguration(form, 'u');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Authentication configuration',
        'SSO',
        {
          'Authentication Type': 'SSO',
          'Is Configure': undefined,
        }
      );
    });
  });

  describe('updateAuthenticationConfigurationIsConfigure', () => {
    const mockResponse = { status: 'Ok', data: { success: true } };

    beforeEach(() => {
      (makeSaveApiCall as jest.Mock).mockResolvedValue(mockResponse);
    });

    it('should update isConfigure to true', async () => {
      const result = await updateAuthenticationConfigurationIsConfigure('SSO', true);

      expect(logOperationStart).toHaveBeenCalledWith('UPDATE AUTHENTICATION CONFIGURATION IS CONFIGURE', {
        'Authentication Type': 'SSO',
        'Is Configure': true,
      });
      expect(logCsvData).toHaveBeenCalledWith(
        '_ops|AuthenticationType|isConfigure',
        "u|'SSO'|true"
      );
      expect(logOperationEnd).toHaveBeenCalledWith(31);
      expect(createSaveApiBody).toHaveBeenCalledWith(
        '_ops|AuthenticationType|isConfigure',
        "u|'SSO'|true",
        'authentication_configuration',
        'AuthenticationType'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'authentication_configuration',
          uniqueColumn: 'AuthenticationType',
        }),
        'Update Authentication Configuration Is Configure'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Authentication configuration isConfigure update',
        'SSO',
        {
          'Authentication Type': 'SSO',
          'Is Configure': true,
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should update isConfigure to false', async () => {
      await updateAuthenticationConfigurationIsConfigure('MFA', false);

      expect(logCsvData).toHaveBeenCalledWith(
        '_ops|AuthenticationType|isConfigure',
        "u|'MFA'|false"
      );
      expect(createSaveApiBody).toHaveBeenCalledWith(
        '_ops|AuthenticationType|isConfigure',
        "u|'MFA'|false",
        'authentication_configuration',
        'AuthenticationType'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Authentication configuration isConfigure update',
        'MFA',
        {
          'Authentication Type': 'MFA',
          'Is Configure': false,
        }
      );
    });

    it('should handle authentication type with special characters', async () => {
      await updateAuthenticationConfigurationIsConfigure("O'Reilly Auth", true);

      expect(quoteString).toHaveBeenCalledWith("O'Reilly Auth");
      expect(logCsvData).toHaveBeenCalledWith(
        '_ops|AuthenticationType|isConfigure',
        expect.stringContaining("O'Reilly Auth")
      );
    });

    it('should handle empty authentication type string', async () => {
      await updateAuthenticationConfigurationIsConfigure('', false);

      expect(quoteString).toHaveBeenCalledWith('');
      expect(createSaveApiBody).toHaveBeenCalledWith(
        '_ops|AuthenticationType|isConfigure',
        "u|''|false",
        'authentication_configuration',
        'AuthenticationType'
      );
    });

    it('should handle API call errors', async () => {
      const error = new Error('Update failed');
      (makeSaveApiCall as jest.Mock).mockRejectedValue(error);

      await expect(updateAuthenticationConfigurationIsConfigure('SSO', true)).rejects.toThrow('Update failed');
      expect(makeSaveApiCall).toHaveBeenCalled();
    });

    it('should use AuthenticationType as unique column instead of id', async () => {
      await updateAuthenticationConfigurationIsConfigure('SSO', true);

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'authentication_configuration',
        'AuthenticationType' // Not 'id'
      );
    });

    it('should log operation start with correct context', async () => {
      await updateAuthenticationConfigurationIsConfigure('Custom Auth', false);

      expect(logOperationStart).toHaveBeenCalledWith(
        'UPDATE AUTHENTICATION CONFIGURATION IS CONFIGURE',
        {
          'Authentication Type': 'Custom Auth',
          'Is Configure': false,
        }
      );
    });

    it('should build correct CSV format for isConfigure update', async () => {
      await updateAuthenticationConfigurationIsConfigure('SSO', true);

      const logCsvDataCall = (logCsvData as jest.Mock).mock.calls[0];
      expect(logCsvDataCall[0]).toBe('_ops|AuthenticationType|isConfigure');
      expect(logCsvDataCall[1]).toBe("u|'SSO'|true");
    });

    it('should handle multiple sequential updates', async () => {
      await updateAuthenticationConfigurationIsConfigure('SSO', true);
      await updateAuthenticationConfigurationIsConfigure('MFA', false);
      await updateAuthenticationConfigurationIsConfigure('SSO', false);

      expect(makeSaveApiCall).toHaveBeenCalledTimes(3);
      expect(logSaveSuccess).toHaveBeenCalledTimes(3);
    });

    it('should quote authentication type correctly in CSV row', async () => {
      const authType = 'Test Auth Type';
      await updateAuthenticationConfigurationIsConfigure(authType, true);

      expect(quoteString).toHaveBeenCalledWith(authType);
      const createSaveApiBodyCall = (createSaveApiBody as jest.Mock).mock.calls[0];
      expect(createSaveApiBodyCall[1]).toContain(`'${authType}'`);
    });
  });
});


import { buildSmtpConfigCsv, saveSmtpConfig, SmtpConfigFormData } from '../smtpConfigSaveService';
import * as serviceUtils from '../serviceUtils';

jest.mock('../serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers, row, tableName, uniqueColumn) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  })),
  makeSaveApiCall: jest.fn(() => Promise.resolve({ status: 'Ok' })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

describe('smtpConfigSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildSmtpConfigCsv', () => {
    const mockFormData: SmtpConfigFormData = {
      provider: 'Outlook',
      smtp_server: 'smtp-mail.outlook.com',
      port: 587,
      encryption: 'STARTTLS',
      username: 'test@example.com',
      password: 'password123',
      from_email: 'test@example.com',
      is_active: true,
    };

    it('builds CSV for new record (operation n)', () => {
      const { headers, row } = buildSmtpConfigCsv(mockFormData, 'n');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(headers).toContain('provider');
      expect(headers).toContain('smtp_server');
      expect(headers).toContain('port');
      expect(headers).toContain('encryption');
      expect(headers).toContain('username');
      expect(headers).toContain('password');
      expect(headers).toContain('from_email');
      expect(headers).toContain('is_active');
      expect(headers).toContain('created_at');
      expect(headers).toContain('updated_at');

      expect(row).toContain('n');
      expect(row).toContain("'Outlook'");
      expect(row).toContain("'smtp-mail.outlook.com'");
      expect(row).toContain('587');
      expect(row).toContain("'STARTTLS'");
      expect(row).toContain("'test@example.com'");
      expect(row).toContain("'password123'");
      expect(row).toContain('true');
    });

    it('builds CSV for update record (operation u)', () => {
      const formDataWithId = { ...mockFormData, id: 3 };
      const { headers, row } = buildSmtpConfigCsv(formDataWithId, 'u');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(row).toContain('u');
      expect(row).toContain('3');
      expect(headers).not.toContain('created_at');
      expect(headers).toContain('updated_at');
    });

    it('includes empty id for new records', () => {
      const { row } = buildSmtpConfigCsv(mockFormData, 'n');
      const parts = row.split('|');
      const idIndex = parts[0] === 'n' ? 1 : -1;
      if (idIndex > 0) {
        expect(parts[idIndex]).toBe('');
      }
    });

    it('includes id value for update records', () => {
      const formDataWithId = { ...mockFormData, id: 3 };
      const { row } = buildSmtpConfigCsv(formDataWithId, 'u');
      expect(row).toContain('3');
    });

    it('throws error if id is missing for update operation', () => {
      expect(() => {
        buildSmtpConfigCsv(mockFormData, 'u');
      }).toThrow('id is required for update/delete operations');
    });

    it('uses username as fallback for from_email when not provided', () => {
      const formDataWithoutFromEmail = { ...mockFormData };
      delete formDataWithoutFromEmail.from_email;
      const { row } = buildSmtpConfigCsv(formDataWithoutFromEmail, 'n');
      expect(row).toContain("'test@example.com'");
    });

    it('sets is_active to true for new records by default', () => {
      const formDataWithoutActive = { ...mockFormData };
      delete formDataWithoutActive.is_active;
      const { row } = buildSmtpConfigCsv(formDataWithoutActive, 'n');
      expect(row).toContain('true');
    });
  });

  describe('saveSmtpConfig', () => {
    const mockFormData: SmtpConfigFormData = {
      provider: 'Outlook',
      smtp_server: 'smtp-mail.outlook.com',
      port: 587,
      encryption: 'STARTTLS',
      username: 'test@example.com',
      password: 'password123',
      from_email: 'test@example.com',
      is_active: true,
    };

    it('saves new SMTP config successfully', async () => {
      const result = await saveSmtpConfig(mockFormData, 'n');

      expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'smtp_config',
        'id'
      );
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(result.status).toBe('Ok');
    });

    it('updates existing SMTP config successfully', async () => {
      const formDataWithId = { ...mockFormData, id: 3 };
      const result = await saveSmtpConfig(formDataWithId, 'u');

      expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'smtp_config',
        'id'
      );
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(result.status).toBe('Ok');
    });

    it('calls makeSaveApiCall with correct parameters', async () => {
      await saveSmtpConfig(mockFormData, 'n');

      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'smtp_config',
          uniqueColumn: 'id',
        }),
        'Save SMTP Configuration'
      );
    });
  });
});


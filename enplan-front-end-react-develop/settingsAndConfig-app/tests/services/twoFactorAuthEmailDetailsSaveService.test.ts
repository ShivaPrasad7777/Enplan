/* eslint-disable @typescript-eslint/no-var-requires */
// Mocks must be declared before importing the module under test
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((s: string) => `"${s}"`),
}));

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers: string, row: string, table: string, idField: string) => ({
    headers,
    row,
    table,
    idField,
    tableName: table,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn: idField,
  })),
  makeSaveApiCall: jest.fn(async (body: any, desc: string) => ({ body, desc, ok: true, status: 'Ok' })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
  buildInitialCsvColumns: jest.fn((op: string, formId?: string) => {
    const columns: Array<{ name: string; include: boolean; value: string }> = [
      { name: '_ops', include: true, value: op },
    ];
    const idColumn: { name: string; include: boolean; value: string } = {
      name: 'config_id',
      include: true,
      value: '',
    };
    if (op === 'u' || op === 'd') {
      if (!formId) {
        throw new Error('id is required for update/delete operations');
      }
      idColumn.value = formId;
    }
    columns.push(idColumn);
    return columns;
  }),
}));

jest.mock('../../src/services/saveCsvHelpers', () => ({
  finalizeCsvAndLog: jest.fn((operationLabel: string, columns: any[], context?: any, separatorLength?: number) => {
    const headerParts: string[] = [];
    const rowParts: string[] = [];
    for (const col of columns) {
      if (col.include) {
        headerParts.push(col.name);
        rowParts.push(col.value);
      }
    }
    return {
      headers: headerParts.join('|'),
      row: rowParts.join('|'),
    };
  }),
}));

import {
  buildTwoFactorAuthEmailDetailsCsv,
  saveTwoFactorAuthEmailDetails,
  TwoFactorAuthEmailDetailsFormData,
  OperationType,
} from '../../src/services/twoFactorAuthEmailDetailsSaveService';
import { quoteString } from '../../src/utils/saveServiceUtils';
import {
  createSaveApiBody,
  makeSaveApiCall,
  logSaveSuccess,
  buildInitialCsvColumns,
} from '../../src/services/serviceUtils';
import { finalizeCsvAndLog } from '../../src/services/saveCsvHelpers';

describe('twoFactorAuthEmailDetailsSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildTwoFactorAuthEmailDetailsCsv', () => {
    it('should build CSV for new operation with all fields provided', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(buildInitialCsvColumns).toHaveBeenCalledWith('n', undefined);
      expect(quoteString).toHaveBeenCalledWith('Test Subject');
      expect(quoteString).toHaveBeenCalledWith('Test Body');
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.arrayContaining([
          expect.objectContaining({ name: '_ops', include: true, value: 'n' }),
          expect.objectContaining({ name: 'config_id', include: true, value: '' }),
          expect.objectContaining({ name: 'email_subject', include: true, value: '"Test Subject"' }),
          expect.objectContaining({ name: 'email_body', include: true, value: '"Test Body"' }),
        ]),
        expect.objectContaining({
          Operation: 'n',
          'Column count': 4,
          'Email Subject': 'Test Subject',
        }),
        24
      );
      expect(headers).toContain('email_subject');
      expect(headers).toContain('email_body');
      expect(row).toContain('"Test Subject"');
      expect(row).toContain('"Test Body"');
    });

    it('should build CSV for new operation with config_id', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 123,
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(buildInitialCsvColumns).toHaveBeenCalledWith('n', '123');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should build CSV for update operation with config_id', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 456,
        email_subject: 'Updated Subject',
        email_body: 'Updated Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'u');

      expect(buildInitialCsvColumns).toHaveBeenCalledWith('u', '456');
      expect(quoteString).toHaveBeenCalledWith('Updated Subject');
      expect(quoteString).toHaveBeenCalledWith('Updated Body');
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.any(Array),
        expect.objectContaining({
          Operation: 'u',
          'Email Subject': 'Updated Subject',
        }),
        24
      );
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should build CSV for delete operation with config_id', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 789,
        email_subject: 'Delete Subject',
        email_body: 'Delete Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'd');

      expect(buildInitialCsvColumns).toHaveBeenCalledWith('d', '789');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle empty email_subject', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: '',
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith('');
      expect(quoteString).toHaveBeenCalledWith('Test Body');
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.any(Array),
        expect.objectContaining({
          'Email Subject': 'N/A',
        }),
        24
      );
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle empty email_body', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: '',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith('Test Subject');
      expect(quoteString).toHaveBeenCalledWith('');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle both empty email_subject and email_body', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: '',
        email_body: '',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith('');
      expect(quoteString).toHaveBeenCalledTimes(2);
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.any(Array),
        expect.objectContaining({
          'Email Subject': 'N/A',
        }),
        24
      );
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle null email_subject', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: null as any,
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      // When email_subject is null, the ternary operator uses quoteString('') instead
      expect(quoteString).toHaveBeenCalledWith('');
      expect(quoteString).toHaveBeenCalledWith('Test Body');
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.any(Array),
        expect.objectContaining({
          'Email Subject': 'N/A',
        }),
        24
      );
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle undefined email_subject', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: undefined as any,
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      // When email_subject is undefined, the ternary operator uses quoteString('') instead
      expect(quoteString).toHaveBeenCalledWith('');
      expect(quoteString).toHaveBeenCalledWith('Test Body');
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.any(Array),
        expect.objectContaining({
          'Email Subject': 'N/A',
        }),
        24
      );
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle null email_body', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: null as any,
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      // When email_body is null, the ternary operator uses quoteString('') instead
      expect(quoteString).toHaveBeenCalledWith('Test Subject');
      expect(quoteString).toHaveBeenCalledWith('');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle undefined email_body', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: undefined as any,
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      // When email_body is undefined, the ternary operator uses quoteString('') instead
      expect(quoteString).toHaveBeenCalledWith('Test Subject');
      expect(quoteString).toHaveBeenCalledWith('');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle long email_subject and truncate in context', () => {
      const longSubject = 'A'.repeat(100);
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: longSubject,
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith(longSubject);
      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD TWO FACTOR AUTH EMAIL DETAILS CSV',
        expect.any(Array),
        expect.objectContaining({
          'Email Subject': longSubject.substring(0, 50),
        }),
        24
      );
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should use default operation type "n" when not provided', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form);

      expect(buildInitialCsvColumns).toHaveBeenCalledWith('n', undefined);
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should include all required columns in correct order', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      const finalizeCall = (finalizeCsvAndLog as jest.Mock).mock.calls[0];
      const columns = finalizeCall[1];

      expect(columns.length).toBe(4);
      expect(columns[0].name).toBe('_ops');
      expect(columns[1].name).toBe('config_id');
      expect(columns[2].name).toBe('email_subject');
      expect(columns[3].name).toBe('email_body');
      expect(columns[2].include).toBe(true);
      expect(columns[3].include).toBe(true);
    });

    it('should handle email_subject with special characters', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: "Subject with 'quotes' and \"double quotes\"",
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith("Subject with 'quotes' and \"double quotes\"");
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle email_body with special characters', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: "Body with 'quotes' and \"double quotes\"",
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith("Body with 'quotes' and \"double quotes\"");
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle email_subject with newlines and whitespace', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Subject\nwith\nnewlines\tand\ttabs',
        email_body: 'Test Body',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith('Subject\nwith\nnewlines\tand\ttabs');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle email_body with newlines and whitespace', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Body\nwith\nnewlines\tand\ttabs',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      expect(quoteString).toHaveBeenCalledWith('Body\nwith\nnewlines\tand\ttabs');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });

    it('should handle form with created_at and updated_at (should be ignored)', () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 123,
        email_subject: 'Test Subject',
        email_body: 'Test Body',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      };

      const { headers, row } = buildTwoFactorAuthEmailDetailsCsv(form, 'n');

      // Timestamp fields should not be included in CSV
      expect(headers).not.toContain('created_at');
      expect(headers).not.toContain('updated_at');
      expect(row).not.toContain('2024-01-01');
      expect(row).not.toContain('2024-01-02');
      expect(headers).toBeTruthy();
      expect(row).toBeTruthy();
    });
  });

  describe('saveTwoFactorAuthEmailDetails', () => {
    it('should save new two factor auth email details', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'two_factor_auth_email_details',
        'config_id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.objectContaining({
          tableName: 'two_factor_auth_email_details',
          uniqueColumn: 'config_id',
        }),
        'Save Two Factor Auth Email Details'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'Test Subject',
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true, status: 'Ok' }));
    });

    it('should update existing two factor auth email details', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 456,
        email_subject: 'Updated Subject',
        email_body: 'Updated Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'u');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'two_factor_auth_email_details',
        'config_id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.any(Object),
        'Save Two Factor Auth Email Details'
      );
      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'Updated Subject',
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should delete two factor auth email details', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 789,
        email_subject: 'Delete Subject',
        email_body: 'Delete Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'd');

      expect(createSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'two_factor_auth_email_details',
        'config_id'
      );
      expect(makeSaveApiCall).toHaveBeenCalledWith(
        expect.any(Object),
        'Save Two Factor Auth Email Details'
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should use default operation type "n" when not provided', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form);

      expect(createSaveApiBody).toHaveBeenCalled();
      expect(makeSaveApiCall).toHaveBeenCalled();
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should handle empty email_subject in save', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: '',
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'N/A',
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should handle null email_subject in save', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: null as any,
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'N/A',
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should handle undefined email_subject in save', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: undefined as any,
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'N/A',
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should handle long email_subject and truncate in logSaveSuccess', async () => {
      const longSubject = 'A'.repeat(100);
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: longSubject,
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': longSubject.substring(0, 50),
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should pass correct CSV data to createSaveApiBody', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      await saveTwoFactorAuthEmailDetails(form, 'n');

      const createSaveApiBodyCall = (createSaveApiBody as jest.Mock).mock.calls[0];
      const headers = createSaveApiBodyCall[0];
      const row = createSaveApiBodyCall[1];

      expect(headers).toContain('email_subject');
      expect(headers).toContain('email_body');
      expect(row).toContain('"Test Subject"');
      expect(row).toContain('"Test Body"');
    });

    it('should handle API call errors', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      const error = new Error('API Error');
      (makeSaveApiCall as jest.Mock).mockRejectedValueOnce(error);

      await expect(saveTwoFactorAuthEmailDetails(form, 'n')).rejects.toThrow('API Error');

      expect(createSaveApiBody).toHaveBeenCalled();
      expect(makeSaveApiCall).toHaveBeenCalled();
      // logSaveSuccess should not be called on error
      expect(logSaveSuccess).not.toHaveBeenCalled();
    });

    it('should handle form with all optional fields', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        config_id: 999,
        email_subject: 'Complete Subject',
        email_body: 'Complete Body',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'u');

      expect(createSaveApiBody).toHaveBeenCalled();
      expect(makeSaveApiCall).toHaveBeenCalled();
      expect(logSaveSuccess).toHaveBeenCalled();
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should handle email_subject with exactly 50 characters', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'A'.repeat(50),
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'A'.repeat(50),
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should handle email_subject with 51 characters (truncation boundary)', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'A'.repeat(51),
        email_body: 'Test Body',
      };

      const result = await saveTwoFactorAuthEmailDetails(form, 'n');

      expect(logSaveSuccess).toHaveBeenCalledWith(
        'Two factor auth email details',
        'new',
        expect.objectContaining({
          'Email Subject': 'A'.repeat(50),
        })
      );
      expect(result).toEqual(expect.objectContaining({ ok: true }));
    });

    it('should call buildTwoFactorAuthEmailDetailsCsv before API operations', async () => {
      const form: TwoFactorAuthEmailDetailsFormData = {
        email_subject: 'Test Subject',
        email_body: 'Test Body',
      };

      await saveTwoFactorAuthEmailDetails(form, 'n');

      // Verify that finalizeCsvAndLog was called (which is called by buildTwoFactorAuthEmailDetailsCsv)
      expect(finalizeCsvAndLog).toHaveBeenCalled();
      // Verify createSaveApiBody was called after CSV building
      expect(createSaveApiBody).toHaveBeenCalled();
    });
  });
});


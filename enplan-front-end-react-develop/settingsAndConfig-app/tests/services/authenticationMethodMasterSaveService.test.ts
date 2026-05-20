import {
  buildAuthenticationMethodMasterCsv,
  saveAuthenticationMethodMaster,
  toggleAuthenticationMethodEnable,
  AuthenticationMethodMasterFormData,
  OperationType,
} from '../../src/services/authenticationMethodMasterSaveService';

// Mock dependencies
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((value: string) => `'${value}'`),
}));

jest.mock('../../src/services/entitySaveHelper', () => ({
  saveEntity: jest.fn(),
  toggleEntityEnable: jest.fn(),
  buildEntityCsv: jest.fn(),
}));

jest.mock('../../src/services/serviceUtils', () => ({
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
}));

import { quoteString } from '../../src/utils/saveServiceUtils';
import {
  saveEntity,
  toggleEntityEnable,
  buildEntityCsv,
} from '../../src/services/entitySaveHelper';
import {
  logOperationStart,
  logCsvData,
  logOperationEnd,
} from '../../src/services/serviceUtils';

describe('authenticationMethodMasterSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (quoteString as jest.Mock).mockImplementation((value: string) => `'${value}'`);
    (buildEntityCsv as jest.Mock).mockReturnValue({
      headers: '_ops|id|method_name|description|is_active|is_enable',
      row: "u|1|'Test Method'|'Test Description'|true|false",
    });
  });

  describe('buildAuthenticationMethodMasterCsv', () => {
    it('should build CSV for new operation (op="n") with all fields', () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Email OTP',
        description: 'Email-based OTP authentication',
        is_active: true,
        is_enable: false,
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'n');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'Email OTP', required: true },
          { name: 'description', value: 'Email-based OTP authentication' },
          { name: 'is_active', value: true },
          { name: 'is_enable', value: false },
        ],
        'id',
        undefined,
        'n',
        false
      );
      expect(logOperationStart).toHaveBeenCalledWith('BUILD AUTHENTICATION METHOD MASTER CSV', {
        Operation: 'n',
        'Column count': expect.any(Number),
        'Method Name': 'Email OTP',
      });
      expect(logCsvData).toHaveBeenCalled();
      expect(logOperationEnd).toHaveBeenCalledWith(24);
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should build CSV for update operation (op="u") with id', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 123,
        method_name: 'SMS OTP',
        description: 'SMS-based OTP authentication',
        is_active: true,
        is_enable: true,
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'SMS OTP', required: true },
          { name: 'description', value: 'SMS-based OTP authentication' },
          { name: 'is_active', value: true },
          { name: 'is_enable', value: true },
        ],
        'id',
        123,
        'u',
        false
      );
      expect(logOperationStart).toHaveBeenCalledWith('BUILD AUTHENTICATION METHOD MASTER CSV', {
        Operation: 'u',
        'Column count': expect.any(Number),
        'Method Name': 'SMS OTP',
      });
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should build CSV for delete operation (op="d") with id', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 456,
        method_name: 'TOTP',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'd');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'TOTP', required: true },
          { name: 'description', value: undefined },
          { name: 'is_active', value: undefined },
          { name: 'is_enable', value: undefined },
        ],
        'id',
        456,
        'd',
        false
      );
      expect(logOperationStart).toHaveBeenCalledWith('BUILD AUTHENTICATION METHOD MASTER CSV', {
        Operation: 'd',
        'Column count': expect.any(Number),
        'Method Name': 'TOTP',
      });
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should use default operation type "u" when not provided', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 789,
        method_name: 'Default Method',
      };

      const result = buildAuthenticationMethodMasterCsv(form);

      expect(buildEntityCsv).toHaveBeenCalledWith(
        expect.any(Array),
        'id',
        789,
        'u',
        false
      );
      expect(logOperationStart).toHaveBeenCalledWith('BUILD AUTHENTICATION METHOD MASTER CSV', {
        Operation: 'u',
        'Column count': expect.any(Number),
        'Method Name': 'Default Method',
      });
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle form without optional fields', () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Minimal Method',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'n');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'Minimal Method', required: true },
          { name: 'description', value: undefined },
          { name: 'is_active', value: undefined },
          { name: 'is_enable', value: undefined },
        ],
        'id',
        undefined,
        'n',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle form with null/undefined optional fields', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 999,
        method_name: 'Test Method',
        description: null as any,
        is_active: undefined,
        is_enable: null as any,
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'Test Method', required: true },
          { name: 'description', value: null },
          { name: 'is_active', value: undefined },
          { name: 'is_enable', value: null },
        ],
        'id',
        999,
        'u',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle form with empty string description', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 111,
        method_name: 'Empty Desc Method',
        description: '',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'Empty Desc Method', required: true },
          { name: 'description', value: '' },
          { name: 'is_active', value: undefined },
          { name: 'is_enable', value: undefined },
        ],
        'id',
        111,
        'u',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle useMethodNameAsUnique parameter as true', () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Unique Method',
        description: 'Test',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u', true);

      expect(buildEntityCsv).toHaveBeenCalledWith(
        expect.any(Array),
        'id',
        undefined,
        'u',
        true
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle useMethodNameAsUnique parameter as false', () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Non-Unique Method',
        description: 'Test',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u', false);

      expect(buildEntityCsv).toHaveBeenCalledWith(
        expect.any(Array),
        'id',
        undefined,
        'u',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle boolean values for is_active and is_enable', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 222,
        method_name: 'Boolean Test',
        is_active: false,
        is_enable: true,
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: 'Boolean Test', required: true },
          { name: 'description', value: undefined },
          { name: 'is_active', value: false },
          { name: 'is_enable', value: true },
        ],
        'id',
        222,
        'u',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle method_name with special characters', () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: "O'Reilly Auth Method",
        description: "Test's Description",
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'n');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        [
          { name: 'method_name', value: "O'Reilly Auth Method", required: true },
          { name: 'description', value: "Test's Description" },
          { name: 'is_active', value: undefined },
          { name: 'is_enable', value: undefined },
        ],
        'id',
        undefined,
        'n',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle id as 0 (edge case)', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 0,
        method_name: 'Zero ID Method',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        expect.any(Array),
        'id',
        0,
        'u',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should handle id as string number', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: '123' as any,
        method_name: 'String ID Method',
      };

      const result = buildAuthenticationMethodMasterCsv(form, 'u');

      expect(buildEntityCsv).toHaveBeenCalledWith(
        expect.any(Array),
        'id',
        '123',
        'u',
        false
      );
      expect(result).toHaveProperty('headers');
      expect(result).toHaveProperty('row');
    });

    it('should calculate column count correctly from headers', () => {
      (buildEntityCsv as jest.Mock).mockReturnValue({
        headers: '_ops|id|method_name|description|is_active|is_enable',
        row: "u|1|'Test'|'Desc'|true|false",
      });

      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Test Method',
      };

      buildAuthenticationMethodMasterCsv(form, 'u');

      const logCall = (logOperationStart as jest.Mock).mock.calls[0];
      expect(logCall[1]['Column count']).toBe(6);
    });

    it('should handle all operation types with same form data', () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 555,
        method_name: 'Multi Op Method',
        description: 'Test',
        is_active: true,
        is_enable: false,
      };

      const ops: OperationType[] = ['n', 'u', 'd'];
      ops.forEach((op) => {
        jest.clearAllMocks();
        const result = buildAuthenticationMethodMasterCsv(form, op);
        expect(result).toHaveProperty('headers');
        expect(result).toHaveProperty('row');
        expect(logOperationStart).toHaveBeenCalledWith(
          'BUILD AUTHENTICATION METHOD MASTER CSV',
          expect.objectContaining({
            Operation: op,
            'Method Name': 'Multi Op Method',
          })
        );
      });
    });
  });

  describe('saveAuthenticationMethodMaster', () => {
    const mockResponse = { status: 'Ok', data: { id: 123 } };

    beforeEach(() => {
      (saveEntity as jest.Mock).mockResolvedValue(mockResponse);
    });

    it('should save authentication method master with update operation', async () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 123,
        method_name: 'Email OTP',
        description: 'Email-based OTP',
        is_active: true,
        is_enable: false,
      };

      const result = await saveAuthenticationMethodMaster(form, 'u');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        123,
        'method_name',
        [
          { name: 'method_name', value: 'Email OTP', required: true },
          { name: 'description', value: 'Email-based OTP' },
          // is_active and is_enable are not included here as they're added by addFlagColumns
        ],
        { op: 'u', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should save authentication method master with new operation', async () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'SMS OTP',
        description: 'SMS-based OTP',
        is_active: true,
        is_enable: true,
      };

      const result = await saveAuthenticationMethodMaster(form, 'n');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        undefined,
        'method_name',
        [
          { name: 'method_name', value: 'SMS OTP', required: true },
          { name: 'description', value: 'SMS-based OTP' },
          // is_active and is_enable are not included here as they're added by addFlagColumns
        ],
        { op: 'n', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should save authentication method master with delete operation', async () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 456,
        method_name: 'TOTP',
      };

      const result = await saveAuthenticationMethodMaster(form, 'd');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        456,
        'method_name',
        [
          { name: 'method_name', value: 'TOTP', required: true },
          { name: 'description', value: undefined },
          // is_active and is_enable are not included here as they're added by addFlagColumns
        ],
        { op: 'd', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should use default operation type "u" when not provided', async () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 789,
        method_name: 'Default Method',
      };

      await saveAuthenticationMethodMaster(form);

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        789,
        'method_name',
        expect.any(Array),
        { op: 'u', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should handle useMethodNameAsUnique parameter as true', async () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Unique Method',
        description: 'Test',
      };

      await saveAuthenticationMethodMaster(form, 'u', true);

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        undefined,
        'method_name',
        expect.any(Array),
        { op: 'u', useNameAsUnique: true, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should handle useMethodNameAsUnique parameter as false', async () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Non-Unique Method',
        description: 'Test',
      };

      await saveAuthenticationMethodMaster(form, 'u', false);

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        undefined,
        'method_name',
        expect.any(Array),
        { op: 'u', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should handle form without id for update operation', async () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'No ID Method',
        description: 'Test',
      };

      await saveAuthenticationMethodMaster(form, 'u');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        undefined,
        'method_name',
        expect.any(Array),
        { op: 'u', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should handle form with all optional fields undefined', async () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Minimal Form',
      };

      await saveAuthenticationMethodMaster(form, 'n');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        undefined,
        'method_name',
        [
          { name: 'method_name', value: 'Minimal Form', required: true },
          { name: 'description', value: undefined },
          // is_active and is_enable are not included here as they're added by addFlagColumns
        ],
        { op: 'n', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should handle form with null values', async () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 999,
        method_name: 'Null Values',
        description: null as any,
        is_active: null as any,
        is_enable: null as any,
      };

      await saveAuthenticationMethodMaster(form, 'u');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        999,
        'method_name',
        [
          { name: 'method_name', value: 'Null Values', required: true },
          { name: 'description', value: null },
          // is_active and is_enable are not included here as they're added by addFlagColumns
        ],
        { op: 'u', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should handle API call errors', async () => {
      const error = new Error('API Error');
      (saveEntity as jest.Mock).mockRejectedValue(error);

      const form: AuthenticationMethodMasterFormData = {
        id: 123,
        method_name: 'Error Test',
      };

      await expect(saveAuthenticationMethodMaster(form, 'u')).rejects.toThrow('API Error');
      expect(saveEntity).toHaveBeenCalled();
    });

    it('should handle all operation types', async () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 555,
        method_name: 'Multi Op Test',
        description: 'Test',
      };

      const ops: OperationType[] = ['n', 'u', 'd'];
      for (const op of ops) {
        jest.clearAllMocks();
        (saveEntity as jest.Mock).mockResolvedValue(mockResponse);
        await saveAuthenticationMethodMaster(form, op);
        expect(saveEntity).toHaveBeenCalledWith(
          'authentication_method_master',
          'id',
          555, // id is passed regardless of operation type
          'method_name',
          expect.any(Array),
          { op, useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
        );
      }
    });

    it('should handle id as 0', async () => {
      const form: AuthenticationMethodMasterFormData = {
        id: 0,
        method_name: 'Zero ID',
      };

      await saveAuthenticationMethodMaster(form, 'u');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        0,
        'method_name',
        expect.any(Array),
        { op: 'u', useNameAsUnique: false, logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV' }
      );
    });

    it('should pass correct logBuildTitle to saveEntity', async () => {
      const form: AuthenticationMethodMasterFormData = {
        method_name: 'Log Title Test',
      };

      await saveAuthenticationMethodMaster(form, 'n');

      expect(saveEntity).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        undefined,
        'method_name',
        expect.any(Array),
        expect.objectContaining({
          logBuildTitle: 'BUILD AUTHENTICATION METHOD MASTER CSV',
        })
      );
    });
  });

  describe('toggleAuthenticationMethodEnable', () => {
    const mockResponse = { status: 'Ok', data: { success: true } };

    beforeEach(() => {
      (toggleEntityEnable as jest.Mock).mockResolvedValue(mockResponse);
    });

    it('should toggle authentication method enable to true', async () => {
      const result = await toggleAuthenticationMethodEnable('123', true);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '123',
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
      expect(result).toEqual(mockResponse);
    });

    it('should toggle authentication method enable to false', async () => {
      const result = await toggleAuthenticationMethodEnable('456', false);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '456',
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
      expect(result).toEqual(mockResponse);
    });

    it('should handle methodId as numeric string', async () => {
      await toggleAuthenticationMethodEnable('789', true);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '789',
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle methodId as non-numeric string', async () => {
      await toggleAuthenticationMethodEnable('method-123', false);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        'method-123',
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle methodId as empty string', async () => {
      await toggleAuthenticationMethodEnable('', true);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '',
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle methodId with special characters', async () => {
      await toggleAuthenticationMethodEnable("method'123", false);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        "method'123",
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle API call errors', async () => {
      const error = new Error('Toggle failed');
      (toggleEntityEnable as jest.Mock).mockRejectedValue(error);

      await expect(toggleAuthenticationMethodEnable('123', true)).rejects.toThrow('Toggle failed');
      expect(toggleEntityEnable).toHaveBeenCalled();
    });

    it('should handle multiple sequential toggles', async () => {
      await toggleAuthenticationMethodEnable('123', true);
      await toggleAuthenticationMethodEnable('123', false);
      await toggleAuthenticationMethodEnable('456', true);

      expect(toggleEntityEnable).toHaveBeenCalledTimes(3);
      expect(toggleEntityEnable).toHaveBeenNthCalledWith(
        1,
        'authentication_method_master',
        'id',
        '123',
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
      expect(toggleEntityEnable).toHaveBeenNthCalledWith(
        2,
        'authentication_method_master',
        'id',
        '123',
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
      expect(toggleEntityEnable).toHaveBeenNthCalledWith(
        3,
        'authentication_method_master',
        'id',
        '456',
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should pass correct log title to toggleEntityEnable', async () => {
      await toggleAuthenticationMethodEnable('999', false);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '999',
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle boolean true value', async () => {
      await toggleAuthenticationMethodEnable('111', true);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '111',
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle boolean false value', async () => {
      await toggleAuthenticationMethodEnable('222', false);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        '222',
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle very long methodId string', async () => {
      const longId = 'a'.repeat(1000);
      await toggleAuthenticationMethodEnable(longId, true);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        longId,
        true,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });

    it('should handle methodId with whitespace', async () => {
      await toggleAuthenticationMethodEnable(' 123 ', false);

      expect(toggleEntityEnable).toHaveBeenCalledWith(
        'authentication_method_master',
        'id',
        ' 123 ',
        false,
        'TOGGLE AUTHENTICATION METHOD ENABLE'
      );
    });
  });
});


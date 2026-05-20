import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {
  buildNotificationTypeCsv,
  saveNotificationType,
  NotificationTypeFormData,
  OperationType
} from '../../src/services/notificationTypeSaveService';

// Mock saveServiceUtils
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((val) => val === undefined || val === null ? 'NULL' : `'${val}'`)
}));

// Mock serviceUtils
jest.mock('../../src/services/serviceUtils', () => ({
  buildCsvFromColumns: jest.fn((columns) => ({
    headers: columns.map(c => c.name).join('|'),
    row: columns.map(c => c.value).join('|')
  })),
  createSaveApiBody: jest.fn((headers, row, tableName, uniqueColumn) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn
  })),
  makeSaveApiCall: jest.fn(),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn()
}));

import { createSaveApiBody, makeSaveApiCall } from '../../src/services/serviceUtils';

const mockedCreateSaveApiBody = createSaveApiBody as jest.MockedFunction<typeof createSaveApiBody>;
const mockedMakeSaveApiCall = makeSaveApiCall as jest.MockedFunction<typeof makeSaveApiCall>;

// Mock console methods
const mockConsoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

describe('notificationTypeSaveService', () => {
  const mockNotificationTypeData: NotificationTypeFormData = {
    notification_type: 'Email',
    description: 'Email notifications',
    is_active: true,
    is_enable: true
  };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.REACT_APP_DATA_API_URL = 'http://localhost:8099';
  });

  afterAll(() => {
    mockConsoleLog.mockRestore();
    mockConsoleError.mockRestore();
  });

  describe('buildNotificationTypeCsv', () => {
    it('should build CSV for new notification type operation', () => {
      const result = buildNotificationTypeCsv(mockNotificationTypeData, 'n');

      expect(result.headers).toContain('_ops');
      expect(result.headers).toContain('id');
      expect(result.headers).toContain('notification_type');
      expect(result.headers).toContain('description');
      expect(result.headers).toContain('is_active');
      expect(result.headers).toContain('is_enable');
      expect(result.row).toContain('n');
      expect(result.row).toContain("'Email'");
      expect(result.row).toContain("'Email notifications'");
      expect(result.row).toContain('true');
    });

    it('should build CSV for update operation with id', () => {
      const notificationTypeWithId: NotificationTypeFormData = {
        ...mockNotificationTypeData,
        id: 123
      };

      const result = buildNotificationTypeCsv(notificationTypeWithId, 'u');

      expect(result.headers).toContain('_ops');
      expect(result.headers).toContain('id');
      expect(result.row).toContain('u');
      expect(result.row).toContain('123');
    });

    it('should throw error for update operation without id when not using notification_type as unique', () => {
      expect(() => buildNotificationTypeCsv(mockNotificationTypeData, 'u', false)).toThrow(
        'id is required for update/delete operations unless using notification_type as unique column'
      );
    });

    it('should not throw error for update operation without id when using notification_type as unique', () => {
      const result = buildNotificationTypeCsv(mockNotificationTypeData, 'u', true);

      expect(result.headers).not.toContain('id');
      expect(result.row).toContain('u');
    });

    it('should throw error for delete operation without id when not using notification_type as unique', () => {
      expect(() => buildNotificationTypeCsv(mockNotificationTypeData, 'd', false)).toThrow(
        'id is required for update/delete operations unless using notification_type as unique column'
      );
    });

    it('should not throw error for delete operation without id when using notification_type as unique', () => {
      const result = buildNotificationTypeCsv(mockNotificationTypeData, 'd', true);

      expect(result.headers).not.toContain('id');
      expect(result.row).toContain('d');
    });

    it('should include optional description field when provided', () => {
      const result = buildNotificationTypeCsv(mockNotificationTypeData, 'n');

      expect(result.headers).toContain('description');
      expect(result.row).toContain("'Email notifications'");
    });

    it('should exclude optional description field when not provided', () => {
      const minimalNotificationType: NotificationTypeFormData = {
        notification_type: 'SMS',
        is_active: false,
        is_enable: false
      };

      const result = buildNotificationTypeCsv(minimalNotificationType, 'n');

      expect(result.headers).not.toContain('description');
    });

    it('should set is_active to false by default', () => {
      const notificationTypeWithoutActive: NotificationTypeFormData = {
        notification_type: 'SMS'
      };

      const result = buildNotificationTypeCsv(notificationTypeWithoutActive, 'n');

      expect(result.row).toContain('false'); // is_active default
    });

    it('should set is_enable to false by default', () => {
      const notificationTypeWithoutEnable: NotificationTypeFormData = {
        notification_type: 'SMS'
      };

      const result = buildNotificationTypeCsv(notificationTypeWithoutEnable, 'n');

      const isActiveIndex = result.row.split('|').indexOf('false');
      const isEnableIndex = result.row.split('|').lastIndexOf('false');
      expect(isEnableIndex).toBeGreaterThan(isActiveIndex);
    });

    it('should handle delete operation', () => {
      const notificationTypeWithId: NotificationTypeFormData = {
        ...mockNotificationTypeData,
        id: 999
      };

      const result = buildNotificationTypeCsv(notificationTypeWithId, 'd');

      expect(result.row).toContain('d');
      expect(result.row).toContain('999');
    });

    it('should handle boolean values correctly', () => {
      const notificationTypeWithBools: NotificationTypeFormData = {
        notification_type: 'Push',
        description: 'Push notifications',
        is_active: true,
        is_enable: false
      };

      const result = buildNotificationTypeCsv(notificationTypeWithBools, 'n');

      const parts = result.row.split('|');
      const isActiveIndex = result.headers.split('|').indexOf('is_active');
      const isEnableIndex = result.headers.split('|').indexOf('is_enable');

      expect(parts[isActiveIndex]).toBe('true');
      expect(parts[isEnableIndex]).toBe('false');
    });
  });

  describe('saveNotificationType', () => {
    it('should save notification type successfully with id', async () => {
      const mockResponse = {
        status: 'Ok',
        message: 'Notification type saved successfully'
      };

      mockedMakeSaveApiCall.mockResolvedValue(mockResponse);

      const notificationTypeWithId: NotificationTypeFormData = {
        ...mockNotificationTypeData,
        id: 123
      };

      const result = await saveNotificationType(notificationTypeWithId, 'u');

      expect(result).toEqual(mockResponse);
      expect(mockedCreateSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops|id|notification_type'),
        expect.stringContaining('u|123'),
        'notification_type',
        'id'
      );
      expect(mockedMakeSaveApiCall).toHaveBeenCalled();
    });

    it('should save notification type successfully using notification_type as unique', async () => {
      const mockResponse = {
        status: 'Ok',
        message: 'Notification type saved successfully'
      };

      mockedMakeSaveApiCall.mockResolvedValue(mockResponse);

      const result = await saveNotificationType(mockNotificationTypeData, 'u', true);

      expect(result).toEqual(mockResponse);
      expect(mockedCreateSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops|notification_type'),
        expect.any(String),
        'notification_type',
        'notification_type'
      );
    });

    it('should save new notification type successfully', async () => {
      const mockResponse = {
        status: 'Ok',
        message: 'Notification type created successfully'
      };

      mockedMakeSaveApiCall.mockResolvedValue(mockResponse);

      const result = await saveNotificationType(mockNotificationTypeData, 'n');

      expect(result).toEqual(mockResponse);
      expect(mockedCreateSaveApiBody).toHaveBeenCalledWith(
        expect.stringContaining('_ops|id|notification_type'),
        expect.stringContaining('n|'),
        'notification_type',
        'id'
      );
    });

    it('should handle save errors', async () => {
      const mockError = new Error('Save failed');
      mockedMakeSaveApiCall.mockRejectedValue(mockError);

      await expect(saveNotificationType(mockNotificationTypeData, 'n')).rejects.toThrow('Save failed');
    });

    it('should use notification_type as uniqueColumn when id is not provided for update', async () => {
      const mockResponse = {
        status: 'Ok',
        message: 'Notification type updated successfully'
      };

      mockedMakeSaveApiCall.mockResolvedValue(mockResponse);

      await saveNotificationType(mockNotificationTypeData, 'u', true);

      expect(mockedCreateSaveApiBody).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'notification_type',
        'notification_type'
      );
    });
  });
});


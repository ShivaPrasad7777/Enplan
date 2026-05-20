import { toggleSmtpProviderEnable } from '../../src/services/smtpProviderSaveService';
import * as serviceUtils from '../../src/services/serviceUtils';

// Mock the serviceUtils module used by the service under test
jest.mock('../../src/services/serviceUtils', () => ({
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
  createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn?: string) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn: uniqueColumn || 'config_id'
  })),
  makeSaveApiCall: jest.fn(),
} as any));

describe('toggleSmtpProviderEnable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('calls createSaveApiBody and makeSaveApiCall with isEnabled true', async () => {
    (serviceUtils.makeSaveApiCall as jest.Mock).mockResolvedValue({ success: true, id: '123' });

    const response = await toggleSmtpProviderEnable('123', true);

    expect(serviceUtils.logOperationStart).toHaveBeenCalledWith('TOGGLE SMTP PROVIDER ENABLE', expect.any(Object));
    expect(serviceUtils.logCsvData).toHaveBeenCalledWith('_ops|id|is_active', 'u|123|true');
    expect(serviceUtils.logOperationEnd).toHaveBeenCalledWith(31);
    expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith('_ops|id|is_active', 'u|123|true', 'smtp_config', 'id');
    expect(serviceUtils.makeSaveApiCall).toHaveBeenCalledWith(expect.any(Object), 'Toggle SMTP Provider Enable');
    expect(serviceUtils.logSaveSuccess).toHaveBeenCalledWith('SMTP provider toggle', '123', expect.any(Object));
    expect(response).toEqual({ success: true, id: '123' });
  });

  test('handles isEnabled false correctly', async () => {
    (serviceUtils.makeSaveApiCall as jest.Mock).mockResolvedValue({ success: true, id: '456' });

    const response = await toggleSmtpProviderEnable('456', false);

    expect(serviceUtils.logCsvData).toHaveBeenCalledWith('_ops|id|is_active', 'u|456|false');
    expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith('_ops|id|is_active', 'u|456|false', 'smtp_config', 'id');
    expect(response).toEqual({ success: true, id: '456' });
  });

  test('propagates errors from makeSaveApiCall', async () => {
    (serviceUtils.makeSaveApiCall as jest.Mock).mockRejectedValue(new Error('Network failure'));

    await expect(toggleSmtpProviderEnable('789', true)).rejects.toThrow('Network failure');

    expect(serviceUtils.logCsvData).toHaveBeenCalledWith('_ops|id|is_active', 'u|789|true');
    expect(serviceUtils.logSaveSuccess).not.toHaveBeenCalled();
  });
});

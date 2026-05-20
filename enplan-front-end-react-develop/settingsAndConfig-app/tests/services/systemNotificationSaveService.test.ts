import { jest } from '@jest/globals';

//   finalizeCsvAndLog: (...args: any[]) => finalizeCsvAndLogMock(...args),
// }));
// Mock axios so makeSaveApiCall uses controlled responses
jest.mock('axios', () => ({ post: jest.fn() }));
const axios = require('axios');
const createSaveApiBodyMock = jest.fn().mockImplementation((h, r, tableName, uniqueColumn) => ({ tableName, csvData: [h, r], hasHeaders: true, uniqueColumn }));
const logSaveSuccessMock = jest.fn();
const buildCsvFromColumnsMock = jest.fn().mockImplementation((cols: any[]) => {
  const headers = cols.filter(c => c.include).map(c => c.name).join('|');
  const row = cols.filter(c => c.include).map(c => c.value).join('|');
  return { headers, row };
});
const finalizeCsvAndLogMock = jest.fn().mockImplementation((label, columns, context, sep) => ({ headers: 'h', row: 'r' }));
const makeSaveApiCallMock = jest.fn();
const logOperationStartMock = jest.fn();
const logCsvDataMock = jest.fn();
const logOperationEndMock = jest.fn();

// Mock saveCsvHelpers before importing the module under test so its call is intercepted
jest.mock('../../src/services/saveCsvHelpers', () => ({
  finalizeCsvAndLog: (...args: any[]) => finalizeCsvAndLogMock(...args),
}));

// Now import the module under test and related helpers
import * as svc from '../../src/services/systemNotificationSaveService';
import * as saveCsvHelpers from '../../src/services/saveCsvHelpers';
import * as serviceUtils from '../../src/services/serviceUtils';

describe('systemNotificationSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(serviceUtils, 'createSaveApiBody').mockImplementation(createSaveApiBodyMock as any);
    jest.spyOn(serviceUtils, 'logSaveSuccess').mockImplementation(logSaveSuccessMock as any);
  });

  test('builds CSV for new record, calls API and logs success', async () => {
    // mock axios response used by makeSaveApiCall
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok', data: 'ok' }, status: 200 });

    const response = await svc.saveSystemNotification('weekly', true, '09:00', ['Mon']);

    // API was called and response returned
    expect(axios.post).toHaveBeenCalled();
    expect(response).toEqual({ status: 'Ok', data: 'ok' });

    // finalizeCsvAndLog should have been called with constructed columns
    expect(finalizeCsvAndLogMock).toHaveBeenCalledTimes(1);
    const columnsArg = finalizeCsvAndLogMock.mock.calls[0][1];

    // first column is _ops with value 'n' for new
    expect(columnsArg[0].name).toBe('_ops');
    expect(columnsArg[0].value).toBe('n');

    // id column should be present with empty value for new
    const idCol = columnsArg.find((c: any) => c.name === 'id');
    expect(idCol).toBeDefined();
    expect(idCol.value).toBe('');

    // created_at AND updated_at should be present for new records
    expect(columnsArg.some((c: any) => c.name === 'created_at')).toBe(true);
    expect(columnsArg.some((c: any) => c.name === 'updated_at')).toBe(true);

    // logSaveSuccess should be called with the provided frequency
    expect(logSaveSuccessMock).toHaveBeenCalledWith('System notification', 'weekly', expect.any(Object));
  });

  test('builds CSV for update (id provided): includes quoted id and updated_at only', async () => {
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok' }, status: 200 });

    const response = await svc.saveSystemNotification('daily', false, '08:00', ['Tue'], '42');

    expect(axios.post).toHaveBeenCalled();
    expect(response).toEqual({ status: 'Ok' });

    expect(finalizeCsvAndLogMock).toHaveBeenCalledTimes(1);
    const columnsArg = finalizeCsvAndLogMock.mock.calls[0][1];

    // _ops should be 'u' for update
    expect(columnsArg[0].value).toBe('u');

    // id column should be quoted (starts and ends with single quote)
    const idCol = columnsArg.find((c: any) => c.name === 'id');
    expect(idCol).toBeDefined();
    expect(idCol.value.startsWith("'")).toBe(true);
    expect(idCol.value.endsWith("'")).toBe(true);

    // created_at should NOT be present for update
    expect(columnsArg.some((c: any) => c.name === 'created_at')).toBe(false);
    // updated_at should be present
    expect(columnsArg.some((c: any) => c.name === 'updated_at')).toBe(true);
  });

  test('propagates API errors and does not call logSaveSuccess', async () => {
    (axios.post as jest.Mock).mockRejectedValue(new Error('boom'));

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await expect(svc.saveSystemNotification('x', false, '', [], undefined)).rejects.toThrow('boom');

    expect(axios.post).toHaveBeenCalled();
    expect(logSaveSuccessMock).not.toHaveBeenCalled();
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  test('uses "new" identifier when frequency is falsy', async () => {
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok' }, status: 200 });

    await svc.saveSystemNotification('', false, '', []);

    expect(logSaveSuccessMock).toHaveBeenCalledWith('System notification', 'new', expect.any(Object));
  });
});

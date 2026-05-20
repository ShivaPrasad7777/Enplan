/* eslint-disable @typescript-eslint/no-var-requires */
jest.mock('../../src/utils/saveServiceUtils', () => {
  return {
    formatTimestamp: jest.fn(() => 'NOW_TS'),
    formatTimestampForJson: jest.fn(() => 'FTJ'),
    formatDateToTimestamp: jest.fn((t: string) => `DATE_${t}`),
    makeSaveApiCall: jest.fn((...args: any[]) => ({ calledWith: args })),
    buildCsvFromColumns: jest.fn(() => 'CSV_STR'),
    buildInitialCsvColumns: jest.fn((op: any, formId: any, unique: any) => [
      { name: 'op', include: true, value: op },
      { name: unique, include: true, value: formId || 'default' },
    ]),
    createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn: string) => ({
      tableName,
      csvData: [row],
      hasHeaders: headers === 'H',
      uniqueColumn,
    })),
    logCsvData: jest.fn(),
    logOperationStart: jest.fn(),
    logOperationEnd: jest.fn(),
    logSaveSuccess: jest.fn(),
  };
});

import {
  addTimestampField,
  buildInitialCsvColumns,
  createSaveApiBody,
  formatTimestampForJson,
  formatDateToTimestamp,
  makeSaveApiCall,
  buildCsvFromColumns,
  logCsvData,
  logOperationStart,
  logOperationEnd,
  logSaveSuccess,
} from '../../src/services/serviceUtils';

const saveUtils = jest.requireMock('../../src/utils/saveServiceUtils');

describe('serviceUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('re-exported functions call underlying implementations', () => {
    // call a few re-exported utilities
    const a = formatTimestampForJson('in');
    expect(saveUtils.formatTimestampForJson).toHaveBeenCalledWith('in');
    const b = formatDateToTimestamp('2020');
    expect(saveUtils.formatDateToTimestamp).toHaveBeenCalledWith('2020');

    const res = makeSaveApiCall('x', 1);
    expect(saveUtils.makeSaveApiCall).toHaveBeenCalledWith('x', 1);
    expect(res).toEqual({ calledWith: ['x', 1] });

    expect(buildCsvFromColumns()).toBe('CSV_STR');
    expect(saveUtils.buildCsvFromColumns).toHaveBeenCalled();

    // log functions are re-exported, just ensure they are callable
    logCsvData('d');
    logOperationStart('s');
    logOperationEnd('e');
    logSaveSuccess('ok');
    expect(saveUtils.logCsvData).toHaveBeenCalledWith('d');
    expect(saveUtils.logOperationStart).toHaveBeenCalledWith('s');
    expect(saveUtils.logOperationEnd).toHaveBeenCalledWith('e');
    expect(saveUtils.logSaveSuccess).toHaveBeenCalledWith('ok');
  });

  test('addTimestampField uses formatDateToTimestamp when timestamp provided', () => {
    const cols: Array<{ name: string; include: boolean; value: string }> = [];
    addTimestampField(cols, 'fieldA', '2021-01-01');
    expect(saveUtils.formatDateToTimestamp).toHaveBeenCalledWith('2021-01-01');
    expect(cols).toHaveLength(1);
    expect(cols[0]).toEqual({ name: 'fieldA', include: true, value: 'DATE_2021-01-01' });
  });

  test('addTimestampField uses formatTimestamp when timestamp not provided', () => {
    const cols: Array<{ name: string; include: boolean; value: string }> = [];
    addTimestampField(cols, 'fieldB');
    expect(saveUtils.formatTimestamp).toHaveBeenCalled();
    expect(cols[0]).toEqual({ name: 'fieldB', include: true, value: 'NOW_TS' });
  });

  test('buildInitialCsvColumns forwards config_id to base', () => {
    const out = buildInitialCsvColumns('n', 'form-1');
    expect(saveUtils.buildInitialCsvColumns).toHaveBeenCalledWith('n', 'form-1', 'config_id');
    expect(Array.isArray(out)).toBe(true);
    expect(out[1].name).toBe('config_id');
  });

  test('createSaveApiBody forwards default uniqueColumn and custom value', () => {
    const defaultBody = createSaveApiBody('H', 'row1', 'table1');
    expect(saveUtils.createSaveApiBody).toHaveBeenCalledWith('H', 'row1', 'table1', 'config_id');
    expect(defaultBody.tableName).toBe('table1');

    const customBody = createSaveApiBody('X', 'row2', 'table2', 'custom_id');
    expect(saveUtils.createSaveApiBody).toHaveBeenCalledWith('X', 'row2', 'table2', 'custom_id');
    expect(customBody.uniqueColumn).toBe('custom_id');
  });
});

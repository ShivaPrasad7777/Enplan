import { saveMasterAndColumns } from '../../src/services/masterTableUpdateService';
import { saveDataApiCall, formatTimestamp } from 'commonApp/apiUtils';

jest.mock('commonApp/apiUtils', () => ({
  saveDataApiCall: jest.fn(),
  formatTimestamp: jest.fn(),
}));

const mockedSave = saveDataApiCall as jest.MockedFunction<typeof saveDataApiCall>;
const mockedFmt = formatTimestamp as jest.MockedFunction<typeof formatTimestamp>;

beforeEach(() => {
  jest.clearAllMocks();
});

test('no master id and empty columns -> no API calls, returns success', async () => {
  const payload = {
    tableName: 'tbl',
    groupName: 'grp',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [] as any[],
  };

  const res = await saveMasterAndColumns(payload as any);

  expect(res).toEqual({ success: true, message: 'Saved master and column data' });
  expect(mockedSave).not.toHaveBeenCalled();
});

test('saves master and columns with correct CSV formatting and escaping', async () => {
  mockedFmt.mockImplementation((d?: string) => (d ? `FMT:${d}` : 'FMT:now'));
  mockedSave.mockResolvedValue(undefined);

  const payload = {
    masterTableId: 'm1',
    tableName: "table'name",
    groupName: 'group',
    isDependentMaster: true,
    enableBuddy: false,
    importSqlQuery: "select 'x'",
    updatedBy: undefined,
    updatedDate: '2020-01-01T00:00:00Z',
    columns: [
      {
        id: 'c1',
        mastertableId: 'm1',
        columnName: 'col1',
        dataType: 'int',
        isNullable: false,
        isPrimaryKey: true,
        isUniqueColumn: false,
        enablePermissionFilter: true,
        transformExpression: 'expr',
        sourceColumn: null,
        columnMappingType: null,
      },
      {
        columnName: "col2's",
        dataType: 'varchar',
        isNullable: true,
        isPrimaryKey: false,
        isUniqueColumn: true,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: 'src',
        columnMappingType: 'map',
      },
    ],
  };

  const res = await saveMasterAndColumns(payload as any);

  expect(res).toEqual({ success: true, message: 'Saved master and column data' });
  expect(mockedSave).toHaveBeenCalledTimes(2);

  const firstCall = mockedSave.mock.calls[0][0] as any;
  expect(firstCall.tableName).toBe('mastertables');
  expect(Array.isArray(firstCall.csvData)).toBe(true);
  // header + single row
  expect(firstCall.csvData[0]).toMatch(/^_ops\|id\|tablename\|groupname/);
  // id quoted, table name escaping single quote, import sql escaped, updatedDate uses mocked fmt
  expect(firstCall.csvData[1]).toContain("'m1'");
  expect(firstCall.csvData[1]).toContain("'table''name'");
  expect(firstCall.csvData[1]).toContain("'select ''x'''");
  expect(firstCall.csvData[1]).toContain('FMT:2020-01-01T00:00:00Z');

  const secondCall = mockedSave.mock.calls[1][0] as any;
  expect(secondCall.tableName).toBe('mastertable_columns');
  expect(secondCall.csvData[0]).toMatch(/^_ops\|id\|mastertableid\|columnname/);
  // first column update row
  const rows = secondCall.csvData.slice(1);
  expect(rows.length).toBe(2);
  expect(rows[0]).toContain("u|");
  expect(rows[0]).toContain("'c1'");
  expect(rows[0]).toContain("'m1'");
  expect(rows[0]).toContain("'expr'");
  // second column insert row
  expect(rows[1]).toContain("n|");
  expect(rows[1]).toContain("''|");
  expect(rows[1]).toContain("'m1'");
  expect(rows[1]).toContain("'col2''s'");
  expect(rows[1]).toContain("'map'");
});

test('returns failure when saveDataApiCall throws on columns', async () => {
  // first call (master) succeeds, second (columns) throws
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockImplementation(async (arg: any) => {
    if (arg.tableName === 'mastertable_columns') throw new Error('boom');
    return Promise.resolve(undefined);
  });

  const payload = {
    masterTableId: 'm1',
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [
      {
        columnName: 'c',
        dataType: 'd',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        columnMappingType: null,
      },
    ],
  };

  const res = await saveMasterAndColumns(payload as any);

  expect(res.success).toBe(false);
  expect(res.message).toBe('boom');
  expect(res.error).toBeInstanceOf(Error);
  expect(mockedSave).toHaveBeenCalled();
});

test('handles undefined tableName (quoteString returns NULL) and updatedBy branch', async () => {
  // Make formatTimestamp predictable and make saveDataApiCall succeed
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    masterTableId: 'm2',
    tableName: undefined, // force quoteString(undefined) path
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: true,
    updatedBy: 'updater', // cover quoteString(p.updatedBy) branch
    columns: [],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  // master save should have been called once
  expect(mockedSave).toHaveBeenCalledTimes(1);
  const masterCsv = mockedSave.mock.calls[0][0].csvData as string[];
  // tableName was undefined so quoteString returned 'NULL' and therefore the row contains |NULL|
  expect(masterCsv[1]).toContain('|NULL|');
  // updatedBy should be quoted
  expect(masterCsv[1]).toContain("'updater'");
});

test('columns fallback masterId and dataType to empty string when missing', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    // no masterTableId here -> masterIdVal should fallback to '' for columns
    columns: [
      {
        // no mastertableId
        columnName: 'colX',
        // no dataType
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        columnMappingType: null,
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  // second save call is for columns
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns');
  expect(colsCall).toBeDefined();
  const colsCsv = colsCall![0].csvData as string[];
  // master id portion should be empty string quoted -> '' (i.e., two single quotes)
  expect(colsCsv[1]).toContain("|''|");
  // dataType fallback should produce '' as well (appears after the column name)
  expect(colsCsv[1]).toContain("'colX'|''|");
});

test('catch block uses fallback message when thrown error has no message', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  // Throw a non-Error value (no message) to hit the ?? fallback
  mockedSave.mockImplementation(async (arg: any) => {
    if (arg.tableName === 'mastertables') return Promise.resolve(undefined);
    throw { code: 123 } as any;
  });

  const payload: any = {
    masterTableId: 'm3',
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [
      {
        columnName: 'c',
        dataType: 'd',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        columnMappingType: null,
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(false);
  expect(res.message).toBe('Failed to save master and columns');
});

test('handles payload.id as master identifier (legacy id field)', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    id: 'legacy123', // legacy field instead of masterTableId
    tableName: 'tbl',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  // master save should have been called once and include legacy id
  const masterCsv = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertables')![0].csvData as string[];
  expect(masterCsv[1]).toContain("'legacy123'");
});

test('produces delete row when column has _op: "d"', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    masterTableId: 'mDel',
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [
      {
        id: 'toDelete',
        _op: 'd',
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns')![0].csvData as string[];
  // delete row should start with d| and include quoted id
  expect(colsCall.slice(1).join('|')).toContain("d|'toDelete'");
});

test('produces delete row with NULL id when column delete has no id', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    masterTableId: 'mDel',
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [
      {
        // no id provided, but delete op set
        _op: 'd',
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns')![0].csvData as string[];
  expect(colsCall.slice(1).join('|')).toContain('d|NULL|');
});

test('accepts legacy mapping fields columnMapping and dataIngestionMethod', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    masterTableId: 'mMap',
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [
      {
        columnName: 'a',
        dataType: 's',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        columnMapping: 'legacyMap',
      },
      {
        columnName: 'b',
        dataType: 's',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        dataIngestionMethod: 'ingest',
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns')![0].csvData as string[];
  const joined = colsCall.join('|');
  expect(joined).toContain("'legacyMap'");
  expect(joined).toContain("'ingest'");
});

test('when no master id but columns present, only columns are saved', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    columns: [
      {
        columnName: 'onlycol',
        dataType: 's',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        columnMappingType: null,
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  // ensure we did not call mastertables save
  const masterCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertables');
  expect(masterCall).toBeUndefined();
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns');
  expect(colsCall).toBeDefined();
});

test('uses columnMappings fallback when columns is missing', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    // use legacy/response columnMappings property instead of columns
    columnMappings: [
      {
        columnName: 'cm1',
        dataType: 's',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        enablePermissionFilter: false,
        transformExpression: null,
        sourceColumn: null,
        columnMappingType: null,
      },
    ],
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns');
  expect(colsCall).toBeDefined();
  const colsCsv = colsCall![0].csvData as string[];
  expect(colsCsv.join('|')).toContain("'cm1'");
});

test('handles when neither columns nor columnMappings are present on payload', async () => {
  mockedFmt.mockReturnValue('FMT:now');
  mockedSave.mockResolvedValue(undefined);

  const payload: any = {
    masterTableId: 'mOnly',
    tableName: 't',
    groupName: 'g',
    isDependentMaster: false,
    enableBuddy: false,
    // no `columns` or `columnMappings` properties at all
  };

  const res = await saveMasterAndColumns(payload);
  expect(res.success).toBe(true);
  // master should be saved
  const masterCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertables');
  expect(masterCall).toBeDefined();
  // columns should not be saved
  const colsCall = mockedSave.mock.calls.find((c) => c[0].tableName === 'mastertable_columns');
  expect(colsCall).toBeUndefined();
});

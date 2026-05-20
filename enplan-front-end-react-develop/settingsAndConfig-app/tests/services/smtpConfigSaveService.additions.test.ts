import { buildSmtpConfigCsv, saveSmtpConfig } from '../../src/services/smtpConfigSaveService';

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn(() => ({})),
  makeSaveApiCall: jest.fn(() => Promise.resolve({ status: 'Ok' })),
  logSaveSuccess: jest.fn(),
}));

jest.mock('../../src/services/saveCsvHelpers', () => ({
  addIdColumn: (columns: any[], op: any, id?: any) => {
    if (op === 'u' || op === 'd') {
      if (id === undefined || id === null) throw new Error('id is required for update/delete operations');
      columns.push({ name: 'id', include: true, value: String(id) });
    } else {
      columns.push({ name: 'id', include: true, value: '' });
    }
  },
  addIsActiveColumn: (columns: any[], is_active: any) => {
    const val = (is_active === undefined ? true : is_active) ? 'true' : 'false';
    columns.push({ name: 'is_active', include: true, value: val });
  },
  addTimestamps: (columns: any[], op: any) => {
    if (op === 'n') columns.push({ name: 'created_at', include: true, value: 'ts' });
    columns.push({ name: 'updated_at', include: true, value: 'ts' });
  },
  finalizeCsvAndLog: (label: string, columns: any[]) => ({ headers: columns.map((c: any) => c.name).join('|'), row: columns.map((c: any) => String(c.value)).join('|') }),
}));

jest.mock('../../src/utils/saveServiceUtils', () => ({ quoteString: jest.fn((s: string) => `'${s}'`) }));

const svcUtils = () => require('../../src/services/serviceUtils');

describe('smtpConfigSaveService - additions', () => {
  beforeEach(() => jest.clearAllMocks());

  it('buildSmtpConfigCsv: uses username when from_email missing and default is_active true', () => {
    const { headers, row } = buildSmtpConfigCsv({ provider: 'p', smtp_server: 's', port: 25, encryption: 'E', username: 'u@e' } as any, 'n');
    expect(headers).toContain('from_email');
    expect(row).toContain("'u@e'");
    expect(row).toContain('true');
  });

  it('buildSmtpConfigCsv: port fallback to 0 when missing', () => {
    const { row } = buildSmtpConfigCsv({ provider: 'p', smtp_server: 's', encryption: 'E', username: 'u@e' } as any, 'n');
    expect(row).toContain('0');
  });

  it('buildSmtpConfigCsv: update requires id', () => {
    expect(() => buildSmtpConfigCsv({ provider: 'p' } as any, 'u')).toThrow('id is required for update/delete operations');
    const { row } = buildSmtpConfigCsv({ id: 2, provider: 'p', smtp_server: 's', port: 25, encryption: 'E', username: 'u@e' } as any, 'u');
    expect(row).toContain('2');
  });

  it('saveSmtpConfig: logs when JSON.stringify fails and calls makeSaveApiCall', async () => {
    const circular: any = {};
    circular.self = circular;
    (svcUtils().createSaveApiBody as jest.Mock).mockReturnValueOnce(circular);
    const spyLog = jest.spyOn(console, 'log').mockImplementation(() => {});
    (svcUtils().makeSaveApiCall as jest.Mock).mockResolvedValueOnce({ status: 'Ok' });

    const res = await saveSmtpConfig({ provider: 'p', smtp_server: 's', port: 25, encryption: 'E', username: 'u@e' } as any, 'n');
    expect(spyLog).toHaveBeenCalled();
    expect(svcUtils().makeSaveApiCall).toHaveBeenCalledWith(expect.any(Object), 'Save SMTP Configuration');
    expect(res).toEqual({ status: 'Ok' });
    spyLog.mockRestore();
  });

  it('saveSmtpConfig: propagates API errors', async () => {
    (svcUtils().createSaveApiBody as jest.Mock).mockReturnValue({});
    (svcUtils().makeSaveApiCall as jest.Mock).mockRejectedValueOnce(new Error('api fail'));
    await expect(saveSmtpConfig({ provider: 'p', smtp_server: 's', port: 25, encryption: 'E', username: 'u@e' } as any, 'n')).rejects.toThrow('api fail');
  });
});

export { };

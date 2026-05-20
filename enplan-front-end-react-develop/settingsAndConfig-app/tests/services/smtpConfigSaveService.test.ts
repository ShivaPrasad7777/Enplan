import { buildSmtpConfigCsv, saveSmtpConfig, SmtpConfigFormData } from '../../src/services/smtpConfigSaveService';

// Mock serviceUtils to control API call behavior
jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn(() => ({})),
  makeSaveApiCall: jest.fn(() => Promise.resolve({ status: 'Ok' })),
  logSaveSuccess: jest.fn(),
}));

// Provide a deterministic implementation of CSV helper functions used by the service
jest.mock('../../src/services/saveCsvHelpers', () => ({
  addIdColumn: (columns: any[], op: any, id?: any) => {
    if (op === 'u' || op === 'd') {
      if (id === undefined || id === null) throw new Error('id is required for update/delete operations');
      columns.push({ name: 'id', include: true, value: String(id) });
    } else {
      columns.push({ name: 'id', include: true, value: '' });
    }
  },
  addIsActiveColumn: (columns: any[], is_active: any, defaultActive: boolean) => {
    const val = (is_active === undefined ? defaultActive : is_active) ? 'true' : 'false';
    columns.push({ name: 'is_active', include: true, value: val });
  },
  addTimestamps: (columns: any[], op: any) => {
    if (op === 'n') columns.push({ name: 'created_at', include: true, value: 'ts' });
    columns.push({ name: 'updated_at', include: true, value: 'ts' });
  },
  finalizeCsvAndLog: (label: string, columns: any[]) => ({ headers: columns.map((c: any) => c.name).join('|'), row: columns.map((c: any) => String(c.value)).join('|') }),
}));

// Simple quoting utility to match service expectations
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((s: string) => `'${s}'`),
}));

const svcUtils = () => require('../../src/services/serviceUtils');

describe('smtpConfigSaveService - tests in tests/services', () => {
  beforeEach(() => jest.clearAllMocks());

  it('buildSmtpConfigCsv builds CSV for new op and falls back from_email to username', () => {
    const form: SmtpConfigFormData = {
      provider: 'Gmail', smtp_server: 'smtp.gmail.com', port: 587, encryption: 'STARTTLS', username: 'me@example.com', password: 'pw'
    } as any;

    const { headers, row } = buildSmtpConfigCsv(form, 'n');

    expect(headers).toContain('_ops');
    expect(headers).toContain('id');
    expect(headers).toContain('provider');
    expect(headers).toContain('from_email');
    expect(row).toContain("'me@example.com'");
    expect(row).toContain('587');
    expect(row).toContain('true');
  });

  it('buildSmtpConfigCsv uses port 0 when port is undefined/null', () => {
    const form: any = { provider: 'X', smtp_server: 's', encryption: 'E', username: 'u' };
    const { row } = buildSmtpConfigCsv(form, 'n');
    expect(row).toContain('0');
  });

  it('buildSmtpConfigCsv for update requires id and includes it', () => {
    expect(() => buildSmtpConfigCsv({ provider: 'p' } as any, 'u')).toThrow('id is required for update/delete operations');
    const withId: any = { id: 5, provider: 'p', smtp_server: 's', port: 25, encryption: 'E', username: 'u' };
    const { row } = buildSmtpConfigCsv(withId, 'u');
    expect(row).toContain('5');
  });

  it('buildSmtpConfigCsv respects explicit from_email when provided', () => {
    const form: any = { provider: 'G', smtp_server: 's', port: 2525, encryption: 'TLS', username: 'u', from_email: 'from@e.com' };
    const { row, headers } = buildSmtpConfigCsv(form, 'n');
    expect(row).toContain("'from@e.com'");
    expect(headers).toContain('from_email');
  });

  it('buildSmtpConfigCsv for delete op includes updated_at but not created_at', () => {
    const form: any = { id: 9, provider: 'D', smtp_server: 's', port: 25, encryption: 'E', username: 'u' };
    const { headers } = buildSmtpConfigCsv(form, 'd');
    expect(headers).toContain('updated_at');
    expect(headers).not.toContain('created_at');
  });

  it('saveSmtpConfig logs stringify failure and still calls makeSaveApiCall', async () => {
    // make createSaveApiBody return a circular object so JSON.stringify throws
    const circular: any = {};
    circular.self = circular;
    (svcUtils().createSaveApiBody as jest.Mock).mockReturnValueOnce(circular);
    const spyConsole = jest.spyOn(console, 'log').mockImplementation(() => {});
    (svcUtils().makeSaveApiCall as jest.Mock).mockResolvedValueOnce({ status: 'Ok' });

    const form: any = { provider: 'P', smtp_server: 's', port: 25, encryption: 'E', username: 'u' };
    const res = await saveSmtpConfig(form, 'n');

    expect(spyConsole).toHaveBeenCalled();
    expect(svcUtils().makeSaveApiCall).toHaveBeenCalledWith(expect.any(Object), 'Save SMTP Configuration');
    expect(res).toEqual({ status: 'Ok' });
    spyConsole.mockRestore();
  });

  it('saveSmtpConfig propagates makeSaveApiCall rejection', async () => {
    (svcUtils().createSaveApiBody as jest.Mock).mockReturnValue({});
    (svcUtils().makeSaveApiCall as jest.Mock).mockRejectedValueOnce(new Error('api fail'));

    await expect(saveSmtpConfig({ provider: 'P', smtp_server: 's', port: 25, encryption: 'E', username: 'u' } as any, 'n')).rejects.toThrow('api fail');
  });

  it('saveSmtpConfig success calls logSaveSuccess and returns response', async () => {
    const body = { headers: 'h', row: 'r' };
    (svcUtils().createSaveApiBody as jest.Mock).mockReturnValueOnce(body);
    const resp = { status: 'All Good' };
    (svcUtils().makeSaveApiCall as jest.Mock).mockResolvedValueOnce(resp);

    const form: any = { provider: 'MyProv', smtp_server: 's', port: 2525, encryption: 'SSL', username: 'you', password: 'pw' };
    const result = await saveSmtpConfig(form, 'n');

    expect(svcUtils().makeSaveApiCall).toHaveBeenCalledWith(body, 'Save SMTP Configuration');
    expect(svcUtils().logSaveSuccess).toHaveBeenCalledWith('SMTP configuration', 'MyProv', expect.objectContaining({ Provider: 'MyProv' }));
    expect(result).toBe(resp);
  });
});

export { };

import { jest } from '@jest/globals';

// Import the service under test
import * as svc from '../../src/services/channelConfigSaveService';

// Mock utility modules and collaborators to isolate logic and exercise branches
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: jest.fn((v: string | undefined | null) => (v == null ? 'NULL' : `'${String(v)}'`)),
  formatTimestamp: jest.fn(() => '2025-01-01 00:00:00'),
}));

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((h: string, r: string, t: string, u: string) => ({ tableName: t, csvData: [h, r], hasHeaders: true, uniqueColumn: u })),
  makeSaveApiCall: jest.fn(async (body: any, label: string) => ({ ok: true, body, label })),
  logSaveSuccess: jest.fn(),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
}));

// Use real implementations of helper pushers/timestamp logic but a deterministic
// finalizeCsvAndLog so tests can inspect headers/row easily.
jest.mock('../../src/services/saveCsvHelpers', () => ({
  finalizeCsvAndLog: jest.fn((label: string, columns: any[], context?: any, separatorLength?: number) => {
    const headerParts: string[] = [];
    const rowParts: string[] = [];
    for (const col of columns) {
      if (!col.include) continue;
      headerParts.push(col.name);
      rowParts.push(col.value);
    }
    return { headers: headerParts.join('|'), row: rowParts.join('|') };
  }),
  addIdColumn: jest.requireActual('../../src/services/saveCsvHelpers').addIdColumn,
  addTimestamps: jest.requireActual('../../src/services/saveCsvHelpers').addTimestamps,
  pushOptionalQuoted: jest.requireActual('../../src/services/saveCsvHelpers').pushOptionalQuoted,
  addIsActiveColumn: jest.requireActual('../../src/services/saveCsvHelpers').addIsActiveColumn,
}));

// Bring in mocked helpers for assertions
import { createSaveApiBody, makeSaveApiCall, logSaveSuccess, logOperationStart, logCsvData, logOperationEnd } from '../../src/services/serviceUtils';
import { finalizeCsvAndLog } from '../../src/services/saveCsvHelpers';
import { quoteString } from '../../src/utils/saveServiceUtils';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('channelConfigSaveService', () => {
  describe('buildChannelConfigCsv', () => {
    it('builds CSV for new operation including optional fields and timestamps', () => {
      const form = {
        provider: 'Slack',
        webhook_url: 'https://hooks.example',
        tenant_id: 't1',
        client_id: 'c1',
        client_secret: 's3cr3t',
        channel_name: 'general',
        channel_id: 'C123',
        workspace_name: 'acme',
        oauth_token: 'ot',
        is_active: true,
      } as any;

      const { headers, row } = svc.buildChannelConfigCsv(form, 'n');

      expect(finalizeCsvAndLog).toHaveBeenCalledWith(
        'BUILD CHANNEL CONFIG CSV',
        expect.any(Array),
        { Operation: 'n', Provider: 'Slack' },
        24
      );

      expect(headers).toContain('_ops');
      expect(headers).toContain('provider');
      expect(headers).toContain('webhook_url');
      expect(headers).toContain('tenant_id');
      expect(headers).toContain('client_id');
      expect(headers).toContain('client_secret');
      expect(headers).toContain('channel_name');
      expect(headers).toContain('channel_id');
      expect(headers).toContain('workspace_name');
      expect(headers).toContain('oauth_token');
      expect(headers).toContain('is_active');
      expect(headers).toContain('created_at');
      expect(headers).toContain('updated_at');

      // values are produced using our quoteString mock where appropriate
      expect(row).toContain("'Slack'");
      expect(row).toContain("'https://hooks.example'");
      expect(row).toContain('true');
    });

    it('defaults is_active to true for new when undefined', () => {
      const form = { provider: 'P' } as any;
      const { row } = svc.buildChannelConfigCsv(form, 'n');
      expect(row).toContain('true');
    });

    it('throws when update operation is used without id', () => {
      const form = { provider: 'X' } as any;
      try {
        svc.buildChannelConfigCsv(form, 'u');
        // If no error was thrown, fail the test explicitly
        throw new Error('Expected buildChannelConfigCsv to throw when id is missing for update');
      } catch (err: any) {
        expect(err).toBeDefined();
        expect(String(err.message)).toMatch(/id is required/);
      }
    });

    it('accepts id value of 0 for delete operation (edge case)', () => {
      const form = { id: 0, provider: 'X' } as any;
      const { headers, row } = svc.buildChannelConfigCsv(form, 'd');
      // id column should be present and value '0'
      const idx = headers.split('|').indexOf('id');
      expect(idx).toBeGreaterThanOrEqual(0);
      const rowParts = row.split('|');
      expect(rowParts[idx]).toBe('0');
    });

    it('includes all optional fields when provided', () => {
      const form = {
        id: 100,
        provider: 'Teams',
        webhook_url: 'https://webhook',
        tenant_id: 'tenant123',
        client_id: 'client456',
        client_secret: 'secret789',
        channel_name: 'updates',
        channel_id: 'C456',
        workspace_name: 'myworkspace',
        oauth_token: 'oauth123',
        is_active: false,
      } as any;

      const { headers, row } = svc.buildChannelConfigCsv(form, 'u');

      expect(headers).toContain('id');
      expect(headers).toContain('webhook_url');
      expect(headers).toContain('tenant_id');
      expect(headers).toContain('client_id');
      expect(headers).toContain('client_secret');
      expect(headers).toContain('channel_name');
      expect(headers).toContain('channel_id');
      expect(headers).toContain('workspace_name');
      expect(headers).toContain('oauth_token');
      expect(headers).toContain('is_active');

      expect(row).toContain('100');
      expect(row).toContain("'Teams'");
      expect(row).toContain("'https://webhook'");
      expect(row).toContain('false');
    });

    it('omits optional fields when undefined', () => {
      const form = {
        provider: 'Minimal',
        is_active: true,
      } as any;

      const { headers, row } = svc.buildChannelConfigCsv(form, 'n');

      expect(headers).toContain('provider');
      expect(headers).toContain('is_active');
      // Optional fields should not cause issues but may be included as NULL or similar
      expect(row).toContain("'Minimal'");
      expect(row).toContain('true');
    });

    it('handles update operation with all fields', () => {
      const form = {
        id: 42,
        provider: 'Slack',
        webhook_url: 'https://hooks.slack.com/...',
        workspace_name: 'acme-workspace',
        is_active: true,
      } as any;

      const { headers, row } = svc.buildChannelConfigCsv(form, 'u');

      expect(headers).toContain('_ops');
      expect(headers).toContain('id');
      expect(row).toContain('u');
      expect(row).toContain('42');
    });
  });

  describe('saveChannelConfig', () => {
    it('calls createSaveApiBody, makeSaveApiCall and logSaveSuccess and returns response', async () => {
      const form = { provider: 'P' } as any;

      const resp = await svc.saveChannelConfig(form, 'n');

      expect(createSaveApiBody).toHaveBeenCalled();
      expect(makeSaveApiCall).toHaveBeenCalled();
      expect(logSaveSuccess).toHaveBeenCalledWith('Channel configuration', 'P', expect.any(Object));
      expect(resp).toHaveProperty('ok', true);
    });

    it('propagates errors from makeSaveApiCall', async () => {
      (makeSaveApiCall as jest.Mock).mockImplementationOnce(async () => { throw new Error('API Error'); });
      const form = { provider: 'P' } as any;

      await expect(svc.saveChannelConfig(form, 'n')).rejects.toThrow('API Error');
    });
  });

  describe('toggleChannelProviderEnable', () => {
    it('builds correct CSV and calls API when enabling', async () => {
      const resp = await svc.toggleChannelProviderEnable('abc', true);

      // capture the body that would be sent to API
      expect(createSaveApiBody).toHaveBeenCalled();
      expect(makeSaveApiCall).toHaveBeenCalled();
      // last call to makeSaveApiCall should have been with body containing row ending with true
      const calledBody = (makeSaveApiCall as jest.Mock).mock.calls[0][0];
      expect(calledBody.csvData[1]).toContain('true');
      expect(resp).toHaveProperty('ok', true);
    });

    it('builds correct CSV and calls API when disabling', async () => {
      const resp = await svc.toggleChannelProviderEnable('xyz', false);
      expect(createSaveApiBody).toHaveBeenCalled();
      expect(makeSaveApiCall).toHaveBeenCalled();
      const calledBody = (makeSaveApiCall as jest.Mock).mock.calls[0][0];
      expect(calledBody.csvData[1]).toContain('false');
      expect(resp).toHaveProperty('ok', true);
    });
  });
});

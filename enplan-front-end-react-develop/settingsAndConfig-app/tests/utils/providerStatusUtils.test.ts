import {
  parseBooleanStatus,
  createProviderObject,
  mapRecordsToProviders,
  parseBool,
} from '../../src/utils/providerStatusUtils';

describe('providerStatusUtils', () => {
  describe('parseBooleanStatus', () => {
    const truthyValues: any[] = [true, 'true', 'TRUE', 'True', '1', 1, 't', 'T', ['t']];
    const falsyValues: any[] = [false, 'false', 'FALSE', '0', 0, null, undefined, {}, ['x'], 'yes', 'no'];

    test.each(truthyValues)('returns true for %# -> %p', (value) => {
      expect(parseBooleanStatus(value)).toBe(true);
    });

    test.each(falsyValues)('returns false for %# -> %p', (value) => {
      expect(parseBooleanStatus(value)).toBe(false);
    });

    test('handles array input that becomes truthy when stringified', () => {
      expect(parseBooleanStatus(['true'])).toBe(true);
      expect(parseBooleanStatus(['1'])).toBe(true);
    });

    test('handles object input (stringified to [object Object])', () => {
      expect(parseBooleanStatus({})).toBe(false);
    });
  });

  describe('createProviderObject', () => {
    test('converts id to string and parses is_active', () => {
      const record = { id: 123, is_active: '1' } as any;
      const obj = createProviderObject(record, 'MyProvider', 'GatewayA', 'desc');

      expect(obj.id).toBe('123');
      expect(obj.provider).toBe('MyProvider');
      expect(obj.gatewayName).toBe('GatewayA');
      expect(obj.description).toBe('desc');
      expect(obj.is_active).toBe(true);
      // is_enable intentionally reads record.is_active as well
      expect(obj.is_enable).toBe(true);
    });

    test('handles falsy id (0) and missing gatewayName/description', () => {
      const record = { id: 0, is_active: 0 } as any;
      const obj = createProviderObject(record, 'P', '', undefined);

      // id 0 is falsy so becomes empty string
      expect(obj.id).toBe('');
      // empty gatewayName falls back to 'Default'
      expect(obj.gatewayName).toBe('Default');
      // description absent -> undefined
      expect(obj.description).toBeUndefined();
      // numeric 0 is treated as falsy via the implementation
      expect(obj.is_active).toBe(false);
      expect(obj.is_enable).toBe(false);
    });
  });

  describe('mapRecordsToProviders', () => {
    test('maps multiple records using provided gatewayName getter and description', () => {
      const records = [
        { id: 1, is_active: 'true', name: 'A' },
        { id: 2, is_active: '0', name: 'B' },
      ];

      const providers = mapRecordsToProviders(records, 'PT', (r) => `GW-${r.name}`, 'shared-desc');

      expect(providers).toHaveLength(2);
      expect(providers[0].id).toBe('1');
      expect(providers[0].gatewayName).toBe('GW-A');
      expect(providers[0].description).toBe('shared-desc');
      expect(providers[0].is_active).toBe(true);

      expect(providers[1].id).toBe('2');
      expect(providers[1].gatewayName).toBe('GW-B');
      expect(providers[1].is_active).toBe(false);
    });
  });

  describe('parseBool (wrapper)', () => {
    test('returns same result as parseBooleanStatus for various inputs', () => {
      const samples = [true, 'false', '1', 0, ['t'], null];
      samples.forEach((s) => {
        expect(parseBool(s)).toBe(parseBooleanStatus(s));
      });
    });
  });
});

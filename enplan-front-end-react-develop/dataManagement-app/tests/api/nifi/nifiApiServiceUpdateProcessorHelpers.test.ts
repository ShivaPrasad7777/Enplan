import {
  normalizeTimeFormat,
  cleanPropertyValue,
  cleanNewProperties,
  cleanFinalProperties,
  filterExcludedFields,
  removeInvalidFields,
  setConfigFieldIfValid,
  setConcurrentlySchedulableTaskCount,
  updateConfigFields,
  ensurePropertiesObject,
  normalizeTaskCountIfString,
  validateProcessorName,
  validateRevisionVersion,
} from '../../../src/api/nifi/nifiApiServiceUpdateProcessorHelpers';

describe('nifiApiServiceUpdateProcessorHelpers', () => {
  describe('normalizeTimeFormat', () => {
    it('normalizes various Sec/Secs forms to "sec"', () => {
      expect(normalizeTimeFormat('30 Secs')).toBe('30 sec');
      expect(normalizeTimeFormat('5 secs')).toBe('5 sec');
      expect(normalizeTimeFormat('10 Sec')).toBe('10 sec');
      expect(normalizeTimeFormat('nochange')).toBe('nochange');
    });
  });

  describe('cleanPropertyValue', () => {
    it('returns null for empty or whitespace strings', () => {
      expect(cleanPropertyValue('')).toBeNull();
      expect(cleanPropertyValue('   ')).toBeNull();
    });

    it('normalizes time strings and passes through numbers and objects', () => {
      expect(cleanPropertyValue('30 secs')).toBe('30 sec');
      expect(cleanPropertyValue(5)).toBe(5);
      const obj = { a: 1 };
      expect(cleanPropertyValue(obj)).toBe(obj);
    });
  });

  describe('cleanNewProperties & cleanFinalProperties', () => {
    it('cleans all property values in an object', () => {
      const input = { a: '', b: '  ', c: '10 Secs', d: 3 } as Record<string, any>;
      expect(cleanNewProperties(input)).toEqual({ a: null, b: null, c: '10 sec', d: 3 });
      expect(cleanFinalProperties({ x: '5 secs', y: '' })).toEqual({ x: '5 sec', y: null });
    });
  });

  describe('filterExcludedFields', () => {
    it('removes excluded fields and undefined values remain excluded', () => {
      const inObj = {
        keep: 1,
        descriptors: {},
        statsLastRefreshed: 0,
        removedUndefined: undefined,
      } as any;
      const out = filterExcludedFields(inObj);
      expect(out).toHaveProperty('keep', 1);
      expect(out).not.toHaveProperty('descriptors');
      // statsLastRefreshed value 0 should be excluded because in EXCLUDED_FIELDS
      expect(out).not.toHaveProperty('statsLastRefreshed');
      expect(out).not.toHaveProperty('removedUndefined');
    });
  });

  describe('removeInvalidFields', () => {
    it('deletes known invalid fields from the merged config', () => {
      const merged: any = { valid: 1, descriptors: {}, retryCount: 2, validationErrors: [] };
      removeInvalidFields(merged);
      expect(merged).toHaveProperty('valid', 1);
      expect(merged).not.toHaveProperty('descriptors');
      expect(merged).not.toHaveProperty('retryCount');
      expect(merged).not.toHaveProperty('validationErrors');
    });
  });

  describe('setConfigFieldIfValid', () => {
    it('does not set when value is undefined/null/empty', () => {
      const m: any = {};
      setConfigFieldIfValid(m, 'a', undefined);
      setConfigFieldIfValid(m, 'b', null);
      setConfigFieldIfValid(m, 'c', '   ');
      expect(m).toEqual({});
    });

    it('sets values and normalizes when requested', () => {
      const m: any = {};
      setConfigFieldIfValid(m, 'penaltyDuration', '10 Secs', true);
      setConfigFieldIfValid(m, 'bulletinLevel', 'WARN');
      expect(m.penaltyDuration).toBe('10 sec');
      expect(m.bulletinLevel).toBe('WARN');
    });
  });

  describe('setConcurrentlySchedulableTaskCount', () => {
    it('parses and sets numeric strings and numbers > 0', () => {
      const m: any = {};
      setConcurrentlySchedulableTaskCount(m, '5');
      expect(m.concurrentlySchedulableTaskCount).toBe(5);
      setConcurrentlySchedulableTaskCount(m, 3);
      expect(m.concurrentlySchedulableTaskCount).toBe(3);
    });

    it('does not set for non-positive or invalid values', () => {
      const m: any = {};
      setConcurrentlySchedulableTaskCount(m, '0');
      expect(m.concurrentlySchedulableTaskCount).toBeUndefined();
      setConcurrentlySchedulableTaskCount(m, '-1');
      expect(m.concurrentlySchedulableTaskCount).toBeUndefined();
      setConcurrentlySchedulableTaskCount(m, 'x');
      expect(m.concurrentlySchedulableTaskCount).toBeUndefined();
    });
  });

  describe('updateConfigFields', () => {
    it('updates various config fields including arrays and normalizes durations', () => {
      const merged: any = {};
      const config: any = {
        penaltyDuration: '10 Secs',
        yieldDuration: '5 secs',
        bulletinLevel: 'WARN',
        schedulingStrategy: 'TIMER_DRIVEN',
        concurrentlySchedulableTaskCount: '4',
        schedulingPeriod: '1 Secs',
        executionNode: 'ALL',
        autoTerminatedRelationships: 'not-an-array',
        retriedRelationships: ['r1'],
      };

      updateConfigFields(merged, config);

      expect(merged.penaltyDuration).toBe('10 sec');
      expect(merged.yieldDuration).toBe('5 sec');
      expect(merged.bulletinLevel).toBe('WARN');
      expect(merged.schedulingStrategy).toBe('TIMER_DRIVEN');
      expect(merged.concurrentlySchedulableTaskCount).toBe(4);
      expect(merged.schedulingPeriod).toBe('1 sec');
      expect(Array.isArray(merged.autoTerminatedRelationships)).toBe(true);
      expect(merged.autoTerminatedRelationships).toEqual([]);
      expect(merged.retriedRelationships).toEqual(['r1']);
    });
  });

  describe('ensurePropertiesObject & normalizeTaskCountIfString', () => {
    it('ensures properties object exists and normalizes string task counts', () => {
      const m1: any = {};
      ensurePropertiesObject(m1);
      expect(m1.properties).toEqual({});

      const m2: any = { concurrentlySchedulableTaskCount: '2' };
      normalizeTaskCountIfString(m2);
      expect(m2.concurrentlySchedulableTaskCount).toBe(2);

      const m3: any = { concurrentlySchedulableTaskCount: '0' };
      normalizeTaskCountIfString(m3);
      expect(m3.concurrentlySchedulableTaskCount).toBe(1);
    });
  });

  describe('validateProcessorName', () => {
    it('throws for empty or undefined names and passes for valid', () => {
      expect(() => validateProcessorName(undefined)).toThrow();
      expect(() => validateProcessorName('   ')).toThrow();
      expect(() => validateProcessorName('abc')).not.toThrow();
    });
  });

  describe('validateRevisionVersion', () => {
    it('returns numeric revision version, defaults to 0 and throws for invalid', () => {
      expect(validateRevisionVersion({ revision: { version: 2 } })).toBe(2);
      expect(validateRevisionVersion({})).toBe(0);
      expect(() => validateRevisionVersion({ revision: { version: -1 } })).toThrow();
      expect(() => validateRevisionVersion({ revision: { version: 'x' } as any })).toThrow();
    });
  });
});

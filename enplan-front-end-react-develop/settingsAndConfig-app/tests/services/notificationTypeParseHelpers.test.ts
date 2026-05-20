/* eslint-disable @typescript-eslint/no-var-requires */

const helpers = require('../../src/services/notificationTypeParseHelpers');
const def = helpers.default || {};

describe('notificationTypeParseHelpers - parseBool', () => {
  test('returns true for boolean true', () => {
    expect(helpers.parseBool(true)).toBe(true);
    expect(def.parseBool(true)).toBe(true);
  });

  test('returns false for boolean false', () => {
    expect(helpers.parseBool(false)).toBe(false);
    expect(def.parseBool(false)).toBe(false);
  });

  test('parses string truthy values (case/space/short forms)', () => {
    expect(helpers.parseBool(' true ')).toBe(true);
    expect(helpers.parseBool('TRUE')).toBe(true);
    expect(helpers.parseBool('t')).toBe(true);
    expect(helpers.parseBool('1')).toBe(true);
    expect(helpers.parseBool('\t 1\n')).toBe(true);
  });

  test('parses string falsy values', () => {
    expect(helpers.parseBool('false')).toBe(false);
    expect(helpers.parseBool('no')).toBe(false);
    expect(helpers.parseBool('0')).toBe(false);
    expect(helpers.parseBool('')).toBe(false);
  });

  test('parses number inputs', () => {
    expect(helpers.parseBool(1)).toBe(true);
    expect(helpers.parseBool(0)).toBe(false);
    expect(helpers.parseBool(2)).toBe(false);
    expect(helpers.parseBool(-1)).toBe(false);
  });

  test('non-string/number/boolean returns false', () => {
    expect(helpers.parseBool(null)).toBe(false);
    expect(helpers.parseBool(undefined)).toBe(false);
    expect(helpers.parseBool({})).toBe(false);
    expect(helpers.parseBool([])).toBe(false);
  });
});

describe('notificationTypeParseHelpers - rowToNotificationTypeDto', () => {
  test('converts fields and uses parseBool for flags (various input types)', () => {
    const row = {
      id: 123,
      notification_type: 'NTYPE',
      description: 'some desc',
      is_active: '1',
      is_enable: false,
    };
    const dto = helpers.rowToNotificationTypeDto(row);
    expect(dto.id).toBe('123');
    expect(dto.notification_type).toBe('NTYPE');
    expect(dto.description).toBe('some desc');
    expect(dto.is_active).toBe(true);
    expect(dto.is_enable).toBe(false);
  });

  test('handles missing/undefined/null values for id and description', () => {
    const rowA: any = {};
    const dtoA = helpers.rowToNotificationTypeDto(rowA);
    // id and notification_type fallback to empty strings
    expect(dtoA.id).toBe('');
    expect(dtoA.notification_type).toBe('');
    expect(dtoA.description).toBeUndefined();
    expect(dtoA.is_active).toBe(false);
    expect(dtoA.is_enable).toBe(false);

    const rowB = { id: null, notification_type: null, description: null, is_active: 0, is_enable: 't' };
    const dtoB = helpers.rowToNotificationTypeDto(rowB);
    expect(dtoB.id).toBe('');
    expect(dtoB.notification_type).toBe('');
    expect(dtoB.description).toBeUndefined();
    expect(dtoB.is_active).toBe(false);
    // 't' should be treated as truthy (short form)
    expect(dtoB.is_enable).toBe(true);
  });

  test('works when flags are booleans and number edge-cases', () => {
    const row = { id: 0, notification_type: 0, is_active: 1, is_enable: 2 };
    const dto = helpers.rowToNotificationTypeDto(row as any);
    expect(dto.id).toBe('0');
    expect(dto.notification_type).toBe('0');
    expect(dto.is_active).toBe(true);
    // non-1 numbers are false
    expect(dto.is_enable).toBe(false);
  });
});

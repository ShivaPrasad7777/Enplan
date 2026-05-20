import {
  getBasePathFromPathname,
  isValidEmail,
  isValidPortStr,
  getFlexBetweenContainerStyles,
  getActionButtonStyles,
  getButtonContentStyles,
  getButtonTextStyles,
} from '../../../../settingsAndConfig-app/src/pages/settingsAndConfig/setupHelpers';

describe('setupHelpers', () => {
  describe('getBasePathFromPathname', () => {
    test('returns admin base path when both admin and settings-and-config present', () => {
      expect(getBasePathFromPathname('/admin/settings-and-config/foo')).toBe('/admin/settings-and-config');
      expect(getBasePathFromPathname('/some/admin/path/settings-and-config/inner')).toBe('/admin/settings-and-config');
    });

    test('returns settings base path when only settings-and-config present', () => {
      expect(getBasePathFromPathname('/settings-and-config/foo')).toBe('/settings-and-config');
      expect(getBasePathFromPathname('///settings-and-config///')).toBe('/settings-and-config');
    });

    test('returns empty string for unrelated paths', () => {
      expect(getBasePathFromPathname('/foo/bar')).toBe('');
      expect(getBasePathFromPathname('')).toBe('');
    });
  });

  describe('isValidEmail', () => {
    test('rejects empty, overly long, and invalid formats', () => {
      expect(isValidEmail('')).toBe(false);
      expect(isValidEmail('a'.repeat(255))).toBe(false); // >254
      expect(isValidEmail('has space@x.com')).toBe(false);
      expect(isValidEmail('@domain.com')).toBe(false);
      expect(isValidEmail('user@')).toBe(false);
      expect(isValidEmail('user@domain')).toBe(false); // no dot
      expect(isValidEmail('a'.repeat(65) + '@x.com')).toBe(false); // local >64
      // domain >253
      expect(isValidEmail('u@' + 'a'.repeat(254))).toBe(false);
    });

    test('accepts valid complex emails', () => {
      expect(isValidEmail('user.name+tag@example.co.uk')).toBe(true);
      expect(isValidEmail('simple@example.com')).toBe(true);
    });
  });

  describe('isValidPortStr', () => {
    test('rejects empty, too long, non-numeric and out of range', () => {
      expect(isValidPortStr('')).toBe(false);
      expect(isValidPortStr('123456')).toBe(false); // length >5
      expect(isValidPortStr('12a')).toBe(false);
      expect(isValidPortStr('0')).toBe(false);
      expect(isValidPortStr('65536')).toBe(false);
    });

    test('accepts valid port numbers and leading zeros', () => {
      expect(isValidPortStr('22')).toBe(true);
      expect(isValidPortStr('001')).toBe(true); // parsed to 1
      expect(isValidPortStr('65535')).toBe(true);
    });
  });

  describe('style helpers', () => {
    test('getFlexBetweenContainerStyles returns correct keys', () => {
      const s = getFlexBetweenContainerStyles();
      expect(s).toHaveProperty('display', 'flex');
      expect(s).toHaveProperty('justifyContent', 'space-between');
      expect(s).toHaveProperty('alignItems', 'center');
    });

    test('getActionButtonStyles default and with options', () => {
      const d = getActionButtonStyles();
      expect(d).toHaveProperty('width', '92px');
      expect(d).toHaveProperty('height', '22px');
      expect(d).not.toHaveProperty('minWidth');
      // ensure hover and disabled keys exist
      expect(d).toHaveProperty("&:hover");
      expect(d).toHaveProperty("&:disabled");

      const o = getActionButtonStyles({ width: '100px', minWidth: '50px', height: '30px' });
      expect(o).toHaveProperty('width', '100px');
      expect(o).toHaveProperty('minWidth', '50px');
      expect(o).toHaveProperty('height', '30px');
    });

    test('getButtonContentStyles and getButtonTextStyles keys', () => {
      const c = getButtonContentStyles();
      expect(c).toHaveProperty('display', 'flex');
      expect(c).toHaveProperty('alignItems', 'center');
      expect(c).toHaveProperty('justifyContent', 'flex-start');

      const t = getButtonTextStyles();
      expect(t).toHaveProperty('fontWeight', 500);
      expect(t).toHaveProperty('fontSize', '12px');
      expect(t).toHaveProperty('color', '#D0F0FF');
    });
  });
});

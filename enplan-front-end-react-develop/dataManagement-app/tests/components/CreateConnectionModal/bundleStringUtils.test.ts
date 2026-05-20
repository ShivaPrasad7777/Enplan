import { formatBundleString } from '../../../src/components/CreateConnectionModal/bundleStringUtils';

describe('bundleStringUtils', () => {
  describe('formatBundleString', () => {
    it('should format bundle string with both group and artifact', () => {
      const result = formatBundleString('com.example', 'my-artifact');
      expect(result).toBe('com.example - my-artifact');
    });

    it('should handle empty group', () => {
      const result = formatBundleString('', 'my-artifact');
      expect(result).toBe('my-artifact');
    });

    it('should handle empty artifact', () => {
      const result = formatBundleString('com.example', '');
      expect(result).toBe('com.example');
    });

    it('should handle both empty', () => {
      const result = formatBundleString('', '');
      expect(result).toBe('');
    });

    it('should handle undefined group', () => {
      const result = formatBundleString(undefined, 'my-artifact');
      expect(result).toBe('my-artifact');
    });

    it('should handle undefined artifact', () => {
      const result = formatBundleString('com.example', undefined);
      expect(result).toBe('com.example');
    });

    it('should handle both undefined', () => {
      const result = formatBundleString(undefined, undefined);
      expect(result).toBe('');
    });

    it('should remove leading " - " pattern', () => {
      const result = formatBundleString('', 'artifact');
      expect(result).toBe('artifact');
    });

    it('should remove trailing " - " pattern', () => {
      const result = formatBundleString('group', '');
      expect(result).toBe('group');
    });

    it('should handle whitespace in group', () => {
      const result = formatBundleString('  com.example  ', 'artifact');
      expect(result).toBe('com.example - artifact');
    });

    it('should handle whitespace in artifact', () => {
      const result = formatBundleString('group', '  artifact  ');
      expect(result).toBe('group - artifact');
    });
  });
});


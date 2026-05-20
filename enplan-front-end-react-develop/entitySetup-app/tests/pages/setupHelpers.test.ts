import getBasePathFromPathname, { getBasePathFromPathname as namedGetBase } from '../../src/pages/entitySetup/setupHelpers';

describe('setupHelpers.getBasePathFromPathname', () => {
  test('returns admin base when both admin and entity-setup present', () => {
    const pathname = '/some/admin/path/entity-setup/xyz';
    expect(getBasePathFromPathname(pathname)).toBe('/admin/entity-setup');
  });

  test('returns admin base regardless of order of segments', () => {
    const pathname = '/entity-setup/section/admin/more';
    expect(namedGetBase(pathname)).toBe('/admin/entity-setup');
  });

  test('returns entitySetup when only entity-setup present', () => {
    const pathname = '/foo/entity-setup/bar';
    expect(getBasePathFromPathname(pathname)).toBe('/entitySetup');
  });

  test('returns empty string when neither admin nor entity-setup present', () => {
    const pathname = '/foo/bar/baz';
    expect(getBasePathFromPathname(pathname)).toBe('');
  });

  test('handles empty string pathname', () => {
    expect(getBasePathFromPathname('')).toBe('');
  });

  test('handles root-only path \'/\'', () => {
    expect(getBasePathFromPathname('/')).toBe('');
  });

  test('handles repeated slashes and trims empty segments', () => {
    const pathname = '///admin///entity-setup///';
    expect(getBasePathFromPathname(pathname)).toBe('/admin/entity-setup');
  });

  test('is case-sensitive: different case does not match', () => {
    const pathname = '/Admin/entity-Setup';
    expect(getBasePathFromPathname(pathname)).toBe('');
  });

  test('admin present but not entity-setup returns empty', () => {
    const pathname = '/some/admin/path/only';
    expect(getBasePathFromPathname(pathname)).toBe('');
  });

  test('entity-setup as part of larger segment does not match', () => {
    const pathname = '/some/entity-setup-extra/other';
    expect(getBasePathFromPathname(pathname)).toBe('');
  });
});

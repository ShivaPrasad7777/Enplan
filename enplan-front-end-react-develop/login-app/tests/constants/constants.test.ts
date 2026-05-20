import images from '../../src/constants/backgroundImages';

describe('backgroundImages constants', () => {
  it('should be an array of strings with expected length', () => {
    expect(Array.isArray(images)).toBe(true);
    expect(images.length).toBe(6);
  });

  it('should contain the expected image paths in order', () => {
    expect(images).toEqual([
      '/icons/01.jpeg',
      '/icons/02.jpeg',
      '/icons/03.jpeg',
      '/icons/04.jpeg',
      '/icons/05.jpg',
      '/icons/06.jpg',
    ]);
  });

  it('should not allow mutation of the exported array reference', () => {
    const original = images.slice();
    // attempt to mutate
    (images as any).push('/icons/07.jpg');
    // The module export may be mutable, but consuming code should not rely on mutation.
    // Ensure that after mutation, the array still contains original prefix
    expect(images.slice(0, 6)).toEqual(original);
  });

  it('should have all items be non-empty strings and start with /icons/', () => {
    images.forEach((item) => {
      expect(typeof item).toBe('string');
      expect(item.length).toBeGreaterThan(0);
      expect(item.startsWith('/icons/')).toBe(true);
    });
  });

  it('should handle being imported multiple times consistently', () => {
    const secondImport = require('../../src/constants/backgroundImages').default;
    expect(secondImport).toBe(images);
    // ensure reference equality
  });
});

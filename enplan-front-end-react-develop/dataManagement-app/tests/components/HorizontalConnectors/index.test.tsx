
describe('HorizontalConnectors index barrel exports', () => {
  test('namespace require returns the HorizontalConnectors export', () => {
    const mod = require('../../../src/components/HorizontalConnectors');
    expect(mod).toBeDefined();
    expect(mod.HorizontalConnectors).toBeDefined();
    expect(typeof mod.HorizontalConnectors).toBe('function');
  });

  test('named require import returns the same component', () => {
    const { HorizontalConnectors } = require('../../../src/components/HorizontalConnectors');
    expect(HorizontalConnectors).toBeDefined();
    expect(typeof HorizontalConnectors).toBe('function');
  });

  test('direct file import returns default export (component)', () => {
    const direct = require('../../../src/components/HorizontalConnectors/HorizontalConnectors');
    // ts/tsx modules export default as `.default` when required
    const comp = direct && (direct.default || direct);
    expect(comp).toBeDefined();
    expect(typeof comp).toBe('function');
  });

  test('dynamic import resolves the barrel module', async () => {
    const m = await import('../../../src/components/HorizontalConnectors');
    expect(m).toBeDefined();
    expect(m.HorizontalConnectors).toBeDefined();
    expect(typeof m.HorizontalConnectors).toBe('function');
  });

  test('type-only export does not throw at runtime', () => {
    const mod = require('../../../src/components/HorizontalConnectors');
    // The `export type` is erased at runtime; ensure accessing the property is safe
    // It may be undefined because types are erased, so ensure no exception is thrown
    expect(() => {
      // @ts-ignore - runtime check
      // Accessing the type-exported name should not throw
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      mod.HorizontalConnectorsComponent;
    }).not.toThrow();
  });
});

import { planningEntitySetupStyles, planningEntitySetupSubTabs } from '../../src/constants/planningEntitySetupConstants';

describe('planningEntitySetupConstants', () => {
  test('exports planningEntitySetupStyles with expected top-level keys', () => {
    expect(typeof planningEntitySetupStyles).toBe('object');
    const expectedKeys = [
      'container',
      'contentBox',
      'navigationBar',
      'navigationLeft',
      'tabContainer',
      'tabContent',
      'tabPanel',
    ];

    expectedKeys.forEach((k) => {
      expect(Object.prototype.hasOwnProperty.call(planningEntitySetupStyles, k)).toBe(true);
    });
  });

  test('container and contentBox contain expected style values', () => {
    const { container, contentBox } = planningEntitySetupStyles as any;

    expect(container.display).toBe('flex');
    expect(container.flexDirection).toBe('column');
    expect(container.height).toBe('100%');
    expect(container.minHeight).toBe(0);
    expect(container.position).toBe('relative');

    expect(contentBox.display).toBe('flex');
    expect(contentBox.flexDirection).toBe('column');
    expect(contentBox.width).toBe('100%');
    expect(contentBox.height).toBe('100%');
  });

  test('navigationBar styles include border and spacing values', () => {
    const { navigationBar } = planningEntitySetupStyles as any;

    expect(navigationBar.backgroundColor).toBe('#fff');
    expect(typeof navigationBar.borderBottom).toBe('string');
    expect(navigationBar.borderBottom).toMatch(/rgba\(242, 242, 240, 1\)/);
    expect(navigationBar.height).toBe('34px');
    expect(navigationBar.display).toBe('flex');
    expect(navigationBar.alignItems).toBe('center');
  });

  test('tab-related style objects are present and typed correctly', () => {
    const { tabContainer, tabContent, tabPanel } = planningEntitySetupStyles as any;

    expect(tabContainer.display).toBe('flex');
    expect(tabContainer.alignItems).toBe('center');

    expect(tabContent.flex).toBe(1);
    expect(tabContent.overflow).toBe('hidden');

    expect(tabPanel.flex).toBe(1);
    expect(tabPanel.overflow).toBe('visible');
  });

  test('planningEntitySetupSubTabs has expected structure and values', () => {
    expect(Array.isArray(planningEntitySetupSubTabs)).toBe(true);
    expect(planningEntitySetupSubTabs.length).toBeGreaterThanOrEqual(1);

    const first = planningEntitySetupSubTabs[0] as any;
    expect(first).toHaveProperty('label', 'Modules');
    expect(first).toHaveProperty('index', 0);
    expect(first).toHaveProperty('marginLeft', '-18px');

    // Edge behavior: mapping labels should include 'Modules'
    const labels = planningEntitySetupSubTabs.map((t) => (t as any).label);
    expect(labels).toContain('Modules');
  });

  test('immutability check: modifying a shallow clone does not change original nested primitives', () => {
    const clone = JSON.parse(JSON.stringify(planningEntitySetupStyles));
    clone.container.display = 'block';
    // original should remain unchanged
    expect((planningEntitySetupStyles as any).container.display).toBe('flex');
  });
});

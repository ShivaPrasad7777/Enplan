import { masterHomeStyles, masterHomeTabs } from '../../src/constants/masterHomeConstants';

describe('masterHomeConstants', () => {
  test('masterHomeStyles - container properties are present and correct', () => {
    const container = masterHomeStyles.container;
    expect(container).toBeDefined();
    expect(container.display).toBe('flex');
    expect(container.flexDirection).toBe('column');
    expect(container.height).toBe('100%');
    expect(container.position).toBe('relative');
    expect(container.overflow).toBe('hidden');
    // numeric-like shorthand properties exist
    expect(container.gap).toBe(0);
    expect(container.p).toBe(0);
  });

  test('masterHomeStyles - contentBox properties', () => {
    const content = masterHomeStyles.contentBox;
    expect(content).toBeDefined();
    expect(content.display).toBe('flex');
    expect(content.flex).toBe(1);
    expect(content.minHeight).toBe(0);
    expect(content.width).toBe('100%');
    expect(content.position).toBe('relative');
    expect(content.height).toBe('100%');
  });

  test('masterHomeStyles - navigation and tabs objects', () => {
    const nav = masterHomeStyles.navigationBar;
    expect(nav).toBeDefined();
    expect(nav.backgroundColor).toBe('#fff');
    expect(nav.borderBottom).toContain('rgba(242, 242, 240');
    expect(nav.height).toBe('34px');

    const left = masterHomeStyles.navigationLeft;
    expect(left.display).toBe('flex');
    expect(left.alignItems).toBe('center');

    const tabContainer = masterHomeStyles.tabContainer;
    expect(tabContainer.display).toBe('flex');
    expect(tabContainer.alignItems).toBe('center');

    const tabContent = masterHomeStyles.tabContent;
    expect(tabContent.flex).toBe(1);
    expect(tabContent.overflow).toBe('hidden');

    const tabPanel = masterHomeStyles.tabPanel;
    expect(tabPanel.overflow).toBe('visible');
  });

  test('masterHomeTabs - structure and values', () => {
    expect(Array.isArray(masterHomeTabs)).toBe(true);
    expect(masterHomeTabs.length).toBeGreaterThanOrEqual(1);

    // Check both tabs specifically
    const [first, second] = masterHomeTabs;
    expect(first.label).toBe('Home');
    expect(first.index).toBe(0);
    expect(first.marginLeft).toBe('-18px');

    expect(second.label).toBe('Add New Master');
    expect(second.index).toBe(1);
    expect(second.marginLeft).toBe('20px');

    // Validate that index values match their position
    masterHomeTabs.forEach((t, idx) => {
      expect(t.index).toBe(idx);
      expect(typeof t.label).toBe('string');
      expect(t.marginLeft).toMatch(/^-?\d+px$/);
    });
  });

  test('immutability - modifying a clone does not change original', () => {
    const cloneStyles = JSON.parse(JSON.stringify(masterHomeStyles));
    cloneStyles.container.display = 'block';
    expect(masterHomeStyles.container.display).toBe('flex');

    const cloneTabs = masterHomeTabs.map((t) => ({ ...t }));
    cloneTabs[0].label = 'Changed';
    expect(masterHomeTabs[0].label).toBe('Home');
  });

  test('all style keys are strings/objects and can be iterated', () => {
    const keys = Object.keys(masterHomeStyles);
    expect(keys.length).toBeGreaterThanOrEqual(1);
    keys.forEach((k) => {
      const v = (masterHomeStyles as any)[k];
      expect(v).toBeDefined();
      expect(typeof v).toBe('object');
      // iterate nested keys
      Object.keys(v).forEach((nk) => {
        const nv = v[nk];
        expect(nv === null || typeof nv === 'string' || typeof nv === 'number' || typeof nv === 'object' || typeof nv === 'boolean').toBe(true);
      });
    });
  });
});

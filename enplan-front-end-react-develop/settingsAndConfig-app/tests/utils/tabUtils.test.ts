import { createTabStyles } from '../../src/utils/tabUtils';

describe('tabUtils createTabStyles', () => {
  test('returns correct styles for active tab', () => {
    const styles = createTabStyles(true, '10px');

    // base properties
    expect(styles.cursor).toBe('pointer');
    expect(styles.padding).toBe('5px 0');
    expect(styles.marginLeft).toBe('10px');
    expect(styles.position).toBe('relative');
    expect(styles.fontSize).toBe('12px');

    // active color and hover
    expect(styles.color).toBe('rgba(0, 111, 230, 1)');
    expect(styles['&:hover']).toBeDefined();
    expect(styles['&:hover'].color).toBe('rgba(0, 111, 230, 1)');

    // underline (after pseudo element)
    const after = styles['&::after'];
    expect(after).toBeDefined();
    expect(after.content).toBe('""');
    expect(after.position).toBe('absolute');
    expect(after.bottom).toBe('-5px');
    expect(after.left).toBe(0);
    expect(after.width).toBe('100%');
    expect(after.height).toBe('2px');
    expect(after.backgroundColor).toBe('rgba(0, 111, 230, 1)');
    expect(after.transition).toBe('background-color 0.2s ease');
  });

  test('returns correct styles for inactive tab', () => {
    const styles = createTabStyles(false, '0');

    // inactive color and hover still sets active color on hover
    expect(styles.color).toBe('#333333');
    expect(styles['&:hover']).toBeDefined();
    expect(styles['&:hover'].color).toBe('rgba(0, 111, 230, 1)');

    // underline should be transparent when inactive
    const after = styles['&::after'];
    expect(after.backgroundColor).toBe('transparent');
  });

  test('handles empty marginLeft value and returns independent objects', () => {
    const s1 = createTabStyles(true, '');
    const s2 = createTabStyles(true, '');

    // marginLeft passed through even if empty string
    expect(s1.marginLeft).toBe('');

    // ensure new object created each time (not the same reference)
    expect(s1).not.toBe(s2);

    // ensure nested pseudo objects are also separate references
    expect(s1['&::after']).not.toBe(s2['&::after']);
  });
});

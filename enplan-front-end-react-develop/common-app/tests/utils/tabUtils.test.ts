import { createTabStyles } from '../../src/utils/tabUtils';

describe('tabUtils.createTabStyles', () => {
  const ACTIVE_COLOR = 'rgba(0, 111, 230, 1)';
  const INACTIVE_COLOR = '#333333';

  test('active tab without options returns base styles and active animated underline', () => {
    const styles = createTabStyles(true, '12px');

    // base styles
    expect(styles.cursor).toBe('pointer');
    expect(styles.padding).toBe('5px 0');
    expect(styles.marginLeft).toBe('12px');
    expect(styles.color).toBe(ACTIVE_COLOR);
    expect(styles['&:hover']).toBeUndefined();

    // underline (non-width mode) should set left/right to 0 when active
    const after = styles['&::after'];
    expect(after).toBeDefined();
    expect(after.left).toBe(0);
    expect(after.right).toBe(0);
    expect(after.background).toBe(ACTIVE_COLOR);
    // transition includes left/right/background for the animated mode
    expect(after.transition).toMatch(/left/);
    expect(after.transition).toMatch(/right/);
    expect(after.transition).toMatch(/background/);
    // bottom offset present
    expect(after.bottom).toBeDefined();
  });

  test('inactive tab without options returns transparent underline and inactive color', () => {
    const styles = createTabStyles(false, '5px');

    expect(styles.color).toBe(INACTIVE_COLOR);

    const after = styles['&::after'];
    expect(after.left).toBe('50%');
    expect(after.right).toBe('50%');
    expect(after.background).toBe('transparent');
  });

  test('hover option adds hover color irrespective of active state', () => {
    const activeWithHover = createTabStyles(true, '0', { hover: true });
    const inactiveWithHover = createTabStyles(false, '0', { hover: true });

    expect(activeWithHover['&:hover']).toBeDefined();
    expect(activeWithHover['&:hover'].color).toBe(ACTIVE_COLOR);

    expect(inactiveWithHover['&:hover']).toBeDefined();
    expect(inactiveWithHover['&:hover'].color).toBe(ACTIVE_COLOR);
  });

  test('underlineUseWidth true uses full width underline and background transition only', () => {
    const active = createTabStyles(true, '3px', { underlineUseWidth: true });
    const inactive = createTabStyles(false, '3px', { underlineUseWidth: true });

    const aAfter = active['&::after'];
    expect(aAfter.width).toBe('100%');
    expect(aAfter.left).toBe(0);
    expect(aAfter.background).toBe(ACTIVE_COLOR);
    expect(aAfter.transition).toBe('background 0.2s ease');

    const iAfter = inactive['&::after'];
    expect(iAfter.width).toBe('100%');
    expect(iAfter.left).toBe(0);
    expect(iAfter.background).toBe('transparent');
    expect(iAfter.transition).toBe('background 0.2s ease');
  });

  test('handles empty marginLeft and returns expected base typography fields', () => {
    const styles = createTabStyles(false, '');
    expect(styles.marginLeft).toBe('');
    expect(styles.fontWeight).toBe(400);
    expect(styles.textAlign).toBe('center');
    expect(styles.fontSize).toBe('12px');
  });
});

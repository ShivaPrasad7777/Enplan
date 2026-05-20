import * as styles from '../../src/constants/structureStyles';

describe('structureStyles constants', () => {
  it('exports HEADER_STYLES with expected shape and values', () => {
    expect(styles.HEADER_STYLES).toBeDefined();
    expect(typeof styles.HEADER_STYLES).toBe('object');
    expect(styles.HEADER_STYLES.height).toBe('40px');
    expect(styles.HEADER_STYLES.top).toBe(0);
    expect(styles.HEADER_STYLES.zIndex).toBe(1000);
    expect(styles.HEADER_STYLES.position).toBe('sticky');
  });

  it('exports ADMIN_HEADER_STYLES and DRAWER_STYLES that reference HEADER_STYLES', () => {
    expect(styles.ADMIN_HEADER_STYLES).toBeDefined();
    expect(styles.ADMIN_HEADER_STYLES.zIndex).toBe(1001);

    expect(styles.DRAWER_STYLES).toBeDefined();
    const paper = styles.DRAWER_STYLES['& .MuiDrawer-paper'];
    expect(paper).toBeDefined();
    // top is derived from HEADER_STYLES.height in the source (string value)
    expect(paper.top).toBe(styles.HEADER_STYLES.height);
    expect(paper.height).toBe(`calc(100% - ${styles.HEADER_STYLES.height})`);
    expect(styles.DRAWER_STYLES.zIndex).toBe(900);
  });

  it('re-exports hierarchy constants and they are defined', () => {
    expect(styles.MAIN_CONTENT_STYLES).toBeDefined();
    expect(styles.REACT_FLOW_CONTAINER_STYLES).toBeDefined();
    expect(styles.ZOOM_CONTAINER_STYLES).toBeDefined();
    expect(styles.CURSOR_OVERRIDE_STYLES).toBeDefined();
  });
});

import {
  COMMON_STYLES,
  getBaseCellStyles,
  getBaseSpanStyles,
  getFlexContainerStyles,
  getCellContentStyles,
  getButtonStyles,
  getDividerStyles,
  getHeaderCellStyles,
  getPlaceholderCellStyles,
  getStateContainerStyles,
  getUserFormStyles,
  getHorizontalDividerStyles,
  getVerticalDividerStyles,
  getSmallVerticalDividerStyles,
  getSectionTitleContainerStyles,
  getCheckboxContainerStyles,
  getCheckboxStyles,
  getFlexBetweenContainerStyles,
  getActionButtonStyles,
  getButtonContentStyles,
  getButtonTextStyles,
  getModuleHeaderContainerStyles,
  getModuleIconContainerStyles
} from '../PermissionTableConstants';

describe('PermissionTableConstants', () => {
  it('exports COMMON_STYLES with expected keys', () => {
    expect(COMMON_STYLES).toHaveProperty('activeBackgroundColor');
    expect(COMMON_STYLES).toHaveProperty('hoverBackgroundColor');
    expect(COMMON_STYLES).toHaveProperty('defaultBackgroundColor');
    expect(COMMON_STYLES).toHaveProperty('borderColor');
    expect(COMMON_STYLES).toHaveProperty('textColor');
    expect(COMMON_STYLES).toHaveProperty('headerTextColor');
  });

  describe('base & span styles', () => {
    it('getBaseCellStyles uses width and default background', () => {
      const r = getBaseCellStyles('120px');
      expect(r.width).toBe('120px');
      expect(r.backgroundColor).toBe(COMMON_STYLES.defaultBackgroundColor);
      expect(r.position).toBe('relative');
      expect(r.height).toBe('42px');
    });

    it('getBaseCellStyles accepts custom background', () => {
      const r = getBaseCellStyles('80px', '#abc');
      expect(r.backgroundColor).toBe('#abc');
    });

    it('getBaseSpanStyles returns text-related styles', () => {
      const s = getBaseSpanStyles();
      expect(s.fontFamily).toBe(COMMON_STYLES.fontFamily);
      expect(s.fontSize).toBe(COMMON_STYLES.fontSize);
      expect(s.color).toBe(COMMON_STYLES.textColor);
    });
  });

  describe('flex, content, button and divider styles', () => {
    it('getFlexContainerStyles returns flex and gap', () => {
      const f = getFlexContainerStyles();
      expect(f.display).toBe('flex');
      expect(f.alignItems).toBe('center');
      expect(f.gap).toBe('4px');
    });

    it('getCellContentStyles contains padding and justifyContent', () => {
      const c = getCellContentStyles();
      expect(c.paddingLeft).toBe('12px');
      expect(c.paddingRight).toBe('12px');
      expect(c.justifyContent).toBe('space-between');
    });

    it('getButtonStyles contains hover background matching COMMON_STYLES', () => {
      const b = getButtonStyles();
      expect(b.width).toBe('28px');
      expect(b['&:hover']).toBeDefined();
      expect(b['&:hover'].backgroundColor).toBe(COMMON_STYLES.hoverBackgroundColor);
    });

    it('getDividerStyles returns expected dimensions', () => {
      const d = getDividerStyles();
      expect(d.width).toBe('1px');
      expect(d.height).toBe('20px');
      expect(d.backgroundColor).toBe('#e0e0e0');
    });
  });

  describe('header & placeholder behaviours', () => {
    it('getHeaderCellStyles uses width when not flex and border when not last', () => {
      const h = getHeaderCellStyles('200px', false);
      expect(h.width).toBe('200px');
      expect(h.borderRight).toBe('1px solid #e0e0e0');
      expect(h.height).toBe('42px');
    });

    it('getHeaderCellStyles parses flex widths and trims spaces', () => {
      const h = getHeaderCellStyles('flex:  3  ', false);
      expect(h.flex).toBe('3');
      expect(h.width).toBeUndefined();
    });

    it('getHeaderCellStyles uses default isLastColumn when second arg omitted', () => {
      const h = getHeaderCellStyles('55px');
      // default isLastColumn === false -> borderRight should be the default border
      expect(h.borderRight).toBe('1px solid #e0e0e0');
    });

    it('getHeaderCellStyles removes borderRight when isLastColumn is true', () => {
      const h = getHeaderCellStyles('100px', true);
      expect(h.borderRight).toBe('none');
    });

    it('getPlaceholderCellStyles sets disabled interaction', () => {
      const p = getPlaceholderCellStyles();
      expect(p.pointerEvents).toBe('none');
      expect(p.opacity).toBe(0.5);
      expect(p.cursor).toBe('default');
    });
  });

  describe('state, form and other utilities', () => {
    it('getStateContainerStyles returns vertical center layout', () => {
      const s = getStateContainerStyles();
      expect(s.display).toBe('flex');
      expect(s.flexDirection).toBe('column');
      expect(s.height).toBe('400px');
    });

    it('getUserFormStyles contains nested formSection padding', () => {
      const u = getUserFormStyles();
      expect(u.container).toBeDefined();
      expect(u.formSection).toBeDefined();
      expect(u.formSection.padding).toBe('14px');
    });

    it('horizontal, vertical and small divider styles exist', () => {
      const h = getHorizontalDividerStyles();
      expect(h.margin).toBe('18px 0');

      const v = getVerticalDividerStyles();
      expect(v.pointerEvents).toBe('none');
      expect(v.transform).toContain('translateY');

      const s = getSmallVerticalDividerStyles();
      expect(s.height).toBe('18px');
    });

    it('section, checkbox and action button styles', () => {
      const sec = getSectionTitleContainerStyles();
      expect(sec.display).toBe('flex');

      const cb = getCheckboxContainerStyles();
      expect(cb.height).toBe('40px');

      const chk = getCheckboxStyles();
      expect(chk['& .MuiFormControlLabel-label']).toBeDefined();
      expect(chk['& .MuiFormControlLabel-label'].marginLeft).toBe('8px');

      const ab = getActionButtonStyles();
      expect(ab.width).toBe('124px');
      expect(ab['&:hover'].backgroundColor).toBe('rgba(0, 81, 171, 1)');
    });

    it('getFlexBetweenContainerStyles returns spaced flex container', () => {
      const fb = getFlexBetweenContainerStyles();
      expect(fb.display).toBe('flex');
      expect(fb.justifyContent).toBe('space-between');
      expect(fb.alignItems).toBe('center');
    });

    it('button content and text styles are present', () => {
      const bc = getButtonContentStyles();
      expect(bc.gap).toBe('8px');

      const bt = getButtonTextStyles();
      expect(bt.color).toBe('#D0F0FF');
      expect(bt.fontSize).toBe('14px');
    });

    it('module helper aliases point to existing functions', () => {
      const a = getModuleHeaderContainerStyles();
      const b = getCellContentStyles();
      expect(a).toEqual(b);

      const x = getModuleIconContainerStyles();
      const y = getFlexContainerStyles();
      expect(x).toEqual(y);
    });
  });
});

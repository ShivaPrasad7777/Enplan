import {
  createBaseColumnProps,
  createCellStyles,
  createGridOptions,
  createDefaultColDef,
  createRowStyle,
} from '../../src/utils/gridUtils';

describe('gridUtils', () => {
  describe('createBaseColumnProps', () => {
    it('returns base props without cellRenderer when cellRendererWidth is undefined', () => {
      const props = createBaseColumnProps(2, 'search');
      expect(props.sortable).toBe(true);
      expect(props.flex).toBe(2);
      expect(props.cellRenderer).toBeUndefined();
      expect(props.headerClass).toBe('ag-header-cell-custom');
    });

    it('includes cellRenderer when cellRendererWidth is provided', () => {
      const props = createBaseColumnProps(1, 'term', 120);
      expect(props.cellRenderer).toContain('createHighlightedCellRenderer');
      expect(props.cellRenderer).toContain('120');
      expect(props.flex).toBe(1);
    });
  });

  describe('createCellStyles', () => {
    it('returns padding style and no overflow styles by default', () => {
      const styles = createCellStyles();
      expect(styles.paddingTop).toBe('12px');
      expect(styles.overflow).toBeUndefined();
    });

    it('includes overflow styles when hasOverflow is true', () => {
      const styles = createCellStyles(true);
      expect(styles.overflow).toBe('hidden');
      expect(styles.textOverflow).toBe('ellipsis');
      expect(styles.whiteSpace).toBe('nowrap');
      expect(styles.paddingTop).toBe('12px');
    });
  });

  describe('createGridOptions', () => {
    it('sets provided actionRenderer and icons and default overlay', () => {
      const fakeAction = () => null;
      const icons = { menu: '<svg/>' };
      const opts = createGridOptions(fakeAction, icons);
      expect(opts.headerHeight).toBe(34);
      expect(opts.components.actionRenderer).toBe(fakeAction);
      expect(opts.icons).toBe(icons);
      expect(typeof opts.overlayNoRowsTemplate).toBe('string');
      expect(opts.defaultColDef.sortable).toBe(true);
    });
  });

  describe('createDefaultColDef', () => {
    it('returns the expected default column definition', () => {
      const def = createDefaultColDef();
      expect(def.sortable).toBe(true);
      expect(def.unSortIcon).toBe(true);
      expect(Array.isArray(def.sortingOrder)).toBe(true);
      expect(def.headerClass).toBe('ag-header-cell-custom');
    });
  });

  describe('createRowStyle', () => {
    it('returns normal style for active/enabled items', () => {
      const params = { data: { status: 'Active', isenabled: true } };
      const style = createRowStyle(params as any);
      expect(style.opacity).toBe(1);
      expect(style.filter).toBe('none');
      expect(style.backgroundColor).toContain('rgba(255, 255, 255');
    });

    it('returns faded style for Inactive status', () => {
      const params = { data: { status: 'Inactive', isenabled: true } };
      const style = createRowStyle(params as any);
      expect(style.opacity).toBe(0.7);
      expect(style.filter).toBe('grayscale(0.3)');
    });

    it('returns faded style when isenabled is false', () => {
      const params = { data: { status: 'Active', isenabled: false } };
      const style = createRowStyle(params as any);
      expect(style.opacity).toBe(0.7);
      expect(style.filter).toBe('grayscale(0.3)');
    });

    it('throws when data is missing (runtime error path)', () => {
      const params = { data: undefined } as any;
      expect(() => createRowStyle(params)).toThrow();
    });
  });
});

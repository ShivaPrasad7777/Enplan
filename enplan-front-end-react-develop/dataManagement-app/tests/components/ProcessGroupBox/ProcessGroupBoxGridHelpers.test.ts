import {
  createPropertiesRowData,
  createPropertiesColumnDefs,
  createPropertiesDefaultColDef,
  createPropertiesGridOptions,
  createCellRenderers,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxGridHelpers';
import { createPropertyCellRenderer, createValueCellRenderer, createActionsCellRenderer } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxCellRendererFactories';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxCellRendererFactories', () => ({
  createPropertyCellRenderer: jest.fn().mockReturnValue('property-renderer'),
  createValueCellRenderer: jest.fn().mockReturnValue('value-renderer'),
  createActionsCellRenderer: jest.fn().mockReturnValue('actions-renderer'),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxColumnDefsUtils', () => ({
  commonColumnConfig: {
    sortable: false,
    filter: false,
  },
}));

describe('ProcessGroupBoxGridHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createPropertiesRowData', () => {
    it('should create row data from properties object', () => {
      const properties = {
        'property1': 'value1',
        'property2': 'value2',
      };

      const result = createPropertiesRowData(properties);

      expect(result).toEqual([
        { id: 0, property: 'property1', value: 'value1', propertyName: 'property1' },
        { id: 1, property: 'property2', value: 'value2', propertyName: 'property2' },
      ]);
    });

    it('should handle empty properties', () => {
      const result = createPropertiesRowData({});

      expect(result).toEqual([]);
    });

    it('should handle empty string values', () => {
      const properties = {
        'property1': '',
        'property2': 'value2',
      };

      const result = createPropertiesRowData(properties);

      expect(result[0].value).toBe('');
      expect(result[1].value).toBe('value2');
    });
  });

  describe('createPropertiesColumnDefs', () => {
    it('should create column definitions with renderers', () => {
      const propertyCellRenderer = 'property-renderer';
      const valueCellRenderer = 'value-renderer';
      const actionsCellRenderer = 'actions-renderer';

      const result = createPropertiesColumnDefs(propertyCellRenderer, valueCellRenderer, actionsCellRenderer);

      expect(result).toHaveLength(3);
      expect(result[0]).toMatchObject({
        field: 'property',
        headerName: 'Property',
        width: 133,
        cellRenderer: 'property-renderer',
      });
      expect(result[1]).toMatchObject({
        field: 'value',
        headerName: 'Value',
        width: 90,
        cellRenderer: 'value-renderer',
      });
      expect(result[2]).toMatchObject({
        field: 'actions',
        headerName: '',
        width: 87,
        cellRenderer: 'actions-renderer',
      });
    });
  });

  describe('createPropertiesDefaultColDef', () => {
    it('should create default column definition', () => {
      const result = createPropertiesDefaultColDef();

      expect(result).toEqual({
        resizable: true,
        suppressMovable: true,
      });
    });
  });

  describe('createPropertiesGridOptions', () => {
    it('should create grid options', () => {
      const result = createPropertiesGridOptions();

      expect(result).toEqual({
        suppressCellFocus: true,
        rowSelection: 'none',
      });
    });
  });

  describe('createCellRenderers', () => {
    it('should create cell renderers with handlers', () => {
      const handleValueClick = jest.fn();
      const handleEditClick = jest.fn();
      const handleDeleteClick = jest.fn();

      const result = createCellRenderers(handleValueClick, handleEditClick, handleDeleteClick);

      expect(createPropertyCellRenderer).toHaveBeenCalled();
      expect(createValueCellRenderer).toHaveBeenCalledWith(handleValueClick);
      expect(createActionsCellRenderer).toHaveBeenCalledWith(handleEditClick, handleDeleteClick);
      expect(result).toEqual({
        propertyCellRenderer: 'property-renderer',
        valueCellRenderer: 'value-renderer',
        actionsCellRenderer: 'actions-renderer',
      });
    });
  });
});


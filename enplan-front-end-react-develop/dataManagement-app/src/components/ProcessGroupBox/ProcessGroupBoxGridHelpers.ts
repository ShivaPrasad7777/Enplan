// Helper functions for ProcessGroupBox AG Grid logic - extracted to reduce cognitive complexity
import { createPropertyCellRenderer, createValueCellRenderer, createActionsCellRenderer } from './ProcessGroupBoxCellRendererFactories';
import { commonColumnConfig } from './ProcessGroupBoxColumnDefsUtils';

/**
 * Creates properties row data
 */
export const createPropertiesRowData = (properties: Record<string, string>) => {
  return Object.entries(properties).map(([propertyName, value], index) => ({
    id: index,
    property: propertyName,
    value: value || '',
    propertyName: propertyName,
  }));
};

/**
 * Creates properties column definitions
 */
export const createPropertiesColumnDefs = (
  propertyCellRenderer: any,
  valueCellRenderer: any,
  actionsCellRenderer: any
) => {
  return [
    {
      field: 'property',
      headerName: 'Property',
      width: 133,
      ...commonColumnConfig,
      cellRenderer: propertyCellRenderer,
    },
    {
      field: 'value',
      headerName: 'Value',
      width: 90,
      ...commonColumnConfig,
      cellRenderer: valueCellRenderer,
    },
    {
      field: 'actions',
      headerName: '',
      width: 87,
      ...commonColumnConfig,
      cellRenderer: actionsCellRenderer,
    },
  ];
};

/**
 * Creates properties default column definition
 */
export const createPropertiesDefaultColDef = () => ({
  resizable: true,
  suppressMovable: true,
});

/**
 * Creates properties grid options
 */
export const createPropertiesGridOptions = () => ({
  suppressCellFocus: true,
  rowSelection: 'none',
});

/**
 * Creates cell renderers
 */
export const createCellRenderers = (
  handleValueClick: (e: React.MouseEvent, propertyName: string, value: string) => void,
  handleEditClick: (e: React.MouseEvent, propertyName: string, value: string) => void,
  handleDeleteClick: (e: React.MouseEvent, propertyName: string) => void
) => {
  return {
    propertyCellRenderer: createPropertyCellRenderer(),
    valueCellRenderer: createValueCellRenderer(handleValueClick),
    actionsCellRenderer: createActionsCellRenderer(handleEditClick, handleDeleteClick),
  };
};


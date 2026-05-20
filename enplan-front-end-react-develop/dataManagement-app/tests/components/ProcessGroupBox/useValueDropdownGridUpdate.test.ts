import { createGridUpdateHandler } from '../../../src/components/ProcessGroupBox/useValueDropdownGridUpdate';

describe('createGridUpdateHandler', () => {
  it('does nothing when grid api is missing', () => {
    const state: any = { propertiesGridRef: { current: undefined } };
    const handler = createGridUpdateHandler(state);
    expect(() => handler('p1', 'v1')).not.toThrow();
  });

  it('updates the matching row value when api present', () => {
    const rowData = [
      { propertyName: 'p1', value: 'old' },
      { propertyName: 'p2', value: 'x' },
    ];
    const api = {
      getRowData: jest.fn().mockReturnValue(rowData),
      setRowData: jest.fn(),
    };
    const state: any = { propertiesGridRef: { current: { api } } };

    const handler = createGridUpdateHandler(state);
    handler('p1', 'new');

    expect(api.getRowData).toHaveBeenCalled();
    expect(api.setRowData).toHaveBeenCalledWith([
      { propertyName: 'p1', value: 'new' },
      { propertyName: 'p2', value: 'x' },
    ]);
  });

  it('calls setRowData with same rows when no match', () => {
    const rowData = [{ propertyName: 'p3', value: 'a' }];
    const api = {
      getRowData: jest.fn().mockReturnValue(rowData),
      setRowData: jest.fn(),
    };
    const state: any = { propertiesGridRef: { current: { api } } };

    const handler = createGridUpdateHandler(state);
    handler('p1', 'new');

    expect(api.getRowData).toHaveBeenCalled();
    expect(api.setRowData).toHaveBeenCalledWith(rowData);
  });
});

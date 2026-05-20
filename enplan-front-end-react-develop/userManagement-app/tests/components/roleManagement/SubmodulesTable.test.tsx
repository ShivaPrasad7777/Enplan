import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SubmodulesTable from '../../../src/components/roleManagement/SubmodulesTable';

jest.mock('commonApp/AgGridShell', () => ({
  __esModule: true,
  default: ({ rowData, columnDefs }: any) => (
    <div data-testid="aggrid">
      {rowData.map((r: any, i: number) => (
        <div data-testid="row" key={i}>{columnDefs[0].cellRenderer({ data: r, context: {} })}</div>
      ))}
    </div>
  ),
}));

describe('SubmodulesTable', () => {
  test('renders placeholder rows when submodules empty', () => {
    render(
      <SubmodulesTable
        submodules={[]}
        onSubmoduleClick={() => {}}
        moduleName={null}
        tableHeight="200px"
        minRows={2}
      />
    );

    const rows = screen.getAllByTestId('row');
    expect(rows.length).toBe(2);
  });

  test('clicking submodule calls onSubmoduleClick with moduleName', () => {
    const onSubmoduleClick = jest.fn();
    const submodules = [{ name: 'Sub1', isActive: false }];

    render(
      <SubmodulesTable
        submodules={submodules}
        onSubmoduleClick={onSubmoduleClick}
        moduleName={'ParentMod'}
        tableHeight="200px"
        minRows={1}
      />
    );

    fireEvent.click(screen.getByText('Sub1'));
    expect(onSubmoduleClick).toHaveBeenCalledWith('ParentMod', 'Sub1');
  });
});

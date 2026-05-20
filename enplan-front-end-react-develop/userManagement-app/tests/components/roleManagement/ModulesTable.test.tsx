import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ModulesTable from '../../../src/components/roleManagement/ModulesTable';

jest.mock('commonApp/AgGridShell', () => ({
  __esModule: true,
  default: ({ rowData, columnDefs }: any) => (
    <div data-testid="aggrid">
      {rowData.map((r: any, i: number) => (
        <div data-testid="row" key={i}>{columnDefs[0].cellRenderer({ data: r })}</div>
      ))}
    </div>
  ),
}));

jest.mock('commonApp/ToggleSwitch', () => ({
  __esModule: true,
  default: ({ isOn, handleToggle, disabled }: any) => (
    <button type="button" onClick={() => !disabled && handleToggle && handleToggle()}>{isOn ? 'ON' : 'OFF'}</button>
  ),
}));

jest.mock('../../../src/components/userManagement/ModuleIcons', () => ({
  __esModule: true,
  default: () => <span>Icon</span>
}));

describe('ModulesTable', () => {
  test('renders placeholder rows when modules empty', () => {
    render(
      <ModulesTable
        modules={[]}
        onModuleClick={() => {}}
        onModuleToggle={() => {}}
        tableHeight="200px"
        minRows={2}
      />
    );

    const rows = screen.getAllByTestId('row');
    expect(rows.length).toBe(2);
  });

  test('clicking module triggers onModuleClick and toggle triggers onModuleToggle and respects readonly', () => {
    const onModuleClick = jest.fn();
    const onModuleToggle = jest.fn();

    const modules = [{ name: 'ModA', isEnabled: true, isActive: true }];

    const { rerender } = render(
      <ModulesTable
        modules={modules}
        onModuleClick={onModuleClick}
        onModuleToggle={onModuleToggle}
        tableHeight="200px"
        minRows={1}
      />
    );

    fireEvent.click(screen.getByText('ModA'));
    expect(onModuleClick).toHaveBeenCalledWith('ModA');

    fireEvent.click(screen.getByText('ON'));
    expect(onModuleToggle).toHaveBeenCalledTimes(1);

    // readonly should disable toggle
    rerender(
      <ModulesTable
        modules={modules}
        onModuleClick={onModuleClick}
        onModuleToggle={onModuleToggle}
        tableHeight="200px"
        minRows={1}
        isReadOnly={true}
      />
    );

    fireEvent.click(screen.getByText('ON'));
    expect(onModuleToggle).toHaveBeenCalledTimes(1);
  });
});

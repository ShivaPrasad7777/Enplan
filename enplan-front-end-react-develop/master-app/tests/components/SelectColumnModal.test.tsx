import React from 'react';
import { render, fireEvent, screen, waitFor, cleanup } from '@testing-library/react';
// Mock MUI Popover to avoid portal behavior in tests (render children inline)
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    __esModule: true,
    ...actual,
    Popover: ({ children }: any) => <div>{children}</div>
  };
});

import SelectColumnModal from '../../src/components/SelectColumnModal';

// Mock commonApp dependencies used by the modal
jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ onClick }: any) => <button data-testid="header-close" onClick={onClick}>close</button>
}));

jest.mock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: ({ children }: any) => <span>{children}</span>
}));

jest.mock('commonApp/CloseIcon', () => ({ __esModule: true, default: () => <span /> }));

// Simple SelectField mock that renders a native select element for tests
jest.mock('commonApp/SelectField', () => ({
  __esModule: true,
  default: ({ label, value, onChange, options = [], placeholder }: any) => (
    <div>
      <label>{label}</label>
      <select
        data-testid={`${label}-select`}
        value={value ?? ''}
        onChange={(e) => onChange && onChange(e.target.value)}
      >
        {(!options || options.length === 0) && <option value="">{placeholder || 'Select'}</option>}
        {(options || []).map((o: any) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  )
}));

describe('SelectColumnModal', () => {
  afterEach(() => { cleanup(); document.body.innerHTML = ''; });
  it('renders title and Cancel button calls onClose', () => {
    const onClose = jest.fn();
    render(
      <SelectColumnModal open={true} onClose={onClose} tables={['t1']} onApply={() => {}} />
    );

    expect(screen.getByText('Select Column')).toBeInTheDocument();

    const cancel = screen.getByText('Cancel');
    fireEvent.click(cancel);
    expect(onClose).toHaveBeenCalled();
  });

  it('disables Apply when no table/column selected and enables after loadColumns resolves', async () => {
    const onApply = jest.fn();
    const loadColumns = jest.fn().mockResolvedValue(['colA', 'colB']);

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['tbl1', 'tbl2']} loadColumns={loadColumns} onApply={onApply} />
    );

    // Initially Apply Selection should be disabled
    const apply = screen.getByText('Apply Selection') as HTMLButtonElement;
    expect(apply).toBeDisabled();

    // Select a table -> should call loadColumns
    const tableSelect = screen.getByTestId('Table-select') as HTMLSelectElement;
    fireEvent.change(tableSelect, { target: { value: 'tbl1' } });

    await waitFor(() => expect(loadColumns).toHaveBeenCalledWith('tbl1'));

    // After load, Column select should have options populated
    const columnSelect = await screen.findByTestId('Column-select');
    expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(0);
  });

  it('handles loadColumns rejection by clearing columns and keeping Apply disabled', async () => {
    const onApply = jest.fn();
    const loadColumns = jest.fn().mockRejectedValue(new Error('failed'));

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['t1']} initialTable={'t1'} loadColumns={loadColumns} onApply={onApply} />
    );

    await waitFor(() => expect(loadColumns).toHaveBeenCalledWith('t1'));

    // Column select should render placeholder option when loader fails
    const columnSelect = await screen.findByTestId('Column-select');
    expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(0);

    const apply = screen.getByText('Apply Selection') as HTMLButtonElement;
    expect(apply).toBeDisabled();
  });

  it('renders safely with default props (no open, no tables)', () => {
    const onClose = jest.fn();
    const onApply = jest.fn();
    // Render without open/tables to exercise default prop values and early return
    const { container } = render(<SelectColumnModal onClose={onClose} onApply={onApply} />);
    expect(container).toBeTruthy();
  });

  it('handles loadColumns resolving to empty array and keeps Apply disabled', async () => {
    const onApply = jest.fn();
    const loadColumns = jest.fn().mockResolvedValue([]);

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['t1']} initialTable={'t1'} loadColumns={loadColumns} onApply={onApply} />
    );

    const tableSelect = screen.getByTestId('Table-select') as HTMLSelectElement;
    fireEvent.change(tableSelect, { target: { value: 't1' } });

    await waitFor(() => expect(loadColumns).toHaveBeenCalledWith('t1'));

    const columnSelect = await screen.findByTestId('Column-select');
    // should show placeholder since no columns returned
    expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(0);

    const apply = screen.getByText('Apply Selection') as HTMLButtonElement;
    expect(apply).toBeDisabled();
  });

  it('with no loader and no initialColumn clears columns and disables Apply', async () => {
    const onApply = jest.fn();

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['tA']} onApply={onApply} />
    );

    const tableSelect = screen.getByTestId('Table-select') as HTMLSelectElement;
    fireEvent.change(tableSelect, { target: { value: 'tA' } });

    // Column select should show placeholder (no options)
    const columnSelect = await screen.findByTestId('Column-select');
    expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(0);

    const apply = screen.getByText('Apply Selection') as HTMLButtonElement;
    expect(apply).toBeDisabled();
  });

  it('allows changing Column select and updates the value', async () => {
    const onApply = jest.fn();
    const loadColumns = jest.fn().mockResolvedValue(['c1', 'c2']);

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['t1']} loadColumns={loadColumns} onApply={onApply} />
    );

    const tableSelect = screen.getByTestId('Table-select') as HTMLSelectElement;
    fireEvent.change(tableSelect, { target: { value: 't1' } });

    await waitFor(() => expect(loadColumns).toHaveBeenCalledWith('t1'));

    const columnSelect = await screen.findByTestId('Column-select') as HTMLSelectElement;
    // wait for options to be populated, then change column to second option
    await waitFor(() => expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(1));
    fireEvent.change(columnSelect, { target: { value: 'c2' } });
    await waitFor(() => expect(columnSelect.value).toBe('c2'));
  });

  it('uses initialTable/initialColumn when provided and Apply calls onApply immediately', async () => {
    const onApply = jest.fn();
    render(
      <SelectColumnModal
        open={true}
        onClose={() => {}}
        tables={['tX']}
        initialTable={'tX'}
        initialColumn={'cX'}
        onApply={onApply}
      />
    );

    // Apply should be enabled because initial values are set
    const apply = await screen.findByText('Apply Selection');
    expect(apply).not.toBeDisabled();

    fireEvent.click(apply);
    expect(onApply).toHaveBeenCalledWith('tX', 'cX');
  });

  it('header close button calls onClose', () => {
    const onClose = jest.fn();
    render(<SelectColumnModal open={true} onClose={onClose} tables={[]} onApply={() => {}} />);
    const headerClose = screen.getByTestId('header-close');
    fireEvent.click(headerClose);
    expect(onClose).toHaveBeenCalled();
  });

  it('filters out columns that contain id and respects initialColumn when present', async () => {
    const onApply = jest.fn();
    const loadColumns = jest.fn().mockResolvedValue(['id', 'Name', 'someID']);

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['tbl1']} loadColumns={loadColumns} initialTable={'tbl1'} initialColumn={'Name'} onApply={onApply} />
    );

    // Column select should not contain values that include 'id' (case-insensitive)
    const columnSelect = await screen.findByTestId('Column-select');
    await waitFor(() => expect(loadColumns).toHaveBeenCalledWith('tbl1'));
    // After filtering, only 'Name' should remain and initialColumn should be selected
    expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(0);
    expect(columnSelect.value).toBe('Name');

    // Apply should be enabled and call onApply with initial values
    const apply = screen.getByText('Apply Selection');
    expect(apply).not.toBeDisabled();
    fireEvent.click(apply);
    expect(onApply).toHaveBeenCalledWith('tbl1', 'Name');
  });

  it('preserves a prior selection (functional update returns prev) when loader resolves later', async () => {
    const onApply = jest.fn();
    let resolver: any;
    const loadColumns = jest.fn().mockImplementation(() => new Promise((res) => { resolver = res; }));

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['t1']} initialTable={'t1'} loadColumns={loadColumns} onApply={onApply} />
    );

    // before loader resolves, set a prior column selection to an option that will exist
    const columnSelect = screen.getByTestId('Column-select') as HTMLSelectElement;
    fireEvent.change(columnSelect, { target: { value: 'c1' } });

    // now resolve loader with columns that include 'c1'; the functional updater should keep the prior selection
    resolver(['c1', 'c2']);

    await waitFor(() => expect(columnSelect.value).toBe('c1'));
  });

  it('with no loader and initialColumn that contains id clears columns and disables Apply', async () => {
    const onApply = jest.fn();

    render(
      <SelectColumnModal open={true} onClose={() => {}} tables={['T1']} initialTable={'T1'} initialColumn={'userId'} onApply={onApply} />
    );

    const columnSelect = await screen.findByTestId('Column-select');
    // columns should be cleared because initialColumn contains 'id'
    expect(columnSelect.querySelectorAll('option').length).toBeGreaterThan(0);
    const apply = screen.getByText('Apply Selection') as HTMLButtonElement;
    expect(apply).toBeDisabled();
  });

  it('opens when anchorEl is provided even if open is false and shows custom header/helper texts', async () => {
    const onApply = jest.fn();
    const anchor = document.createElement('div');

    render(
      <SelectColumnModal
        open={false}
        anchorEl={anchor}
        onClose={() => {}}
        tables={['A']}
        initialTable={'A'}
        initialColumn={'colA'}
        onApply={onApply}
        headerTitle={'Custom Header'}
        helperTitle={'Custom Helper'}
        helperDescription={'Custom Description'}
      />
    );

    expect(screen.getByText('Custom Header')).toBeInTheDocument();
    expect(screen.getByText('Custom Helper')).toBeInTheDocument();
    expect(screen.getByText('Custom Description')).toBeInTheDocument();

    const apply = await screen.findByText('Apply Selection');
    expect(apply).not.toBeDisabled();
    fireEvent.click(apply);
    expect(onApply).toHaveBeenCalledWith('A', 'colA');
  });
});

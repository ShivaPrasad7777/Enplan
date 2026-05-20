import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ArrowUp, ArrowDown, ArrowsVertical } from '@carbon/icons-react';

// Mock the federated/shared ActionButton used by TuningHeader so we can inspect
// the props passed by the header (notably the icon and buttonProps handlers).
jest.mock('commonApp/ActionButton', () => {
  let lastProps: any = null;
  const lastPropsHistory: any[] = [];
  const Mock = (props: any) => {
    lastProps = props;
    lastPropsHistory.push(props);
    return (
      <button
        data-testid="action-button"
        onClick={props.buttonProps?.onClick}
        onKeyDown={props.buttonProps?.onKeyDown}
      >
        {props.icon ? 'icon' : ''}
      </button>
    );
  };
  const getLastProps = () => lastProps;
  const getPropsHistory = () => lastPropsHistory.slice();
  return { __esModule: true, default: Mock, getLastProps, getPropsHistory };
}, { virtual: true });

const GridShared = require('../../src/pages/master/GridShared');
const { TuningHeader, buddyCellRenderer, createGridIcons, defaultColDef, getDefaultRowStyle } = GridShared;
const ActionButtonMock = require('commonApp/ActionButton');

afterEach(() => {
  cleanup();
});

describe('GridShared - TuningHeader behavior', () => {
  test('click cycles sort: null -> asc', async () => {
    const setSort = jest.fn();
    let curr: any = null;
    const column: any = {
      getSort: () => curr,
      addEventListener: jest.fn((e: any, h: any) => { column._handler = h; }),
      removeEventListener: jest.fn()
    };

    render(<TuningHeader displayName="Col" column={column} setSort={setSort} />);

    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());
    const btn = screen.getByTestId('action-button');
    fireEvent.click(btn);

    expect(setSort).toHaveBeenCalledWith('asc', false);
  });

  test('click cycles sort: asc -> desc', async () => {
    const setSort = jest.fn();
    let curr: any = 'asc';
    const column: any = {
      getSort: () => curr,
      addEventListener: jest.fn((e: any, h: any) => { column._handler = h; }),
      removeEventListener: jest.fn()
    };

    render(<TuningHeader displayName="Col" column={column} setSort={setSort} />);
    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());
    const btn = screen.getByTestId('action-button');
    fireEvent.click(btn);

    expect(setSort).toHaveBeenCalledWith('desc', false);
  });

  test('click cycles sort: desc -> empty string', async () => {
    const setSort = jest.fn();
    let curr: any = 'desc';
    const column: any = {
      getSort: () => curr,
      addEventListener: jest.fn((e: any, h: any) => { column._handler = h; }),
      removeEventListener: jest.fn()
    };

    render(<TuningHeader displayName="Col" column={column} setSort={setSort} />);
    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());
    const btn = screen.getByTestId('action-button');
    fireEvent.click(btn);

    expect(setSort).toHaveBeenCalledWith('', false);
  });

  test('keyboard Enter and Space trigger sort change', async () => {
    const setSort = jest.fn();
    let curr: any = null;
    const column: any = {
      getSort: () => curr,
      addEventListener: jest.fn((e: any, h: any) => { column._handler = h; }),
      removeEventListener: jest.fn()
    };

    render(<TuningHeader displayName="Col" column={column} setSort={setSort} />);
    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());
    const btn = screen.getByTestId('action-button');

    fireEvent.keyDown(btn, { key: 'Enter' });
    fireEvent.keyDown(btn, { key: ' ' });

    // Both Enter and Space should trigger the sort handler (two calls)
    expect(setSort).toHaveBeenCalledTimes(2);
    expect(setSort).toHaveBeenNthCalledWith(1, 'asc', false);
    expect(setSort).toHaveBeenNthCalledWith(2, 'asc', false);
  });

  test('listens for sortChanged events and updates icon accordingly, and cleans up listener', async () => {
    const setSort = jest.fn();
    let curr: any = 'asc';
    const column: any = {
      getSort: () => curr,
      addEventListener: jest.fn((e: any, h: any) => { column._handler = h; }),
      removeEventListener: jest.fn()
    };

    const { unmount } = render(<TuningHeader displayName="Col" column={column} setSort={setSort} />);
    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());

    // initial icon should be ArrowUp (asc)
    const initialIconType = ActionButtonMock.getLastProps().icon.type;
    expect(initialIconType).toBe(ArrowUp);

    // update underlying sort and trigger event
    curr = 'desc';
    act(() => { column._handler && column._handler(); });

    // wait until the mock ActionButton has been called again and icon changed
    await waitFor(() => {
      const hist = ActionButtonMock.getPropsHistory();
      expect(hist.length).toBeGreaterThan(1);
      expect(ActionButtonMock.getLastProps().icon.type).not.toBe(initialIconType);
    });

    // change to unsorted
    const prevIcon = ActionButtonMock.getLastProps().icon.type;
    curr = null;
    act(() => { column._handler && column._handler(); });
    await waitFor(() => expect(ActionButtonMock.getLastProps().icon.type).not.toBe(prevIcon));

    // unmount should call removeEventListener
    unmount();
    expect(column.removeEventListener).toHaveBeenCalledWith('sortChanged', expect.any(Function));
  });
});

describe('GridShared - buddyCellRenderer and utilities', () => {
  test('buddyCellRenderer renders yes for true and string "true"', () => {
    const { container: c1 } = render(buddyCellRenderer({ value: true }));
    expect(c1.querySelector('[aria-label="Buddy: yes"]')).toBeTruthy();

    cleanup();
    const { container: c2 } = render(buddyCellRenderer({ value: 'true' }));
    expect(c2.querySelector('[aria-label="Buddy: yes"]')).toBeTruthy();
  });

  test('buddyCellRenderer renders no for false and other values', () => {
    const { container: c1 } = render(buddyCellRenderer({ value: false }));
    expect(c1.querySelector('[aria-label="Buddy: no"]')).toBeTruthy();

    cleanup();
    const { container: c2 } = render(buddyCellRenderer({ value: 'foo' }));
    expect(c2.querySelector('[aria-label="Buddy: no"]')).toBeTruthy();
  });

  test('createGridIcons returns static svg markup strings', () => {
    const icons = createGridIcons();
    expect(typeof icons.sortAscending).toBe('string');
    expect(icons.sortAscending).toContain('<svg');
    expect(icons.sortDescending).toContain('<svg');
    expect(icons.sortUnSort).toContain('<svg');
  });

  test('defaultColDef and getDefaultRowStyle provide expected defaults', () => {
    expect(defaultColDef.sortable).toBe(true);
    expect(defaultColDef.filter).toBe(false);
    expect(Array.isArray(defaultColDef.sortingOrder)).toBe(true);
    expect(defaultColDef.sortingOrder[0]).toBe('asc');

    const style = getDefaultRowStyle();
    expect(style.backgroundColor).toBe('#ffffff');
    expect(style.borderBottom).toContain('rgba(247, 247, 246');
  });

  test('TuningHeader works when column is undefined (clicks and keys)', async () => {
    const setSort = jest.fn();

    render(<TuningHeader displayName="Col" setSort={setSort} />);
    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());
    const btn = screen.getByTestId('action-button');

    // click should set to 'asc' when no column.getSort exists
    fireEvent.click(btn);
    expect(setSort).toHaveBeenCalledWith('asc', false);

    // keyboard Enter should also trigger
    fireEvent.keyDown(btn, { key: 'Enter' });
    expect(setSort).toHaveBeenCalledTimes(2);
  });

  test('invokes ActionButton top-level onClick prop to cover noop handler', async () => {
    const setSort = jest.fn();
    let curr: any = null;
    const column: any = {
      getSort: () => curr,
      addEventListener: jest.fn((e: any, h: any) => { column._handler = h; }),
      removeEventListener: jest.fn()
    };

    render(<TuningHeader displayName="Col" column={column} setSort={setSort} />);
    await waitFor(() => expect(ActionButtonMock.getLastProps()).not.toBeNull());

    const last = ActionButtonMock.getLastProps();
    expect(typeof last.onClick).toBe('function');
    // invoke the top-level onClick (the noop passed in the component)
    act(() => { last.onClick && last.onClick(); });
  });

  test('getDefaultRowStyle falls back to default when params.data accessor throws', () => {
    const badParams: any = {
      get data() {
        throw new Error('boom');
      }
    };

    const style = getDefaultRowStyle(badParams);
    expect(style.backgroundColor).toBe('#ffffff');
  });

  test('getDefaultRowStyle returns greyed style when toggle is explicitly false', () => {
    const params = { data: { toggle: false } } as any;
    const style = getDefaultRowStyle(params);
    expect(style.backgroundColor).toBe('#f7f7f7');
    expect(style.opacity).toBe(0.65);
  });
});

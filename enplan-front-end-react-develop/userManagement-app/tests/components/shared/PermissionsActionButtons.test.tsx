import React, { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PermissionsActionButtons from '../../../src/components/shared/PermissionsActionButtons';

// Mock ButtonComposer so tests can inspect produced buttons easily
jest.mock('commonApp/ButtonComposer', () => ({ buttons }: any) => {
  return (
    <>
      {Array.isArray(buttons) && buttons.map((b: any) => (
        <button
          key={b.id}
          data-testid={`composer-${b.id}`}
          disabled={!!b.disabled}
          onClick={() => { if (b.onClick) b.onClick(); }}
        >
          {b.text || b.id}
        </button>
      ))}
    </>
  );
});

// Mock ActionButton as a DOM button so we can access .disabled and .click()
jest.mock('commonApp/ActionButton', () => {
  const React = require('react');
  return React.forwardRef(({ onClick, disabled, icon, ...props }: any, ref: any) => (
    <button
      ref={ref}
      data-testid="reset-btn"
      disabled={!!disabled}
      onClick={onClick}
      {...props}
    >
      {icon}
    </button>
  ));
});

// Simple passthrough for tooltip wrapper
jest.mock('commonApp/CustomTooltip', () => ({ children }: any) => <span>{children}</span>);

describe('PermissionsActionButtons', () => {
  test('duplicate button is disabled when duplicateEnabled is false', () => {
    const onDuplicate = jest.fn();
    render(<PermissionsActionButtons duplicateEnabled={false} onDuplicate={onDuplicate} />);

    const duplicate = screen.getByTestId('composer-duplicate');
    expect(duplicate).toBeInTheDocument();
    expect(duplicate).toBeDisabled();

    // clicking a disabled button should not call handler
    fireEvent.click(duplicate);
    expect(onDuplicate).not.toHaveBeenCalled();
  });

  test('duplicate button is enabled and calls onDuplicate when allowed', () => {
    const onDuplicate = jest.fn();
    render(<PermissionsActionButtons duplicateEnabled={true} onDuplicate={onDuplicate} />);

    const duplicate = screen.getByTestId('composer-duplicate');
    expect(duplicate).toBeEnabled();

    fireEvent.click(duplicate);
    expect(onDuplicate).toHaveBeenCalledTimes(1);
  });

  test('duplicate button is disabled when isReadOnly is true regardless of duplicateEnabled', () => {
    const onDuplicate = jest.fn();
    render(<PermissionsActionButtons duplicateEnabled={true} isReadOnly={true} onDuplicate={onDuplicate} />);

    const duplicate = screen.getByTestId('composer-duplicate');
    expect(duplicate).toBeDisabled();

    fireEvent.click(duplicate);
    expect(onDuplicate).not.toHaveBeenCalled();
  });

  test('resetApiRef.clickIgnoreDisabled triggers onReset with preserveOpen', () => {
    const onReset = jest.fn();
    const ref = createRef<any>();

    render(<PermissionsActionButtons hasPermissionChanges={false} onReset={onReset} resetApiRef={ref} />);

    // The ref exposes clickIgnoreDisabled according to implementation
    expect(ref.current).not.toBeNull();
    ref.current.clickIgnoreDisabled(true);

    // Implementation ensures onReset is called with preserveOpen param
    expect(onReset).toHaveBeenCalledWith(true);
  });

  test('left icon composer buttons are disabled when isReadOnly is true', () => {
    render(<PermissionsActionButtons isReadOnly={true} />);

    const search = screen.getByTestId('composer-search');
    const filter = screen.getByTestId('composer-filter');
    expect(search).toBeDisabled();
    expect(filter).toBeDisabled();
  });

  test('shows sort button when showSortButton and SortIcon provided', () => {
    const SortIcon = () => <svg data-testid="sort-icon" />;
    render(<PermissionsActionButtons showSortButton={true} SortIcon={SortIcon} />);

    const sort = screen.getByTestId('composer-sort');
    expect(sort).toBeInTheDocument();
  });

  test('reset button onClick calls onReset only when hasPermissionChanges and not readOnly', () => {
    const onReset = jest.fn();
    render(<PermissionsActionButtons hasPermissionChanges={true} isReadOnly={false} onReset={onReset} />);

    const resetBtn = screen.getByTestId('reset-btn');
    expect(resetBtn).toBeEnabled();
    fireEvent.click(resetBtn);
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  test('duplicate button defaults to enabled when prop omitted', () => {
    const onDuplicate = jest.fn();
    render(<PermissionsActionButtons onDuplicate={onDuplicate} />);

    const duplicate = screen.getByTestId('composer-duplicate');
    expect(duplicate).toBeEnabled();
  });

  test('resetApiRef is cleared on unmount', () => {
    const onReset = jest.fn();
    const ref = createRef<any>();
    const { unmount } = render(<PermissionsActionButtons hasPermissionChanges={false} onReset={onReset} resetApiRef={ref} />);

    expect(ref.current).not.toBeNull();
    unmount();
    expect(ref.current).toBeNull();
  });

  test('makeIconComposer calls provided onClick only when not disabled', () => {
    const { makeIconComposer } = require('../../../src/components/shared/PermissionsActionButtons');
    const handler = jest.fn();
    const btnObj = makeIconComposer('t', 'title', <span>i</span>, handler, false as any);
    // call the returned onClick to exercise branch where onClick exists and disabled is false
    btnObj.onClick();
    expect(handler).toHaveBeenCalledTimes(1);

    const handler2 = jest.fn();
    const btnObj2 = makeIconComposer('t2', 'title2', <span>i</span>, handler2, true as any);
    btnObj2.onClick();
    expect(handler2).not.toHaveBeenCalled();
  });

  // NOTE: we intentionally skip testing the code path where ActionButton does not
  // forward the ref because changing module mocks at runtime can create multiple
  // React copies in the test environment and cause invalid hook calls. The
  // important behaviors (clickIgnoreDisabled with an actual button, cleanup)
  // are covered in other tests above.
});

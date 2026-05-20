import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import ActionRenderer, { createActionRenderer } from '../../src/components/ActionRenderer';

// Mock commonApp dependencies to simplify testing
jest.mock('commonApp/ButtonComposer', () => ({
  __esModule: true,
  default: ({ buttons }: any) => (
    <div>
      {buttons.map((b: any) => (
        <button
          key={b.id}
          data-testid={b.id}
          disabled={b.disabled}
          onClick={() => b.onClick && b.onClick()}
        >
          <span data-testid={`icon-${b.id}`}>{b.icon}</span>
        </button>
      ))}
    </div>
  ),
}));

jest.mock('commonApp/ToggleSwitch', () => ({
  __esModule: true,
  default: ({ isOn, handleToggle, disabled }: any) => (
    <button
      data-testid="toggle"
      aria-pressed={isOn}
      disabled={disabled}
      onClick={() => {
        if (!disabled) handleToggle();
      }}
    />
  ),
}));

jest.mock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: ({ title, children }: any) => <span data-title={title}>{children}</span>
}));

describe('ActionRenderer component', () => {
  it('calls handlers when active and drawer closed, and toggle calls onToggleStatus', () => {
    const master = { id: 1, toggle: true, isUsed: false };
    const params = { data: master };

    const onToggleStatus = jest.fn();
    const onView = jest.fn();
    const onEdit = jest.fn();
    const onCopy = jest.fn();
    const onOpen = jest.fn();
    const onDelete = jest.fn();

    render(
      <ActionRenderer
        params={params}
        onToggleStatus={onToggleStatus}
        onView={onView}
        onEdit={onEdit}
        onCopy={onCopy}
        onOpen={onOpen}
        onDelete={onDelete}
        togglingIds={new Set()}
        getIsDrawerOpen={() => false}
      />
    );

    // Action buttons should call their handlers when not disabled
    fireEvent.click(screen.getByTestId('view-1'));
    expect(onView).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByTestId('edit-1'));
    expect(onEdit).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByTestId('copy-1'));
    expect(onCopy).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByTestId('open-1'));
    expect(onOpen).toHaveBeenCalledWith(master);

    fireEvent.click(screen.getByTestId('delete-1'));
    expect(onDelete).toHaveBeenCalledWith(1);

    // Toggle should call onToggleStatus with string id and previous value
    fireEvent.click(screen.getByTestId('toggle'));
    expect(onToggleStatus).toHaveBeenCalledWith('1', true);
    // localToggle should update optimistically (true -> false)
    expect(screen.getByTestId('toggle').getAttribute('aria-pressed')).toBe('false');
  });

  it('disables actions when drawer is open and shows cannot-while-drawer titles', () => {
    const master = { id: 2, toggle: true, isUsed: false };
    const params = { data: master };

    const onToggleStatus = jest.fn();
    const onView = jest.fn();

    render(
      <ActionRenderer
        params={params}
        onToggleStatus={onToggleStatus}
        onView={onView}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={() => {}}
        togglingIds={new Set()}
        getIsDrawerOpen={() => true}
      />
    );

    // Toggle should be disabled (drawer open) and should not call handler
    const toggle = screen.getByTestId('toggle');
    expect(toggle).toBeDisabled();
    fireEvent.click(toggle);
    expect(onToggleStatus).not.toHaveBeenCalled();

    // Icon tooltip text reflects drawer-open message
    const icon = screen.getByTestId('icon-view-2');
    expect(icon.querySelector('[data-title="Cannot view while drawer is open"]')).not.toBeNull();

    // Delete tooltip also reflects drawer-open when appropriate
    const delIcon = screen.getByTestId('icon-delete-2');
    expect(delIcon.querySelector('[data-title="Cannot delete while drawer is open"]')).not.toBeNull();

    // Clicking view button does nothing when drawer is open
    fireEvent.click(screen.getByTestId('view-2'));
    expect(onView).not.toHaveBeenCalled();
  });

  it('inactive master (toggle false) disables actions but titles remain default', () => {
    const master = { id: 3, toggle: false, isUsed: false };
    const params = { data: master };

    const onView = jest.fn();

    render(
      <ActionRenderer
        params={params}
        onToggleStatus={() => {}}
        onView={onView}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={() => {}}
        togglingIds={new Set()}
        getIsDrawerOpen={() => false}
      />
    );

    // Because toggle is false, actions should be disabled (inactive)
    fireEvent.click(screen.getByTestId('view-3'));
    expect(onView).not.toHaveBeenCalled();

    // Tooltip title should be the default 'View' when inactive
    const icon = screen.getByTestId('icon-view-3');
    expect(icon.querySelector('[data-title="View"]')).not.toBeNull();
  });

  it('delete is disabled when master is marked as used', () => {
    const master = { id: 4, toggle: true, isUsed: true };
    const params = { data: master };

    const onDelete = jest.fn();

    render(
      <ActionRenderer
        params={params}
        onToggleStatus={() => {}}
        onView={() => {}}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={onDelete}
        togglingIds={new Set()}
        getIsDrawerOpen={() => false}
      />
    );

    // Delete should be rendered but clicking it should not call onDelete because isUsed=true
    fireEvent.click(screen.getByTestId('delete-4'));
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('togglingIds prevents toggle while pending', () => {
    const master = { id: 6, toggle: true, isUsed: false };
    const params = { data: master };

    const onToggleStatus = jest.fn();

    render(
      <ActionRenderer
        params={params}
        onToggleStatus={onToggleStatus}
        onView={() => {}}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={() => {}}
        togglingIds={new Set(['6'])}
        getIsDrawerOpen={() => false}
      />
    );

    const toggle = screen.getByTestId('toggle');
    expect(toggle).toBeDisabled();
    fireEvent.click(toggle);
    expect(onToggleStatus).not.toHaveBeenCalled();
  });

  it('predefined master prevents toggle/delete and shows predefined tooltip', () => {
    const master = { id: 8, toggle: true, isUsed: false, isPredefined: true };
    const params = { data: master };

    const onToggleStatus = jest.fn();
    const onDelete = jest.fn();

    render(
      <ActionRenderer
        params={params}
        onToggleStatus={onToggleStatus}
        onView={() => {}}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={onDelete}
        togglingIds={new Set()}
        getIsDrawerOpen={() => false}
      />
    );

    // Toggle disabled due to predefined
    const toggle = screen.getByTestId('toggle');
    expect(toggle).toBeDisabled();
    fireEvent.click(toggle);
    expect(onToggleStatus).not.toHaveBeenCalled();

    // Delete tooltip reflects predefined message and clicking does nothing
    const delIcon = screen.getByTestId('icon-delete-8');
    expect(delIcon.querySelector('[data-title="Cannot delete predefined master"]')).not.toBeNull();
    fireEvent.click(screen.getByTestId('delete-8'));
    expect(onDelete).not.toHaveBeenCalled();
  });

  it('localToggle updates when params.data.toggle prop changes', () => {
    const master = { id: 9, toggle: true, isUsed: false };
    const params = { data: master };

    const onToggleStatus = jest.fn();

    const { rerender } = render(
      <ActionRenderer
        params={params}
        onToggleStatus={onToggleStatus}
        onView={() => {}}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={() => {}}
        togglingIds={new Set()}
        getIsDrawerOpen={() => false}
      />
    );

    // initially true
    expect(screen.getByTestId('toggle').getAttribute('aria-pressed')).toBe('true');

    // Rerender with toggle false to simulate prop change
    const master2 = { id: 9, toggle: false, isUsed: false };
    rerender(
      <ActionRenderer
        params={{ data: master2 }}
        onToggleStatus={onToggleStatus}
        onView={() => {}}
        onEdit={() => {}}
        onCopy={() => {}}
        onOpen={() => {}}
        onDelete={() => {}}
        togglingIds={new Set()}
        getIsDrawerOpen={() => false}
      />
    );

    expect(screen.getByTestId('toggle').getAttribute('aria-pressed')).toBe('false');
  });

  it('createActionRenderer wrapper provides refresh ref that returns false', () => {
    const master = { id: 5, toggle: true, isUsed: false };
    const onToggleStatus = jest.fn();
    const onView = jest.fn();

    const Wrapper = createActionRenderer({
      onToggleStatus,
      onView,
      onEdit: () => {},
      onCopy: () => {},
      onOpen: () => {},
      onDelete: () => {},
      togglingIds: new Set<string>(),
      getIsDrawerOpen: () => false,
    });

    const ref = React.createRef<any>();
    render(<Wrapper data={master} ref={ref} />);

    expect(ref.current).toBeDefined();
    expect(typeof ref.current.refresh).toBe('function');
    expect(ref.current.refresh()).toBe(false);
  });
});

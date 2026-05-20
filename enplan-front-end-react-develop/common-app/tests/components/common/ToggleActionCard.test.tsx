import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ToggleActionCard from '../../../src/components/common/ToggleActionCard/ToggleActionCard';

// Ensure requestAnimationFrame exists in the test environment
if (typeof (global as any).requestAnimationFrame === 'undefined') {
  (global as any).requestAnimationFrame = (cb: FrameRequestCallback) => {
    return setTimeout(() => cb(Date.now()), 0) as any;
  };
  (global as any).cancelAnimationFrame = (id: any) => clearTimeout(id);
}

describe('ToggleActionCard', () => {
  it('renders title, description, toggle and action button when enabled', () => {
    const onToggle = jest.fn();
    const onAction = jest.fn();

    render(
      <ToggleActionCard
        title="My Title"
        description="My description"
        isEnabled={true}
        onToggle={onToggle}
        onAction={onAction}
        actionProps={{ text: 'Edit' }}
      />,
    );

    expect(screen.getByText('My Title')).toBeInTheDocument();
    expect(screen.getByText('My description')).toBeInTheDocument();

    // Toggle is rendered as role='switch'
    const toggle = screen.getByRole('switch');
    expect(toggle).toBeInTheDocument();

    // Action button should be present
    const btn = screen.getByText('Edit');
    expect(btn).toBeInTheDocument();

    // Click toggle and action
    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledTimes(1);

    fireEvent.click(btn);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('does not render action button when disabled and showActionWhenDisabled is false', () => {
    const onToggle = jest.fn();
    const onAction = jest.fn();

    render(
      <ToggleActionCard
        title="T"
        isEnabled={false}
        onToggle={onToggle}
        onAction={onAction}
        actionProps={{ text: 'Edit' }}
      />,
    );

    // When isEnabled is false and showActionWhenDisabled is false (default), action should not render
    expect(screen.queryByText('Edit')).toBeNull();

    // Toggle should still render and be clickable (will call onToggle)
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('shows action button when showActionWhenDisabled is true and it is clickable', () => {
    const onToggle = jest.fn();
    const onAction = jest.fn();

    render(
      <ToggleActionCard
        title="T"
        isEnabled={false}
        onToggle={onToggle}
        onAction={onAction}
        showActionWhenDisabled={true}
        actionProps={{ text: 'Edit' }}
      />,
    );

    const btn = screen.getByText('Edit');
    expect(btn).toBeInTheDocument();

    fireEvent.click(btn);
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('does not call onToggle when isEditable is false (disabled toggle)', () => {
    const onToggle = jest.fn();
    const onAction = jest.fn();

    render(
      <ToggleActionCard
        title="T"
        isEnabled={true}
        onToggle={onToggle}
        onAction={onAction}
        isEditable={false}
        actionProps={{ text: 'Edit' }}
      />,
    );

    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);
    fireEvent.keyDown(toggle, { key: 'Enter', code: 'Enter', charCode: 13 });
    expect(onToggle).not.toHaveBeenCalled();
  });

  it('renders action button as disabled when actionProps.disabled=true and does not call onAction', () => {
    const onToggle = jest.fn();
    const onAction = jest.fn();

    render(
      <ToggleActionCard
        title="T"
        isEnabled={true}
        onToggle={onToggle}
        onAction={onAction}
        actionProps={{ text: 'Edit', disabled: true }}
      />,
    );

    const btn = screen.getByText('Edit');
    const buttonEl = btn.closest('button');
    expect(buttonEl).not.toBeNull();
    expect(buttonEl?.hasAttribute('disabled')).toBe(true);

    fireEvent.click(buttonEl as HTMLElement);
    expect(onAction).not.toHaveBeenCalled();
  });

  it('does not render description when none provided and renders footer when passed', () => {
    const onToggle = jest.fn();

    render(
      <ToggleActionCard
        title="NoDesc"
        isEnabled={true}
        onToggle={onToggle}
        footer={<div>FOOTERNODE</div>}
      />,
    );

    expect(screen.queryByText('My description')).toBeNull();
    expect(screen.getByText('FOOTERNODE')).toBeInTheDocument();
  });

  it('works when onAction is omitted (uses default noop) and supports icon rendering', () => {
    const onToggle = jest.fn();

    render(
      <ToggleActionCard
        title="T"
        isEnabled={false}
        onToggle={onToggle}
        showActionWhenDisabled={true}
        actionProps={{ icon: <span>ICON</span> }}
      />,
    );

    const btn = screen.getByText('Edit');
    expect(btn).toBeInTheDocument();
    expect(screen.getByText('ICON')).toBeInTheDocument();
    expect(() => fireEvent.click(btn)).not.toThrow();
  });

  it('uses actionProps height and textColor when provided', () => {
    const onToggle = jest.fn();

    render(
      <ToggleActionCard
        title="T"
        isEnabled={true}
        onToggle={onToggle}
        actionProps={{ text: 'Custom', height: '40px', textColor: '#abcdef' }}
      />,
    );

    const btnText = screen.getByText('Custom');
    expect(btnText).toBeInTheDocument();
    // textColor should be applied to the inner text span
    expect(btnText).toHaveStyle({ color: '#abcdef' });
    const buttonEl = btnText.closest('button');
    expect(buttonEl).toBeInTheDocument();
  });
});

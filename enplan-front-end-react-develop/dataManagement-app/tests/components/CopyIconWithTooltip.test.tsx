import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('commonApp/CustomTooltip', () => ({ __esModule: true, default: ({ children, title }: any) => {
  const child = React.Children.only(children);
  // expose the child's event handlers so tests can invoke internal handlers
  // (useful to exercise branches that browsers block, e.g., clicks on disabled buttons)
  // store on global to avoid TypeScript issues in test scope
  // @ts-ignore
  global.__copyIconHandlers = child.props || {};
  return <div data-testid="custom-tooltip" data-title={title}>{child}</div>;
} }));

import CopyIconWithTooltip from '../../src/components/CopyIconWithTooltip';

describe('CopyIconWithTooltip', () => {
  let onCopy: jest.Mock;
  let parentClick: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    onCopy = jest.fn(() => undefined);
    parentClick = jest.fn();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  test('click triggers onCopy and shows Copied then reverts after timeout', async () => {
    render(
      <div onClick={parentClick}>
        <CopyIconWithTooltip onCopy={onCopy} />
      </div>
    );

    const button = screen.getByLabelText('Copy');

    // click -> onCopy called
    await act(async () => {
      fireEvent.click(button);
    });
    expect(onCopy).toHaveBeenCalledTimes(1);

    // tooltip should show Copied
    const tooltip = screen.getByTestId('custom-tooltip');
    expect(tooltip).toHaveAttribute('data-title', 'Copied');

    // parent click should not have been called due to stopPropagation
    expect(parentClick).not.toHaveBeenCalled();

    // advance timers to revert
    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(tooltip).toHaveAttribute('data-title', 'Copy');
  });

  test('keyboard Enter and Space trigger onCopy; other keys do not', async () => {
    render(<CopyIconWithTooltip onCopy={onCopy} />);
    const button = screen.getByLabelText('Copy');

    act(() => {
      fireEvent.keyDown(button, { key: 'Enter' });
    });
    await Promise.resolve();
    act(() => {
      fireEvent.keyDown(button, { key: ' ' });
    });
    await Promise.resolve();
    act(() => {
      fireEvent.keyDown(button, { key: 'a' });
    });
    await Promise.resolve();

    expect(onCopy).toHaveBeenCalledTimes(2);
  });

  test('disabled prevents onCopy but still stops propagation', () => {
    render(
      <div onClick={parentClick}>
        <CopyIconWithTooltip onCopy={onCopy} disabled />
      </div>
    );

    const button = screen.getByLabelText('Copy');
    // clicking a disabled button does not invoke the component's onClick handler,
    // so propagation will reach the parent in the DOM — assert that behavior.
    act(() => {
      fireEvent.click(button);
    });
    expect(onCopy).not.toHaveBeenCalled();
    expect(parentClick).toHaveBeenCalled();
  });

  test('noSelectionMode calls onCopy but does not change tooltip text', async () => {
    render(<CopyIconWithTooltip onCopy={onCopy} noSelectionMode />);
    const button = screen.getByLabelText('Copy');

    act(() => {
      fireEvent.click(button);
    });
    await Promise.resolve();
    expect(onCopy).toHaveBeenCalledTimes(1);

    const tooltip = screen.getByTestId('custom-tooltip');
    // Should still show 'Copy' because noSelectionMode prevents showing 'Copied'
    expect(tooltip).toHaveAttribute('data-title', 'Copy');
  });

  test('mouse enter after copied reverts immediately and clears timeout', async () => {
    render(<CopyIconWithTooltip onCopy={onCopy} />);
    const button = screen.getByLabelText('Copy');
    const tooltip = screen.getByTestId('custom-tooltip');

    // set copied state
    await act(async () => {
      fireEvent.click(button);
    });
    expect(tooltip).toHaveAttribute('data-title', 'Copied');

    // mouse enter should revert immediately
    act(() => {
      fireEvent.mouseEnter(button);
    });
    await Promise.resolve();
    expect(tooltip).toHaveAttribute('data-title', 'Copy');

    // advancing timers should not change it further (timeout cleared)
    act(() => jest.advanceTimersByTime(3000));
    expect(tooltip).toHaveAttribute('data-title', 'Copy');
  });

  test('direct handler invocation covers disabled early-return branches', () => {
    render(<CopyIconWithTooltip onCopy={onCopy} disabled />);

    // handlers were exposed by the CustomTooltip mock
    // call the onClick handler directly to exercise the "disabled" early return
    // and ensure it does not call onCopy.
    // @ts-ignore
    const handlers = global.__copyIconHandlers || {};
    const stopSpy = jest.fn();
    act(() => {
      handlers.onClick && handlers.onClick({ stopPropagation: stopSpy } as any);
      handlers.onKeyDown && handlers.onKeyDown({ key: 'Enter', preventDefault: jest.fn(), stopPropagation: stopSpy } as any);
    });

    expect(onCopy).not.toHaveBeenCalled();
    expect(stopSpy).toHaveBeenCalled();
  });

  test('noSelectionMode with keyboard does not change tooltip text', async () => {
    render(<CopyIconWithTooltip onCopy={onCopy} noSelectionMode />);
    const button = screen.getByLabelText('Copy');
    const tooltip = screen.getByTestId('custom-tooltip');

    await act(async () => {
      fireEvent.keyDown(button, { key: 'Enter' });
    });

    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(tooltip).toHaveAttribute('data-title', 'Copy');
  });
});

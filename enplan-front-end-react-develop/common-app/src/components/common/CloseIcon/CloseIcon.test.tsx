import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CloseIcon from './CloseIcon';

describe('CloseIcon component', () => {
  test('renders bare CarbonClose SVG when bare=true and forwards size', () => {
    render(<CloseIcon bare size={24} />);

    const svg = screen.getByTestId('close-icon');
    // Carbon icons render as an SVG element
    expect(svg.tagName.toLowerCase()).toBe('svg');
    // data-size attribute should be present on the bare icon
    expect(svg).toHaveAttribute('data-size', '24');
    // When bare, there should be no button wrapper
    expect(svg.closest('button')).toBeNull();
  });

  test('renders IconButton by default and forwards ariaLabel, size, className and calls onClick', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(
      <CloseIcon
        onClick={handleClick}
        size={30}
        ariaLabel="Dismiss"
        className="my-close"
      />
    );

    // IconButton should render a button with the provided aria label
    const button = screen.getByRole('button', { name: /Dismiss/i });
    expect(button).toBeInTheDocument();

    // className and data-size should be forwarded to the button
    expect(button).toHaveClass('my-close');
    expect(button).toHaveAttribute('data-size', '30');

    // The data-testid is on the IconButton in non-bare mode; ensure button contains an SVG
    const testEl = screen.getByTestId('close-icon');
    expect(testEl.tagName.toLowerCase()).toBe('button');
    const svg = testEl.querySelector('svg');
    expect(svg).not.toBeNull();

    // Clicking the button should call the handler
    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  test('does not call provided onClick when rendered bare (bare=true)', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(<CloseIcon bare onClick={handleClick} size={16} />);

    const svg = screen.getByTestId('close-icon');
    // click the svg — component does not forward onClick in bare mode
    await user.click(svg);
    expect(handleClick).not.toHaveBeenCalled();
  });

  test('forwards disableHover prop and still renders the button', () => {
    render(<CloseIcon disableHover />);

    const button = screen.getByRole('button', { name: /Close/i });
    expect(button).toBeInTheDocument();
    // default size is 20
    expect(button).toHaveAttribute('data-size', '20');
  });
});

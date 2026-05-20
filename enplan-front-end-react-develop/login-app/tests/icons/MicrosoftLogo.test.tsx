import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MicrosoftLogo from '../../src/icons/MicrosoftLogo';

describe('MicrosoftLogo', () => {
  test('renders with default width and height when no props provided', () => {
    render(<MicrosoftLogo data-testid="logo-default" />);
    const svg = screen.getByTestId('logo-default');
    expect(svg).toBeInTheDocument();
    expect(svg.getAttribute('width')).toBe('16');
    expect(svg.getAttribute('height')).toBe('16');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    const path = svg.querySelector('path');
    expect(path).not.toBeNull();
    // check the path contains the expected rectangle data
    expect(path?.getAttribute('d')).toContain('M1 1H11V11H1V1Z');
  });

  test('accepts numeric zero for width/height (0 should be preserved)', () => {
    render(<MicrosoftLogo data-testid="logo-zero" width={0} height={0} />);
    const svg = screen.getByTestId('logo-zero');
    expect(svg.getAttribute('width')).toBe('0');
    expect(svg.getAttribute('height')).toBe('0');
  });

  test('explicit undefined or null width passed in props removes default via spread', () => {
    render(<MicrosoftLogo data-testid="logo-undef" width={undefined as any} />);
    const svgU = screen.getByTestId('logo-undef');
    expect(svgU.getAttribute('width')).toBeNull();

    render(<MicrosoftLogo data-testid="logo-null" width={null as any} />);
    const svgN = screen.getByTestId('logo-null');
    expect(svgN.getAttribute('width')).toBeNull();
  });

  test('spreads additional props and allows overriding attributes and event handlers', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(
      <MicrosoftLogo
        data-testid="logo-props"
        className="test-class"
        fill="red"
        onClick={handleClick}
        data-custom-attr="custom"
      />
    );

    const svg = screen.getByTestId('logo-props');
    expect(svg.getAttribute('class')).toContain('test-class');
    expect(svg.getAttribute('fill')).toBe('red');
    expect(svg.getAttribute('data-custom-attr')).toBe('custom');

    try {
      await user.click(svg);
      expect(handleClick).toHaveBeenCalled();
    } catch (err) {
      throw new Error('Click handler invocation failed: ' + (err as Error).message);
    }
  });

  test('preserves xmlns and path fill attribute', () => {
    render(<MicrosoftLogo data-testid="logo-ns" />);
    const svg = screen.getByTestId('logo-ns');
    expect(svg.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg');
    const path = svg.querySelector('path');
    expect(path).not.toBeNull();
    expect(path?.getAttribute('fill')).toBe('currentColor');
  });
});

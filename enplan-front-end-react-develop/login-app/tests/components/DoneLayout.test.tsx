import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import DoneLayout from '../../src/components/DoneLayout';

// Mock the ENPLLogo from commonApp/common
jest.mock('commonApp/common', () => ({
  ENPLLogo: ({ height, ariaLabel }: { height?: number; ariaLabel?: string }) => (
    <svg data-testid="enpl-logo" data-height={height} aria-label={ariaLabel}></svg>
  ),
}));

describe('DoneLayout component', () => {
  afterEach(() => {
    cleanup();
    jest.resetAllMocks();
  });

  it('renders children inside the centered container', () => {
    render(
      <DoneLayout>
        <div data-testid="child">Hello Done</div>
      </DoneLayout>
    );

    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('passes the provided logoAriaLabel to ENPLLogo', () => {
    render(
      <DoneLayout logoAriaLabel="Custom Label">
        <div />
      </DoneLayout>
    );

    const logo = screen.getByTestId('enpl-logo');
    expect(logo).toHaveAttribute('aria-label', 'Custom Label');
    expect(logo.getAttribute('data-height')).toBe('32');
  });

  it('uses default aria label when none provided', () => {
    render(
      <DoneLayout>
        <div />
      </DoneLayout>
    );

    const logo = screen.getByTestId('enpl-logo');
    expect(logo).toHaveAttribute('aria-label', 'ENPL logo');
  });

  it('renders layout boxes with expected structure', () => {
    const { container } = render(
      <DoneLayout>
        <div data-testid="child2">Content</div>
      </DoneLayout>
    );

    // Root Box should exist
    const rootDiv = container.querySelector('div');
    expect(rootDiv).toBeTruthy();

    // Child content exists
    expect(screen.getByTestId('child2')).toBeInTheDocument();
  });
});

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock react-router-dom's useNavigate so we can assert navigation
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

import ResetDonePage from '../../src/pages/ResetDonePage';

describe('ResetDonePage', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  test('renders headings, message and sign in button', () => {
    render(<ResetDonePage />);

    // Heading text
    const heading = screen.getByRole('heading', { name: /All Done!/i });
    expect(heading).toBeInTheDocument();

    // Message text
    const message = screen.getByText(/Your password has been reset\. Please click button below to sign in\./i);
    expect(message).toBeInTheDocument();

    // Action button with correct label
    const button = screen.getByRole('button', { name: /Sign In/i });
    expect(button).toBeInTheDocument();

    // Icon element rendered (has class applied in source)
    const icon = document.querySelector('.enp-done-icon');
    expect(icon).toBeTruthy();
  });

  test('clicking Sign In triggers navigation to root', () => {
    render(<ResetDonePage />);

    const button = screen.getByRole('button', { name: /Sign In/i });
    fireEvent.click(button);

    try {
      expect(mockNavigate).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    } catch (err) {
      // Explicitly fail the test with the caught error for visibility
      throw err;
    }
  });

  test('icon rendered is an SVG with expected class', () => {
    render(<ResetDonePage />);
    const icon = document.querySelector('.enp-done-icon');
    expect(icon).toBeTruthy();
    // The CheckmarkFilled icon renders as an SVG element
    expect(icon?.nodeName.toLowerCase()).toBe('svg');
  });
});

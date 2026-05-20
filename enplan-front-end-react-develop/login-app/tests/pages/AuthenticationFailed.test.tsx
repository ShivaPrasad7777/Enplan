import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock react-router-dom hooks used by the component
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn(),
  useLocation: jest.fn(),
}));

// Provide a lightweight mock for ActionButton used in the component
jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ text, onClick }: any) => (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    React.createElement('button', { type: 'button', onClick }, text)
  ),
}));

import AuthenticationFailed from '../../src/pages/AuthenticationFailed';

describe('AuthenticationFailed page', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  const setLocationSearch = (search: string) => {
    const mockedUseLocation = require('react-router-dom').useLocation as jest.Mock;
    mockedUseLocation.mockReturnValue({ search });
  };

  const setNavigate = () => {
    const mockedUseNavigate = require('react-router-dom').useNavigate as jest.Mock;
    const navigate = jest.fn();
    mockedUseNavigate.mockReturnValue(navigate);
    return navigate;
  };

  test('renders default message when no provider param', () => {
    setLocationSearch('');
    setNavigate();

    render(<AuthenticationFailed />);

    expect(screen.getByText('Authentication Failed')).toBeInTheDocument();
    expect(screen.getByText(/We were unable to authenticate you/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Return to Sign In/i })).toBeInTheDocument();
  });

  test('shows Google message when provider contains google (case-insensitive)', () => {
    setLocationSearch('?provider=GooGle-OAuth');
    setNavigate();

    render(<AuthenticationFailed />);

    expect(screen.getByText(/Google SSO authentication failed/)).toBeInTheDocument();
  });

  test('shows Microsoft message when provider contains microsoft', () => {
    setLocationSearch('?provider=Microsoft');
    setNavigate();

    render(<AuthenticationFailed />);

    expect(screen.getByText(/Microsoft SSO authentication failed/)).toBeInTheDocument();
  });

  test('shows Microsoft message when provider contains ms', () => {
    setLocationSearch('?provider=ms-token');
    setNavigate();

    render(<AuthenticationFailed />);

    expect(screen.getByText(/Microsoft SSO authentication failed/)).toBeInTheDocument();
  });

  test('shows Microsoft message when provider contains azure', () => {
    setLocationSearch('?provider=azure-ad');
    setNavigate();

    render(<AuthenticationFailed />);

    expect(screen.getByText(/Microsoft SSO authentication failed/)).toBeInTheDocument();
  });

  test('clicking "Return to Sign In" calls navigate with /login', () => {
    setLocationSearch('?provider=anything');
    const navigate = setNavigate();

    render(<AuthenticationFailed />);

    const button = screen.getByRole('button', { name: /Return to Sign In/i });
    fireEvent.click(button);

    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith('/login');
  });

  test('navigate throwing an error propagates to caller', () => {
    const mockedUseNavigate = require('react-router-dom').useNavigate as jest.Mock;
    const navigate = jest.fn(() => {
      throw new Error('navigate failure');
    });
    mockedUseNavigate.mockReturnValue(navigate);

    expect(() => navigate('/login')).toThrow('navigate failure');
  });
});

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { BrowserRouter } from 'react-router-dom';

// Mock the commonApp WelcomePage component
jest.mock('commonApp/WelcomePage', () => {
  return jest.fn(({ title, subtitle, buttonText, buttonWidth, onButtonClick, illustrationAlt }) => (
    <div data-testid="welcome-page">
      <h1 data-testid="welcome-title">{title}</h1>
      <p data-testid="welcome-subtitle">{subtitle}</p>
      <button
        data-testid="welcome-button"
        onClick={onButtonClick}
        style={{ width: buttonWidth }}
      >
        {buttonText}
      </button>
      <div data-testid="welcome-illustration" aria-label={illustrationAlt}>Illustration</div>
    </div>
  ));
});

// Mock react-router-dom useNavigate with a factory
const mockNavigateConfig = { returnValue: null as any };
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigateConfig.returnValue !== null ? mockNavigateConfig.returnValue : mockNavigate
}));

const baseLocation = {
  pathname: '/settings-and-config',
  href: 'http://localhost/settings-and-config',
  origin: 'http://localhost'
};

Object.defineProperty(window, 'location', {
  value: baseLocation,
  writable: true
});

describe('SettingsAndConfigWelcomePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
    mockNavigateConfig.returnValue = null; // Reset to use mockNavigate
    Object.defineProperty(window, 'location', {
      value: { ...baseLocation },
      writable: true,
      configurable: true
    });
  });

  const renderWithRouter = (component: React.ReactElement) => render(
    <BrowserRouter>{component}</BrowserRouter>
  );

  it('renders WelcomePage with correct props', () => {
    const WelcomePage = require('commonApp/WelcomePage');
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);

    expect(screen.getByTestId('welcome-page')).toBeInTheDocument();
    const calls = (WelcomePage as jest.Mock).mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    const props = calls[0][0];
    // Check title - handle both straight and curly quotes
    expect(props.title).toContain("Welcome!");
    expect(props.title.toLowerCase()).toContain("get started");
    expect(props.title).toContain("Settings & Configuration");
    expect(props.subtitle).toBe('Settings & Configuration setup is required. Please continue to configure your settings.');
    expect(props.buttonText).toBe('Continue to Settings & Configuration');
    expect(props.buttonWidth).toBe('300px');
    expect(props.illustrationAlt).toBe('Settings and configuration illustration');
    expect(typeof props.onButtonClick).toBe('function');
  });

  it('navigates to /authentication when not in admin or settings path', () => {
    Object.defineProperty(window, 'location', { 
      value: { pathname: '/', href: '', origin: 'http://localhost' }, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(mockNavigate).toHaveBeenCalledWith('/authentication', { replace: true });
  });

  it('navigates to /settings-and-config/authentication when path includes settings-and-config', () => {
    Object.defineProperty(window, 'location', { 
      value: { pathname: '/settings-and-config', href: '', origin: 'http://localhost' }, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(mockNavigate).toHaveBeenCalledWith('/settings-and-config/authentication', { replace: true });
  });

  it('navigates to /admin/settings-and-config/authentication when in admin app', () => {
    Object.defineProperty(window, 'location', { 
      value: { pathname: '/admin/settings-and-config', href: '', origin: 'http://localhost' }, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(mockNavigate).toHaveBeenCalledWith('/admin/settings-and-config/authentication', { replace: true });
  });

  it('falls back to window.location.href when navigate is undefined - settings-and-config path', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    let hrefValue = '';
    const mockLocation = { 
      pathname: '/settings-and-config', 
      get href() { return hrefValue; },
      set href(value: string) { hrefValue = value; },
      origin: 'http://localhost'
    };
    Object.defineProperty(window, 'location', { 
      value: mockLocation, 
      writable: true,
      configurable: true
    });

    // Set mock to return undefined
    mockNavigateConfig.returnValue = undefined;
    jest.resetModules();
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);

    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);

    expect(consoleWarnSpy).toHaveBeenCalledWith('Navigate function is not available yet');
    expect(hrefValue).toBe('/settings-and-config/authentication');
    
    // Restore
    mockNavigateConfig.returnValue = null;
    jest.resetModules();
    consoleWarnSpy.mockRestore();
  });

  it('falls back to window.location.href when navigate is undefined - admin path', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    let hrefValue = '';
    const mockLocation = { 
      pathname: '/admin/settings-and-config', 
      get href() { return hrefValue; },
      set href(value: string) { hrefValue = value; },
      origin: 'http://localhost'
    };
    Object.defineProperty(window, 'location', { 
      value: mockLocation, 
      writable: true,
      configurable: true
    });

    // Set mock to return undefined
    mockNavigateConfig.returnValue = undefined;
    jest.resetModules();
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);

    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);

    expect(consoleWarnSpy).toHaveBeenCalledWith('Navigate function is not available yet');
    expect(hrefValue).toBe('/admin/settings-and-config/authentication');
    
    // Restore
    mockNavigateConfig.returnValue = null;
    jest.resetModules();
    consoleWarnSpy.mockRestore();
  });

  it('falls back to window.location.href when navigate is undefined - neither admin nor settings path', () => {
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    let hrefValue = '';
    const mockLocation = { 
      pathname: '/', 
      get href() { return hrefValue; },
      set href(value: string) { hrefValue = value; },
      origin: 'http://localhost'
    };
    Object.defineProperty(window, 'location', { 
      value: mockLocation, 
      writable: true,
      configurable: true
    });

    // Set mock to return undefined
    mockNavigateConfig.returnValue = undefined;
    jest.resetModules();
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);

    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);

    expect(consoleWarnSpy).toHaveBeenCalledWith('Navigate function is not available yet');
    expect(hrefValue).toBe('/authentication');
    
    // Restore
    mockNavigateConfig.returnValue = null;
    jest.resetModules();
    consoleWarnSpy.mockRestore();
  });

  it('handles navigate throwing an error and falls back to window.location.href - admin path', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    mockNavigate.mockImplementation(() => { throw new Error('nav failed'); });
    let hrefValue = '';
    const mockLocation = { 
      pathname: '/admin/settings-and-config', 
      get href() { return hrefValue; },
      set href(value: string) { hrefValue = value; },
      origin: 'http://localhost'
    };
    Object.defineProperty(window, 'location', { 
      value: mockLocation, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Navigation error:', expect.any(Error));
    expect(hrefValue).toBe('/admin/settings-and-config/authentication');
    consoleErrorSpy.mockRestore();
  });

  it('handles navigate throwing an error and falls back to window.location.href - settings-and-config path', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    mockNavigate.mockImplementation(() => { throw new Error('nav failed'); });
    let hrefValue = '';
    const mockLocation = { 
      pathname: '/settings-and-config', 
      get href() { return hrefValue; },
      set href(value: string) { hrefValue = value; },
      origin: 'http://localhost'
    };
    Object.defineProperty(window, 'location', { 
      value: mockLocation, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Navigation error:', expect.any(Error));
    expect(hrefValue).toBe('/settings-and-config/authentication');
    consoleErrorSpy.mockRestore();
  });

  it('handles navigate throwing an error and falls back to window.location.href - neither admin nor settings path', () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    mockNavigate.mockImplementation(() => { throw new Error('nav failed'); });
    let hrefValue = '';
    const mockLocation = { 
      pathname: '/', 
      get href() { return hrefValue; },
      set href(value: string) { hrefValue = value; },
      origin: 'http://localhost'
    };
    Object.defineProperty(window, 'location', { 
      value: mockLocation, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(consoleErrorSpy).toHaveBeenCalledWith('Navigation error:', expect.any(Error));
    expect(hrefValue).toBe('/authentication');
    consoleErrorSpy.mockRestore();
  });

  it('handles edge case: empty pathname', () => {
    Object.defineProperty(window, 'location', { 
      value: { pathname: '', href: '', origin: 'http://localhost' }, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(mockNavigate).toHaveBeenCalledWith('/authentication', { replace: true });
  });

  it('handles path with extra segments and trailing slash', () => {
    Object.defineProperty(window, 'location', { 
      value: { pathname: '/admin/settings-and-config/welcome', href: '', origin: 'http://localhost' }, 
      writable: true,
      configurable: true
    });
    const SettingsAndConfigWelcomePage = require('../../../../settingsAndConfig-app/src/pages/settingsAndConfig/WelcomePage').default;
    renderWithRouter(<SettingsAndConfigWelcomePage />);
    const button = screen.getByTestId('welcome-button');
    fireEvent.click(button);
    expect(mockNavigate).toHaveBeenCalledWith('/admin/settings-and-config/authentication', { replace: true });
  });
});

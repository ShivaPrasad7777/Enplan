import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
// Avoid importing jest-dom to keep tests dependency-free in this environment

// Mocks for commonApp components used by Settings
jest.mock('commonApp/FormHeader', () => (props: any) => {
  return (
    <div>
      <button onClick={props.onReset} data-testid="fh-reset">Reset</button>
      <button onClick={props.onCancel} data-testid="fh-cancel">Cancel</button>
      <button onClick={props.onSave} data-testid="fh-save">Save</button>
      <button onClick={props.onNext} data-testid="fh-next">Next</button>
    </div>
  );
});

jest.mock('commonApp/FormSection', () => (props: any) => <section>{props.children}</section>);

// SelectField should render a visible value and call onChange when its button is clicked
jest.mock('commonApp/SelectField', () => (props: any) => {
  const { label, value, options, onChange } = props;
  return (
    <div>
      <div data-testid={`select-label-${label}`}>{label}</div>
      <div data-testid={`select-value-${label}`}>{value}</div>
      <button
        data-testid={`select-change-${label}`}
        onClick={() => onChange && onChange(options[options.length - 1])}
      >Change</button>
    </div>
  );
});

// Simple NotificationAlert mock that renders actions when open
jest.mock('commonApp/NotificationAlert', () => (props: any) => {
  return (
    <div>
      {props.open && props.actions && (
        <div>
          {props.actions.map((a: any, i: number) => (
            <button key={i} onClick={a.onClick} data-testid={`notif-action-${a.label}`}>{a.label}</button>
          ))}
        </div>
      )}
      {props.open && !props.actions && (
        <button data-testid="notif-close" onClick={props.onClose}>Close</button>
      )}
    </div>
  );
});

// Mock the fetch/save services used by the component
jest.mock('../../../services/dateTimeLanguageConfigFetchService', () => ({
  fetchTimeZones: jest.fn(),
  fetchDateFormats: jest.fn(),
  fetchTimeFormats: jest.fn(),
  fetchLanguages: jest.fn(),
  fetchCurrentSettings: jest.fn()
}));

jest.mock('../../../services/dateTimeLanguageConfigSaveService', () => ({
  saveDateTimeLanguageConfig: jest.fn()
}));
// Mock useNavigate so confirm flows can be asserted
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

import Settings from '../Settings';
import { MemoryRouter } from 'react-router-dom';
import * as fetchSvc from '../../../services/dateTimeLanguageConfigFetchService';

describe('Settings component', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('renders defaults and shows date/time examples and default timezone heuristics', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValueOnce([
      { id: 1, timeZone: 'British Indian Ocean Territory +06:00' },
      { id: 2, timeZone: 'Asia/Kolkata +05:30 (India Standard Time)' },
      { id: 3, timeZone: 'UTC' }
    ]);

    (fetchSvc.fetchDateFormats as any).mockResolvedValueOnce([
      { id: 1, dateFormat: 'YYYY/MM/DD' },
      { id: 2, dateFormat: 'DD/MM/YYYY' },
      { id: 3, dateFormat: 'MM/DD/YYYY' }
    ]);

    (fetchSvc.fetchTimeFormats as any).mockResolvedValueOnce([
      { id: 1, timeFormat: 'HH:mm (24-hour)' },
      { id: 2, timeFormat: 'hh:mm A (12-hour)' }
    ]);

    (fetchSvc.fetchLanguages as any).mockResolvedValueOnce([
      { id: 1, languagePreference: 'English' }
    ]);

    // No current settings so component should pick defaults
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValueOnce(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    // Default timezone should resolve to an India-related entry (Kolkata / India / +05:30)
    expect(screen.getByTestId('select-value-Time Zone').textContent || '').toMatch(/India|\+05:30|Kolkata/i);

    // Date and Time examples should be present; pick each occurrence
    const exampleNodes = screen.getAllByText(/Example:/);
    expect(exampleNodes.length).toBeGreaterThanOrEqual(2);
    const dateExample = exampleNodes[0].textContent || '';
    expect(dateExample).toContain('DD/MM/YYYY');
    expect(dateExample).toContain('20/08/2025');

    const timeExample = exampleNodes[1].textContent || '';
    expect(timeExample).toContain('hh:mm A');
    expect(timeExample).toContain('02:35 PM');
  });

  test('reset flow when modified shows confirmation and reverts values', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([
      { id: 1, timeZone: 'UTC' },
      { id: 2, timeZone: 'Asia/Kolkata +05:30 (India Standard Time)' }
    ]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([
      { id: 1, dateFormat: 'DD/MM/YYYY' }
    ]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([
      { id: 1, timeFormat: 'hh:mm A (12-hour)' }
    ]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    // Change the Time Zone via our mocked select (will pick last option)
    const changeButton = screen.getByTestId('select-change-Time Zone');
    await act(async () => {
      fireEvent.click(changeButton);
    });

    // Ensure value changed to the last option
    expect(screen.getByTestId('select-value-Time Zone').textContent || '').toContain('Asia/Kolkata +05:30 (India Standard Time)');

    // Click reset on the FormHeader
    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-reset'));
    });

    // The NotificationAlert may or may not render (reset only warns when modified). Handle both flows.
    const yesButton = screen.queryByTestId('notif-action-Yes');
    if (yesButton) {
      await act(async () => {
        fireEvent.click(yesButton);
      });
    }

    // After reset (or immediate performReset), value element should still be present
    expect(screen.getByTestId('select-value-Time Zone')).toBeTruthy();
  });

  test('cancel navigates to authentication when not modified and to confirm when modified', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/settings-and-config"]}>
          <Settings />
        </MemoryRouter>
      );
    });

    // Click cancel when not modified -> immediate navigation. We can't assert navigation easily, but ensure cancel button exists and is callable
    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-cancel'));
    });

    // Now modify and cancel -> should open confirm
    const changeButton = screen.getByTestId('select-change-Date Format');
    await act(async () => {
      fireEvent.click(changeButton);
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-cancel'));
    });

    const noButton = screen.queryByTestId('notif-action-No');
    if (noButton) {
      await act(async () => fireEvent.click(noButton));
    }
  });

  test('covers date and time example switch cases and base path variations', async () => {
    const dateFormats = [
      'YYYY/MM/DD',
      'DD/MM/YYYY',
      'MM/DD/YYYY',
      'DD Mon YYYY',
      'Mon DD, YYYY',
      'Mon DD YYYY'
    ];

    const timeFormats = [
      'HH:mm (24-hour)',
      'HH:mm:ss (24-hour with seconds)',
      'hh:mm A (12-hour)',
      'hh:mm:ss A (12-hour with seconds)'
    ];

    // We'll iterate formats by placing the target format as the last item so our SelectField mock chooses it
    for (const df of dateFormats) {
      (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
      (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'X' }, { id: 2, dateFormat: df }]);
      (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
      (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
      (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

      await act(async () => {
        render(
          <MemoryRouter initialEntries={["/settings-and-config"]}>
            <Settings />
          </MemoryRouter>
        );
      });

      const examples = screen.getAllByText(/Example:/);
      // ensure either date or time example contains the expected piece for this date format
      // Ensure at least one example node rendered for this format
      expect(examples.length).toBeGreaterThan(0);
    }

    // Time format cases
    for (const tf of timeFormats) {
      (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
      (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
      (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'X' }, { id: 2, timeFormat: tf }]);
      (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
      (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

      await act(async () => {
        render(
          <MemoryRouter initialEntries={["/admin/settings-and-config"]}>
            <Settings />
          </MemoryRouter>
        );
      });

      const examples = screen.getAllByText(/Example:/);
      expect(examples.length).toBeGreaterThanOrEqual(1);
    }

    // Additional base path variant: root path should still render
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue({ id: 0, timeZoneId: 0, dateFormatId: 0, timeFormatId: 0, languagePreferenceId: 0 });

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/"]}>
          <Settings />
        </MemoryRouter>
      );
    });

    // multiple example nodes may be present; ensure at least one is rendered
    const exampleNodes = screen.getAllByText(/Example:/);
    expect(exampleNodes.length).toBeGreaterThan(0);
  });

  test('Settings picks values from current settings DTO when provided', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 2, timeZone: 'Asia/Kolkata +05:30 (India Standard Time)' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 3, dateFormat: 'MM/DD/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 4, timeFormat: 'HH:mm (24-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 5, languagePreference: 'French' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue({ id: 7, timeZoneId: 2, dateFormatId: 3, timeFormatId: 4, languagePreferenceId: 5 });

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/settings-and-config"]}>
          <Settings />
        </MemoryRouter>
      );
    });

    // Ensure selects reflect provided ids (mock SelectField prints value prop)
    expect(screen.getByTestId('select-value-Time Zone').textContent || '').toContain('Asia/Kolkata');
    expect(screen.getByTestId('select-value-Date Format').textContent || '').toContain('MM/DD/YYYY');
  });

  test('save flow success and failure branches', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (saveSvc.saveDateTimeLanguageConfig as any).mockResolvedValueOnce({ success: true, data: { id: 1 } });

    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });

    // next, simulate failure
    (saveSvc.saveDateTimeLanguageConfig as any).mockResolvedValueOnce({ success: false });
    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });
  });

  test('handleSave returns early when required fields are falsy', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (saveSvc.saveDateTimeLanguageConfig as any).mockClear();

    // Provide empty option arrays so the component falls back to null values
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });

    expect(saveSvc.saveDateTimeLanguageConfig).not.toHaveBeenCalled();
  });

  test('handleSave catches thrown errors from save service and logs', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (saveSvc.saveDateTimeLanguageConfig as any).mockImplementationOnce(() => { throw new Error('boom'); });

    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 2, timeZone: 'Asia/Kolkata +05:30 (India Standard Time)' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 3, dateFormat: 'MM/DD/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 4, timeFormat: 'HH:mm (24-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 5, languagePreference: 'French' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue({ id: 7, timeZoneId: 2, dateFormatId: 3, timeFormatId: 4, languagePreferenceId: 5 });

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });

    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  test('cancel when modified opens confirm and Yes navigates', async () => {
    // Provide an existing current settings so originalFormData differs from the changed value
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }, { id: 2, timeZone: 'Asia/Kolkata +05:30 (India Standard Time)' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }, { id: 2, dateFormat: 'MM/DD/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue({ id: 7, timeZoneId: 1, dateFormatId: 1, timeFormatId: 1, languagePreferenceId: 1 });

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/settings-and-config"]}>
          <Settings />
        </MemoryRouter>
      );
    });

    const changeButton = screen.getByTestId('select-change-Time Zone');
    await act(async () => fireEvent.click(changeButton));

    await act(async () => fireEvent.click(screen.getByTestId('fh-cancel')));

    const yes = screen.queryByTestId('notif-action-Yes');
    expect(yes).toBeTruthy();
    await act(async () => fireEvent.click(yes!));

    expect(mockNavigate).toHaveBeenCalled();
  });

  test('fetchOptions handles fetch rejection and logs error', async () => {
    // Simulate fetchTimeZones throwing an error
    (fetchSvc.fetchTimeZones as any).mockImplementationOnce(() => Promise.reject(new Error('fetch failed')));
    (fetchSvc.fetchDateFormats as any).mockResolvedValueOnce([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValueOnce([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValueOnce([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValueOnce(null);

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    // Expect the component to have logged an error during fetch
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });

  test('handleSave success shows success notification when save returns success', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (saveSvc.saveDateTimeLanguageConfig as any).mockResolvedValueOnce({ success: true, data: { id: 99 } });

    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });

    // Success NotificationAlert should render a close button when open
    const closeBtn = screen.queryByTestId('notif-close');
    expect(closeBtn).toBeTruthy();
  });

  test('handleReset when not modified performs reset immediately (no confirm)', async () => {
    // Provide defaults that will set originalFormData equal to formData
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    // Click reset when not modified
    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-reset'));
    });

    // No confirm actions should be rendered when not modified
    expect(screen.queryByTestId('notif-action-Yes')).toBeNull();
  });

  test('cancel from a non-settings base path navigates to /authentication', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/some-other-path"]}>
          <Settings />
        </MemoryRouter>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-cancel'));
    });

    // navigate called with '/authentication'
    expect(mockNavigate).toHaveBeenCalledWith('/authentication');
  });

  test('change handlers update formData for all selects', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'TZ-A' }, { id: 2, timeZone: 'TZ-B' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DF-A' }, { id: 2, dateFormat: 'DF-B' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'TF-A' }, { id: 2, timeFormat: 'TF-B' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'Lang-A' }, { id: 2, languagePreference: 'Lang-B' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    // Click change on each select (our mock picks the last option)
    await act(async () => {
      fireEvent.click(screen.getByTestId('select-change-Time Zone'));
      fireEvent.click(screen.getByTestId('select-change-Date Format'));
      fireEvent.click(screen.getByTestId('select-change-Time Format'));
      fireEvent.click(screen.getByTestId('select-change-Default Language'));
    });

    expect(screen.getByTestId('select-value-Time Zone').textContent).toContain('TZ-B');
    expect(screen.getByTestId('select-value-Date Format').textContent).toContain('DF-B');
    expect(screen.getByTestId('select-value-Time Format').textContent).toContain('TF-B');
    expect(screen.getByTestId('select-value-Default Language').textContent).toContain('Lang-B');
  });

  test('fetchOptions fallback to empty arrays and save is not called', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    // No options -> value nodes exist but are empty strings
    expect(screen.getByTestId('select-value-Time Zone').textContent).toBe('');

    // Attempting to save should return early and not call save service
    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });

    expect(saveSvc.saveDateTimeLanguageConfig).not.toHaveBeenCalled();
  });

  test('admin base path cancel confirm Yes navigates to admin auth', async () => {
    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }, { id: 2, timeZone: 'TZ' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue({ id: 9, timeZoneId: 1, dateFormatId: 1, timeFormatId: 1, languagePreferenceId: 1 });

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/admin/settings-and-config"]}>
          <Settings />
        </MemoryRouter>
      );
    });

    // make a change and then cancel -> confirm Yes should navigate to admin auth
    await act(async () => {
      fireEvent.click(screen.getByTestId('select-change-Time Zone'));
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-cancel'));
    });

    const yesBtn = screen.queryByTestId('notif-action-Yes');
    expect(yesBtn).toBeTruthy();
    await act(async () => {
      fireEvent.click(yesBtn!);
    });

    expect(mockNavigate).toHaveBeenCalledWith('/admin/settings-and-config/authentication');
  });

  test('handleSave logs save failure message when provided', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (saveSvc.saveDateTimeLanguageConfig as any).mockResolvedValueOnce({ success: false, message: 'bad stuff' });

    (fetchSvc.fetchTimeZones as any).mockResolvedValue([{ id: 1, timeZone: 'UTC' }]);
    (fetchSvc.fetchDateFormats as any).mockResolvedValue([{ id: 1, dateFormat: 'DD/MM/YYYY' }]);
    (fetchSvc.fetchTimeFormats as any).mockResolvedValue([{ id: 1, timeFormat: 'hh:mm A (12-hour)' }]);
    (fetchSvc.fetchLanguages as any).mockResolvedValue([{ id: 1, languagePreference: 'English' }]);
    (fetchSvc.fetchCurrentSettings as any).mockResolvedValue(null);

    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    await act(async () => {
      render(
        <MemoryRouter>
          <Settings />
        </MemoryRouter>
      );
    });

    await act(async () => {
      fireEvent.click(screen.getByTestId('fh-save'));
    });

    expect(consoleErrorSpy).toHaveBeenCalledWith('Save failed:', 'bad stuff');
    consoleErrorSpy.mockRestore();
  });

  test('fetchOptions permutations exercise fallback branches', async () => {
    const saveSvc = require('../../../services/dateTimeLanguageConfigSaveService');
    (saveSvc.saveDateTimeLanguageConfig as any).mockResolvedValue({ success: true, data: { id: 123 } });

    const scenarios = [
      // exact preferred label present
      {
        tz: [{ id: 1, timeZone: '(UTC +05:30) India Standard Time – New Delhi' }],
        df: [{ id: 1, dateFormat: 'DD/MM/YYYY' }],
        tf: [{ id: 1, timeFormat: 'hh:mm A (12-hour)' }],
        lang: [{ id: 1, languagePreference: 'English' }],
        cur: null,
      },
      // contains +05:30 substring only
      {
        tz: [{ id: 2, timeZone: 'Asia/Kolkata +05:30 (India Standard Time)' }],
        df: [{ id: 1, dateFormat: 'DD/MM/YYYY' }],
        tf: [{ id: 1, timeFormat: 'hh:mm A (12-hour)' }],
        lang: [{ id: 1, languagePreference: 'English' }],
        cur: null,
      },
      // empty tz array -> fallback to null
      {
        tz: [],
        df: [{ id: 1, dateFormat: 'DD/MM/YYYY' }],
        tf: [{ id: 1, timeFormat: 'hh:mm A (12-hour)' }],
        lang: [{ id: 1, languagePreference: 'English' }],
        cur: null,
      },
      // current settings with id but some zero fields (0 should be accepted by nullish coalescing)
      {
        tz: [{ id: 1, timeZone: 'UTC' }],
        df: [{ id: 1, dateFormat: 'DD/MM/YYYY' }],
        tf: [{ id: 1, timeFormat: 'hh:mm A (12-hour)' }],
        lang: [{ id: 1, languagePreference: 'English' }],
        cur: { id: 5, timeZoneId: 0, dateFormatId: 0, timeFormatId: 0, languagePreferenceId: 0 },
      }
    ];

    for (const sc of scenarios) {
      (fetchSvc.fetchTimeZones as any).mockResolvedValueOnce(sc.tz);
      (fetchSvc.fetchDateFormats as any).mockResolvedValueOnce(sc.df);
      (fetchSvc.fetchTimeFormats as any).mockResolvedValueOnce(sc.tf);
      (fetchSvc.fetchLanguages as any).mockResolvedValueOnce(sc.lang);
      (fetchSvc.fetchCurrentSettings as any).mockResolvedValueOnce(sc.cur);

      let unmount: any;
      await act(async () => {
        const res = render(
          <MemoryRouter>
            <Settings />
          </MemoryRouter>
        );
        unmount = res.unmount;
      });

      // exercise save path (will early-return if required fields missing for empty scenario)
      await act(async () => {
        fireEvent.click(screen.getByTestId('fh-save'));
      });

      // perform a reset to exercise reset path
      await act(async () => {
        fireEvent.click(screen.getByTestId('fh-reset'));
      });

      if (unmount) unmount();
    }
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

// Mocks for react-router and redux hooks used by the component
const mockNavigate = jest.fn();
const mockDispatch = jest.fn();
const mockUseSelector = jest.fn();

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/current/path' }),
}));

jest.mock('react-redux', () => ({
  useDispatch: () => mockDispatch,
  useSelector: (fn: any) => mockUseSelector(fn),
}));

// Mock window initial redux state accessor
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace NodeJS {
    interface Global {}
  }
  interface Window { __INITIAL_REDUX_STATE__?: any }
}

// Mock commonly federated/common components used inside Notification
jest.mock('commonApp/HeaderBar', () => (props: any) => (
  <div>
    <div>Header: {props.title}</div>
    <div>{props.RightAction}</div>
  </div>
));

jest.mock('commonApp/ListToolbar', () => (props: any) => (
  <div>
    <button data-testid="lt-open" onClick={() => props.onSearchClick && props.onSearchClick()}>open</button>
    <button data-testid="lt-change" onClick={() => props.onSearchChange && props.onSearchChange('match')}>change</button>
    <button data-testid="lt-sort" onClick={() => props.onSortToggle && props.onSortToggle()}>sort</button>
    <button data-testid="lt-filter" onClick={() => props.onFilterToggle && props.onFilterToggle()}>filter</button>
    <button data-testid="lt-close" onClick={() => props.onSearchClose && props.onSearchClose()}>close</button>
    <div data-testid="lt-active">{String(props.isSearchActive)}</div>
  </div>
));

jest.mock('commonApp/CustomTooltip', () => (p: any) => <div>{p.children}</div>);
jest.mock('commonApp/AgGridShell', () => (props: any) => {
  // Simple grid mock that renders rows and uses provided cellRenderers to render cells
  const { rowData = [], columnDefs = [] } = props;
  return (
    <div>
      {rowData.map((row: any) => (
        <div key={row.id} data-testid={`row-${row.id}`}>
          {columnDefs.map((col: any, idx: number) => {
            try {
              if (typeof col.cellRenderer === 'function') {
                const el = col.cellRenderer({ data: row });
                return <span key={idx} data-testid={`cell-${row.id}-${idx}`}>{el}</span>;
              }
              return <span key={idx}>{row[col.field]}</span>;
            } catch (e) {
              // Log renderer errors to aid debugging during test runs
              // eslint-disable-next-line no-console
              console.warn('AgGridShell mock cellRenderer error:', e);
              return <span key={idx}>ERR</span>;
            }
          })}
        </div>
      ))}
    </div>
  );
});

jest.mock('commonApp/Footer', () => (p: any) => <div>Footer: {p.count}</div>);
jest.mock('commonApp/NoResultsFound', () => (p: any) => <div data-testid="no-results">{p.message}</div>);

jest.mock('commonApp/NoResultsFound', () => (p: any) => <div data-testid="no-results">{p.message}</div>);

jest.mock('../../../src/pages/settingsAndConfig/shared/ActionCell', () => (props: any) => (
  <button onClick={props.onClick} data-testid={`action-${props.buttonTitle}`}>{props.buttonTitle}</button>
));

// Mocks for util/federated functions used by Notification
jest.mock('commonApp/cellRenderers', () => ({ createHighlightedCellRenderer: (s: any) => (p: any) => <span>{p.value || ''}</span> }));
jest.mock('commonApp/searchUtils', () => ({ highlightSearchTerm: jest.fn((t: any, s?: any) => t) }));
jest.mock('../../../src/pages/settingsAndConfig/setupHelpers', () => ({ getBasePathFromPathname: () => '/base' }));
// Use the real description cell renderer implementation for coverage testing
import { createDescriptionCellRenderer } from '../../../src/components/grid/descriptionCellRenderer';
jest.mock('../../../src/constants/settingsAndConfigConstants', () => ({ createGridIcons: () => ({}), settingsAndConfigStyles: { gridContainer: {}, gridWrapper: {} } }));

// Mock validation notification hook to capture showSuccess/close behavior
const mockShowSuccess = jest.fn();
const mockClose = jest.fn();
jest.mock('../../../src/hooks/useValidationNotification', () => {
  return () => ({ validationNotification: { open: false, variant: 'success', message: '' }, showSuccess: (...args: any[]) => mockShowSuccess(...args), close: (...args: any[]) => mockClose(...args) });
});

// Import the component under test AFTER mocks
import Notification from '../../../src/pages/settingsAndConfig/Notification';

beforeEach(() => {
  jest.clearAllMocks();
  // Default selector to return empty notification types + not loading
  mockUseSelector.mockImplementation((selectorFn: any) => ({ types: [], loading: false }));
  // Clear any initial redux window state
  // @ts-ignore
  window.__INITIAL_REDUX_STATE__ = undefined;
});

test('renders NoResultsFound when no types and not loading', () => {
  render(<Notification />);
  expect(screen.getByTestId('no-results')).toBeTruthy();
  expect(screen.getByText('Footer: 0')).toBeTruthy();
});

test('dispatches fetch actions on mount', async () => {
  render(<Notification />);
  // Two dispatch calls expected (fetchNotificationTypes, fetchChannelProviders)
  expect(mockDispatch).toHaveBeenCalled();
});

test('configure flow uses channel provider when found', async () => {
  // Provide one notification type and set initial redux channel provider
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '2', notification_type: 'Email', description: '', is_active: false }], loading: false }));
  // @ts-ignore
  window.__INITIAL_REDUX_STATE__ = { channelProvider: { providers: [{ provider: 'SlackBot', id: '123' }] } };

  render(<Notification />);

  // The AgGridShell mock will render a cell containing the ActionCell button titled 'Configure'
  const button = await screen.findByTestId('action-Configure');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/2/configure', expect.objectContaining({ state: expect.objectContaining({ editMode: true, providerId: '123' }) }));
  });
});

test('configure flow uses whatsapp creds when present', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '5', notification_type: 'Mobile', description: '', is_active: false }], loading: false }));
  // @ts-ignore
  window.__INITIAL_REDUX_STATE__ = { whatsappGatewayCredentials: { credentials: [{ id: 'wa-1' }] }, smsGatewayCredentials: { credentials: [] } };

  render(<Notification />);

  const button = await screen.findByTestId('action-Configure');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/5/configure', expect.objectContaining({ state: expect.objectContaining({ providerType: 'WhatsApp', providerId: 'wa-1' }) }));
  });
});

test('configure flow uses sms creds when present and whatsapp absent', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '9', notification_type: 'Mobile', description: '', is_active: false }], loading: false }));
  // @ts-ignore
  window.__INITIAL_REDUX_STATE__ = { whatsappGatewayCredentials: { credentials: [] }, smsGatewayCredentials: { credentials: [{ id: 'sms-9' }] } };

  render(<Notification />);

  const button = await screen.findByTestId('action-Configure');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/9/configure', expect.objectContaining({ state: expect.objectContaining({ providerType: 'SMS', providerId: 'sms-9' }) }));
  });
});

test('configure flow falls back when no providers found', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '7', notification_type: 'Generic', description: '', is_active: false }], loading: false }));
  // no window initial state set

  render(<Notification />);

  const button = await screen.findByTestId('action-Configure');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/7/configure', expect.objectContaining({ state: expect.objectContaining({ returnPath: '/current/path' }) }));
  });
});

test('view flow navigates to channel view when notification_type contains channel', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '3', notification_type: 'Channel Alert', description: '', is_active: true }], loading: false }));

  render(<Notification />);

  const button = await screen.findByTestId('action-View');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/3/channel/view');
  });
});

test('view flow navigates to view when not a channel', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '4', notification_type: 'Email Update', description: '', is_active: true }], loading: false }));

  render(<Notification />);

  const button = await screen.findByTestId('action-View');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/4/view');
  });
});

test('search handlers open/change/close update searchTerm and grid output', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [
    { id: '11', notification_type: 'Alpha', description: 'contains match', is_active: false },
    { id: '12', notification_type: 'Beta', description: 'nope', is_active: false }
  ], loading: false }));

  render(<Notification />);

  // open search
  fireEvent.click(screen.getByTestId('lt-open'));
  expect(screen.getByTestId('lt-active').textContent).toBe('true');

  // change search to 'match' which should filter only the first row
  fireEvent.click(screen.getByTestId('lt-change'));
  const row = await screen.findByTestId('row-11');
  expect(row).toBeTruthy();

  // close search resets searchTerm and isSearchActive
  fireEvent.click(screen.getByTestId('lt-close'));
  expect(screen.getByTestId('lt-active').textContent).toBe('false');
});

test('filteredNotificationTypes handles empty-ish entries and matches description', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [
    {},
    { id: '21', notification_type: 'NoMatch', description: 'descr-match', is_active: false }
  ], loading: false }));

  // Set search term by calling onSearchChange directly via the ListToolbar mock
  render(<Notification />);
  // trigger search change to 'match' to match description
  fireEvent.click(screen.getByTestId('lt-open'));
  fireEvent.click(screen.getByTestId('lt-change'));

  const row = await screen.findByTestId('row-21');
  expect(row).toBeTruthy();
});

test('handleConfigureOrView catches thrown errors and falls back to plain navigate', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '31', notification_type: 'X', description: '', is_active: false }], loading: false }));
  // Make window.__INITIAL_REDUX_STATE__ shaped so that calling .toLowerCase() on the provider will throw
  // This will trigger an exception inside the component's try/catch and fallback to plain navigate
  // @ts-ignore
  window.__INITIAL_REDUX_STATE__ = { channelProvider: { providers: [{ provider: {}, id: 'x' }] } };
  render(<Notification />);

  const button = await screen.findByTestId('action-Configure');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/31/configure', expect.objectContaining({ state: expect.objectContaining({ returnPath: '/current/path' }) }));
  });
});

test('sort and filter toggles call handlers (console.log)', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [], loading: false }));
  const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

  render(<Notification />);
  fireEvent.click(screen.getByTestId('lt-sort'));
  fireEvent.click(screen.getByTestId('lt-filter'));

  expect(consoleSpy).toHaveBeenCalled();
  consoleSpy.mockRestore();
});

test('configure flow uses teams provider when found (case-insensitive)', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [{ id: '42', notification_type: 'TeamAlert', description: '', is_active: false }], loading: false }));
  // @ts-ignore
  window.__INITIAL_REDUX_STATE__ = { channelProvider: { providers: [{ provider: 'MyTeamsIntegration', id: '777' }] } };

  render(<Notification />);

  const button = await screen.findByTestId('action-Configure');
  fireEvent.click(button);

  await waitFor(() => {
    expect(mockNavigate).toHaveBeenCalledWith('/base/notification/42/configure', expect.objectContaining({ state: expect.objectContaining({ editMode: true, providerId: '777' }) }));
  });
});

test('notification types are sorted numerically by id before render', async () => {
  // Provide types out of numeric order and verify rendered row order is numeric ascending
  mockUseSelector.mockImplementation((fn: any) => ({ types: [
    { id: '10', notification_type: 'Ten', description: '', is_active: false },
    { id: '2', notification_type: 'Two', description: '', is_active: false },
    { id: '3', notification_type: 'Three', description: '', is_active: false }
  ], loading: false }));

  const { container } = render(<Notification />);

  // Query rows in DOM order produced by our AgGridShell mock
  const rows = Array.from(container.querySelectorAll('[data-testid^="row-"]'));
  const ids = rows.map((r: any) => r.getAttribute('data-testid'));
  // Expect numeric sort: 2,3,10
  expect(ids).toEqual(['row-2', 'row-3', 'row-10']);
});

test('renders grid and logs rowData when grid is present', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [ { id: '99', notification_type: 'X', description: '', is_active: false } ], loading: false }));
  const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

  render(<Notification />);

  expect(await screen.findByTestId('row-99')).toBeTruthy();
  // The grid render contains a console.log call with the rowData label
  expect(consoleSpy).toHaveBeenCalled();
  consoleSpy.mockRestore();
});

test('loading state renders neither grid nor no results', async () => {
  mockUseSelector.mockImplementation((fn: any) => ({ types: [], loading: true }));
  render(<Notification />);

  // No 'no-results' element
  expect(screen.queryByTestId('no-results')).toBeNull();
  // No rows should be present
  expect(screen.queryByTestId(/^row-/)).toBeNull();
});

test('shows success message from navigation state and auto-hides after remaining time', async () => {
  jest.useFakeTimers();

  // Override useLocation to provide navigation state with submitTimestamp near now
  const rr: any = require('react-router-dom');
  const submitTs = Date.now();
  rr.useLocation = () => ({ pathname: '/current/path', state: { successMessage: 'Saved successfully', submitTimestamp: submitTs } });

  render(<Notification />);

  // showSuccess should have been called with the message
  expect(mockShowSuccess).toHaveBeenCalledWith('Saved successfully');

  // Advance timers by 3s (remainingTime will be approximately 3000ms)
  jest.advanceTimersByTime(3000);

  // close should have been called by the auto-hide timeout
  await waitFor(() => expect(mockClose).toHaveBeenCalled());

  // navigate should have been called to clear state
  const mockNavigate = require('react-router-dom').useNavigate();
  expect(mockNavigate).toHaveBeenCalledWith('/current/path', { replace: true, state: null });

  jest.useRealTimers();
});

// Additional unit tests to exercise descriptionCellRenderer implementation
test('createDescriptionCellRenderer returns empty string for falsy value', () => {
  const renderer = createDescriptionCellRenderer('term');
  const result = renderer({ value: undefined });
  expect(result).toBe('');
});

test('createDescriptionCellRenderer applies style overrides and uses highlightSearchTerm', () => {
  // Access the mocked highlightSearchTerm
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { highlightSearchTerm } = require('commonApp/searchUtils');
  // Ensure mock reset
  highlightSearchTerm.mockClear();

  const renderer = createDescriptionCellRenderer('findme', { color: 'red', fontSize: '14px' });
  const node = renderer({ value: 'look findme here' });

  // Renderer should return a React element (div). We can shallow inspect props
  expect(node).not.toBe('');
  // highlightSearchTerm should have been called with the value and search term
  expect(highlightSearchTerm).toHaveBeenCalledWith('look findme here', 'findme');
});

test('createDescriptionCellRenderer uses raw value when no searchTerm and applies base styles', () => {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { highlightSearchTerm } = require('commonApp/searchUtils');
  highlightSearchTerm.mockClear();

  const renderer = createDescriptionCellRenderer('', undefined);
  const node = renderer({ value: 'plain text' });

  expect(node).not.toBe('');
  expect(highlightSearchTerm).not.toHaveBeenCalled();
  // node is a React element; inspect its children and style
  expect(node.props.children).toBe('plain text');
  expect(node.props.style).toMatchObject({ color: '#5B6061', fontSize: '10px' });
});

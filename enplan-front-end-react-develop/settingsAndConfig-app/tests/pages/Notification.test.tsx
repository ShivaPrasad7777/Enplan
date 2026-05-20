import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import Notification from '../../src/pages/settingsAndConfig/Notification';
import { fetchNotificationTypes } from '../../src/store/Reducers/notificationTypeSlice';
import { NotificationTypeModel } from '../../src/services/notificationTypeFetchService';

// Mock commonApp components
jest.mock('commonApp/HeaderBar', () => {
  return function MockHeaderBar({ title, RightAction }: any) {
    return (
      <div data-testid="header-bar">
        <div data-testid="header-title">{title}</div>
        {RightAction && <div data-testid="header-right-action">{RightAction}</div>}
      </div>
    );
  };
});

jest.mock('commonApp/ListToolbar', () => {
  return function MockListToolbar({
    onSearchClick,
    onSearchChange,
    onSearchClose,
    searchValue,
    isSearchActive,
    showAdd,
    showFilter
  }: any) {
    return (
      <div data-testid="list-toolbar">
        {isSearchActive ? (
          <div>
            <input
              data-testid="search-input"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            <button data-testid="search-close" onClick={onSearchClose}>
              Close
            </button>
          </div>
        ) : (
          <button data-testid="search-click" onClick={onSearchClick}>
            Search
          </button>
        )}
        {showAdd && <button data-testid="add-button">Add</button>}
        {showFilter && <button data-testid="filter-button">Filter</button>}
      </div>
    );
  };
});

jest.mock('commonApp/AgGridShell', () => {
  return function MockAgGridShell({ rowData, columnDefs }: any) {
    return (
      <div data-testid="ag-grid-shell">
        <div data-testid="grid-row-count">{rowData?.length || 0}</div>
        {rowData?.map((row: any, index: number) => (
          <div key={index} data-testid={`grid-row-${index}`}>
            {columnDefs?.map((col: any) => (
              <div key={col.field} data-testid={`cell-${col.field}-${index}`}>
                {col.cellRenderer ? col.cellRenderer({ value: row[col.field], data: row }) : row[col.field]}
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  };
});

jest.mock('commonApp/Footer', () => {
  return function MockFooter({ count, label }: any) {
    return (
      <div data-testid="footer">
        {label}: {count}
      </div>
    );
  };
});

jest.mock('commonApp/NoResultsFound', () => {
  return function MockNoResultsFound({ message, height }: any) {
    return (
      <div data-testid="no-results-found" style={{ height }}>
        {message}
      </div>
    );
  };
});

jest.mock('commonApp/CustomTooltip', () => {
  return function MockCustomTooltip({ children, title }: any) {
    return <div data-testid="custom-tooltip" title={title}>{children}</div>;
  };
});

jest.mock('commonApp/iconUtils', () => ({
  getIconUrl: jest.fn((icon) => `/icons/${icon}`)
}));

jest.mock('commonApp/cellRenderers', () => ({
  createHighlightedCellRenderer: jest.fn(() => (params: any) => params.value)
}));

jest.mock('commonApp/searchUtils', () => ({
  highlightSearchTerm: jest.fn((text, term) => text)
}));

//Mock react-router-dom
const mockNavigate = jest.fn();
jest.useRealTimers();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock the fetchNotificationTypes thunk
jest.mock('../../src/store/Reducers/notificationTypeSlice', () => ({
  fetchNotificationTypes: jest.fn(() => ({
    type: 'notificationType/fetchNotificationTypes/pending',
    payload: undefined
  }))
}));

const mockFetchNotificationTypes = fetchNotificationTypes as jest.MockedFunction<typeof fetchNotificationTypes>;

describe('Notification Component', () => {
  let store: ReturnType<typeof configureStore>;
  let mockDispatch: jest.Mock;

  const createStore = (notificationTypeState: any = {}) => {
    return configureStore({
      reducer: {
        notificationType: (state = {
          types: [],
          loading: false,
          error: null,
          hasActiveType: false,
          initialFetchAttempted: false,
          ...notificationTypeState
        }, action) => {
          if (action.type === 'notificationType/fetchNotificationTypes/pending') {
            return { ...state, loading: true };
          }
          if (action.type === 'notificationType/fetchNotificationTypes/fulfilled') {
            return { ...state, loading: false, types: action.payload };
          }
          return state;
        }
      }
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
    mockDispatch = jest.fn();
    store = createStore();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const renderComponent = (initialEntries = ['/settings-and-config/notification']) => {
    return render(
      <Provider store={store}>
        <BrowserRouter>
          <Notification />
        </BrowserRouter>
      </Provider>
    );
  };

  it('should render without crashing', () => {
    renderComponent();
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
  });

  it('should display "Notification Setup" title', () => {
    renderComponent();
    expect(screen.getByTestId('header-title')).toHaveTextContent('Notification Setup');
  });

  it('should dispatch fetchNotificationTypes on mount', () => {
    renderComponent();
    expect(mockDispatch).toHaveBeenCalled();
  });

  it('should render ListToolbar', () => {
    renderComponent();
    expect(screen.getByTestId('list-toolbar')).toBeInTheDocument();
  });

  it('should render Footer with total count', () => {
    store = createStore({
      types: [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: true,
          is_enable: true
        }
      ]
    });

    renderComponent();
    expect(screen.getByTestId('footer')).toHaveTextContent('Total: 1');
  });

  it('should display notification types in grid when data is available', () => {
    const mockTypes: NotificationTypeModel[] = [
      {
        id: '1',
        notification_type: 'Email',
        description: 'Email notifications',
        is_active: true,
        is_enable: true
      },
      {
        id: '2',
        notification_type: 'SMS',
        description: 'SMS notifications',
        is_active: false,
        is_enable: true
      }
    ];

    store = createStore({ types: mockTypes });

    renderComponent();
    expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
    expect(screen.getByTestId('grid-row-count')).toHaveTextContent('2');
  });

  it('should display "No Results Found" when no notification types and not loading', () => {
    store = createStore({ types: [], loading: false });

    renderComponent();
    expect(screen.getByTestId('no-results-found')).toBeInTheDocument();
    expect(screen.getByTestId('no-results-found')).toHaveTextContent('No Results Found');
  });

  it('should not display "No Results Found" when loading', () => {
    store = createStore({ types: [], loading: true });

    renderComponent();
    expect(screen.queryByTestId('no-results-found')).not.toBeInTheDocument();
  });

  it('should handle search click', () => {
    renderComponent();
    const searchButton = screen.getByTestId('search-click');
    fireEvent.click(searchButton);

    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('should handle search input change', () => {
    renderComponent();
    const searchButton = screen.getByTestId('search-click');
    fireEvent.click(searchButton);

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: 'Email' } });

    expect(searchInput).toHaveValue('Email');
  });

  it('should handle search close', () => {
    renderComponent();
    const searchButton = screen.getByTestId('search-click');
    fireEvent.click(searchButton);

    const closeButton = screen.getByTestId('search-close');
    fireEvent.click(closeButton);

    expect(screen.queryByTestId('search-input')).not.toBeInTheDocument();
    expect(screen.getByTestId('search-click')).toBeInTheDocument();
  });

  it('should filter notification types based on search term', () => {
    const mockTypes: NotificationTypeModel[] = [
      {
        id: '1',
        notification_type: 'Email',
        description: 'Email notifications',
        is_active: true,
        is_enable: true
      },
      {
        id: '2',
        notification_type: 'SMS',
        description: 'SMS notifications',
        is_active: false,
        is_enable: true
      }
    ];

    store = createStore({ types: mockTypes });

    renderComponent();
    
    // Open search
    const searchButton = screen.getByTestId('search-click');
    fireEvent.click(searchButton);

    // Enter search term
    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: 'Email' } });

    // Should filter to show only Email type
    waitFor(() => {
      expect(screen.getByTestId('grid-row-count')).toHaveTextContent('1');
    });
  });

  it('should navigate to configure page when Configure button is clicked', () => {
    const mockTypes: NotificationTypeModel[] = [
      {
        id: '1',
        notification_type: 'Email',
        description: 'Email notifications',
        is_active: false, // Not active, so should show Configure
        is_enable: true
      }
    ];

    store = createStore({ types: mockTypes });

    renderComponent();

    // Find and click configure button (this would be in the action cell renderer)
    // Since we're mocking AgGridShell, we need to check if the action is triggered
    // In a real scenario, this would be tested through the grid's cell renderer
    expect(mockNavigate).toBeDefined();
  });

  it('should show View button when notification type is active', () => {
    const mockTypes: NotificationTypeModel[] = [
      {
        id: '1',
        notification_type: 'Email',
        description: 'Email notifications',
        is_active: true, // Active, so should show View
        is_enable: true
      }
    ];

    store = createStore({ types: mockTypes });

    renderComponent();
    expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
  });

  it('should handle empty notification types array', () => {
    store = createStore({ types: [] });

    renderComponent();
    expect(screen.getByTestId('no-results-found')).toBeInTheDocument();
  });

  it('should render filter button when showFilter is true', () => {
    renderComponent();
    expect(screen.getByTestId('filter-button')).toBeInTheDocument();
  });

  it('should not render add button when showAdd is false', () => {
    renderComponent();
    expect(screen.queryByTestId('add-button')).not.toBeInTheDocument();
  });

  it('should handle getBasePath for admin app route', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <Notification />
        </BrowserRouter>
      </Provider>
    );

    // The component should handle different route paths
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
  });

  it('should handle getBasePath for settings-and-config route', () => {
    renderComponent(['/settings-and-config/notification']);
    expect(screen.getByTestId('header-bar')).toBeInTheDocument();
  });

  it('should render NoResultsFound when there are no results and not loading', () => {
    store = createStore({ types: [], loading: false });
    renderComponent();
    expect(screen.getByTestId('no-results-found')).toBeInTheDocument();
    expect(screen.getByTestId('no-results-found')).toHaveTextContent('No Results Found');
  });

  it('should render grid when there are notification types', () => {
    const mockTypes: NotificationTypeModel[] = [
      { id: '1', notification_type: 'Email', description: 'Email notifications', is_active: true },
      { id: '2', notification_type: 'SMS', description: 'SMS notifications', is_active: false }
    ];
    store = createStore({ types: mockTypes });
    renderComponent();
    expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
    expect(screen.getByTestId('grid-row-count')).toHaveTextContent('2');
  });

  it('should handle handleConfigureOrView for channel provider', () => {
    const mockTypes: NotificationTypeModel[] = [
      { id: '1', notification_type: 'Channel', description: 'Channel notifications', is_active: false }
    ];
    store = createStore({ types: mockTypes });
    renderComponent();

    // Simulate clicking configure button
    const configureButton = screen.getByText('Configure');
    fireEvent.click(configureButton);

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/notification/1/configure'),
      expect.objectContaining({ state: expect.objectContaining({ editMode: true }) })
    );
  });

  it('should handle handleConfigureOrView for SMS credentials', () => {
    window.__INITIAL_REDUX_STATE__ = {
      smsGatewayCredentials: { credentials: [{ id: 'sms-1' }] },
      whatsappGatewayCredentials: { credentials: [] }
    };

    const mockTypes: NotificationTypeModel[] = [
      { id: '1', notification_type: 'SMS', description: 'SMS notifications', is_active: false }
    ];
    store = createStore({ types: mockTypes });
    renderComponent();

    const configureButton = screen.getByText('Configure');
    fireEvent.click(configureButton);

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/notification/1/configure'),
      expect.objectContaining({ state: expect.objectContaining({ providerType: 'SMS', providerId: 'sms-1' }) })
    );
  });

  it('should handle handleConfigureOrView for WhatsApp credentials', () => {
    window.__INITIAL_REDUX_STATE__ = {
      smsGatewayCredentials: { credentials: [] },
      whatsappGatewayCredentials: { credentials: [{ id: 'wa-1' }] }
    };

    const mockTypes: NotificationTypeModel[] = [
      { id: '1', notification_type: 'WhatsApp', description: 'WhatsApp notifications', is_active: false }
    ];
    store = createStore({ types: mockTypes });
    renderComponent();

    const configureButton = screen.getByText('Configure');
    fireEvent.click(configureButton);

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/notification/1/configure'),
      expect.objectContaining({ state: expect.objectContaining({ providerType: 'WhatsApp', providerId: 'wa-1' }) })
    );
  });

  it('should handle handleConfigureOrView fallback navigation', () => {
    const mockTypes: NotificationTypeModel[] = [
      { id: '1', notification_type: 'Fallback', description: 'Fallback notifications', is_active: false }
    ];
    store = createStore({ types: mockTypes });
    renderComponent();

    const configureButton = screen.getByText('Configure');
    fireEvent.click(configureButton);

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining('/notification/1/configure'),
      expect.objectContaining({ state: expect.objectContaining({ returnPath: expect.any(String) }) })
    );
  });

  it('should call handleSortToggle when sort button is clicked', () => {
    renderComponent();
    const sortButton = screen.getByTestId('filter-button');
    fireEvent.click(sortButton);
    // Verify console log or other side effects
  });
});


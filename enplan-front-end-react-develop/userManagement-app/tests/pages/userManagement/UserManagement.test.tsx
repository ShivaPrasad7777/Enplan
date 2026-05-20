import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import UserManagement from '../../../src/pages/userManagement/UserManagement';

// Keep a mock navigate to assert navigation calls
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useLocation: () => ({ pathname: '/user-management', search: '', hash: '', state: null, key: 'default' })
}));

// Mock child route components used by UserManagement
jest.mock('../../../src/pages/userManagement/WelcomePage', () => () => <div data-testid="welcome-page-mock">Welcome</div>);
jest.mock('../../../src/pages/userManagement/UserList', () => () => <div data-testid="user-list-mock">UserList</div>);
jest.mock('../../../src/pages/userManagement/UserCreateForm', () => () => <div data-testid="user-create-form-mock">Create</div>);
jest.mock('../../../src/pages/userManagement/UserEditForm', () => () => <div data-testid="user-edit-form-mock">Edit</div>);
jest.mock('../../../src/pages/userManagement/UserViewPage', () => () => <div data-testid="user-view-mock">View</div>);
jest.mock('../../../src/pages/userManagement/RoleForm', () => () => <div data-testid="role-form-mock">Role</div>);
jest.mock('../../../src/pages/userManagement/GroupCreateForm', () => () => <div data-testid="group-create-form-mock">Group</div>);
jest.mock('commonApp/CircularLoader', () => () => <div data-testid="circular-loader">Loading</div>);

// Helper to create store always containing users, roles and groups slices
const createStore = (overrides: { users?: any; roles?: any; groups?: any } = {}) => {
  const defaultUsers = { hasUsers: false, loading: false, users: [], initialFetchAttempted: false };
  const defaultRoles = { roles: [], loading: false, initialFetchAttempted: false, hasRoles: false };
  const defaultGroups = { groups: [], loading: false, initialFetchAttempted: false };

  return configureStore({
    reducer: {
      users: (state = { ...defaultUsers, ...(overrides.users || {}) }) => state,
      roles: (state = { ...defaultRoles, ...(overrides.roles || {}) }) => state,
      groups: (state = { ...defaultGroups, ...(overrides.groups || {}) }) => state
    }
  });
};

describe('UserManagement component - targeted coverage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderWithStore = (store: any) => render(
    <Provider store={store}>
      <BrowserRouter>
        <UserManagement />
      </BrowserRouter>
    </Provider>
  );

  it('shows initial loader on index route when waiting for fetches and no users', () => {
    const store = createStore({ users: { hasUsers: false, loading: true, initialFetchAttempted: false }, roles: { loading: false, initialFetchAttempted: false } });
    renderWithStore(store);
    expect(screen.getByTestId('circular-loader')).toBeInTheDocument();
  });

  it('renders WelcomePage directly when both fetches complete and no users and no roles', () => {
    const store = createStore({ users: { hasUsers: false, loading: false, initialFetchAttempted: true }, roles: { hasRoles: false, loading: false, initialFetchAttempted: true } });
    renderWithStore(store);
    expect(screen.getByTestId('welcome-page-mock')).toBeInTheDocument();
  });

  it('navigates to roles list when both fetches complete and roles exist but no users', () => {
    const store = createStore({ users: { hasUsers: false, loading: false, initialFetchAttempted: true }, roles: { hasRoles: true, loading: false, initialFetchAttempted: true, roles: [{ id: 1 }] } });
    renderWithStore(store);
    expect(mockNavigate).toHaveBeenCalledWith('/user-management/roles', { replace: true });
  });

  it('stays on index route and renders UserList when users exist', () => {
    const store = createStore({ users: { hasUsers: true, loading: false, initialFetchAttempted: true, users: [{ id: 1 }] }, roles: { initialFetchAttempted: true } });
    renderWithStore(store);
    expect(screen.getByTestId('user-list-mock')).toBeInTheDocument();
  });

  it('uses admin base path when pathname contains /admin and navigates accordingly', () => {
    // override useLocation mock to return admin path for this single call
    jest.spyOn(require('react-router-dom'), 'useLocation').mockReturnValueOnce({ pathname: '/admin/user-management', search: '', hash: '', state: null, key: 'admin' });
    const store = createStore({ users: { hasUsers: false, loading: false, initialFetchAttempted: true }, roles: { hasRoles: false, loading: false, initialFetchAttempted: true } });
    renderWithStore(store);
    expect(mockNavigate).toHaveBeenCalledWith('/admin/user-management/welcome', { replace: true });
  });

  it('dispatches fetchUsers/fetchRoles/fetchGroups when initialFetchAttempted flags are false', () => {
    const mockDispatch = jest.fn();

    const store = createStore({ users: { initialFetchAttempted: false, loading: false }, roles: { initialFetchAttempted: false }, groups: { initialFetchAttempted: false, loading: false } });
    // Ensure the hook will receive our mocked dispatch via Provider
    // Override store.dispatch directly
    // @ts-ignore
    store.dispatch = mockDispatch;

    renderWithStore(store);
    // Component triggers dispatches for missing initial fetch attempts
    expect(mockDispatch).toHaveBeenCalled();
  });

  it('returns null (no UI) when shouldNavigateToRolesList is true (prevents flash) and still triggers navigation', () => {
    // ensure location is the non-admin index path for this test
    jest.spyOn(require('react-router-dom'), 'useLocation').mockReturnValueOnce({ pathname: '/user-management', search: '', hash: '', state: null, key: 'default' });
    const store = createStore({ users: { hasUsers: false, loading: false, initialFetchAttempted: true }, roles: { hasRoles: true, loading: false, initialFetchAttempted: true } });
    const { container } = render(
      <Provider store={store}>
        <BrowserRouter>
          <UserManagement />
        </BrowserRouter>
      </Provider>
    );
    // When shouldNavigateToRolesList, the component returns null (no children)
    expect(container.firstChild).toBeNull();
    // Navigation should also have been triggered to the non-admin roles path
    expect(mockNavigate).toHaveBeenCalledWith('/user-management/roles', { replace: true });
  });

  it('logs render state to console (covering debug log)', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const store = createStore({ users: { hasUsers: true, loading: false, initialFetchAttempted: true, users: [{ id: 1 }] }, roles: { initialFetchAttempted: true } });
    renderWithStore(store);
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('does not navigate again when hasNavigatedRef is already true (effect early return)', () => {
    mockNavigate.mockClear();
    const store = createStore({ users: { hasUsers: false, loading: false, initialFetchAttempted: true }, roles: { hasRoles: false, loading: false, initialFetchAttempted: true } });
    const { rerender } = render(
      <Provider store={store}>
        <BrowserRouter>
          <UserManagement />
        </BrowserRouter>
      </Provider>
    );
    // First render should trigger navigation
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    mockNavigate.mockClear();

    // Rerender same state — effect should early return and not navigate again
    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <UserManagement />
        </BrowserRouter>
      </Provider>
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('resets navigation flag when route changes and allows navigation again', () => {
    const locSpy = jest.spyOn(require('react-router-dom'), 'useLocation');
    // initial index route - will navigate
    locSpy.mockReturnValueOnce({ pathname: '/user-management', search: '', hash: '', state: null, key: 'first' });
    const store = createStore({ users: { hasUsers: false, loading: false, initialFetchAttempted: true }, roles: { hasRoles: false, loading: false, initialFetchAttempted: true } });
    const { rerender } = render(
      <Provider store={store}>
        <BrowserRouter>
          <UserManagement />
        </BrowserRouter>
      </Provider>
    );
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    mockNavigate.mockClear();

    // change to non-index route — resets flag
    locSpy.mockReturnValueOnce({ pathname: '/user-management/create', search: '', hash: '', state: null, key: 'second' });
    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <UserManagement />
        </BrowserRouter>
      </Provider>
    );
    // then change back to index route — should navigate again
    locSpy.mockReturnValueOnce({ pathname: '/user-management', search: '', hash: '', state: null, key: 'third' });
    rerender(
      <Provider store={store}>
        <BrowserRouter>
          <UserManagement />
        </BrowserRouter>
      </Provider>
    );
    expect(mockNavigate).toHaveBeenCalled();
    locSpy.mockRestore();
  });
});

export {};

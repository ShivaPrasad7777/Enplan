// Reset modules so we can mock modules before they are required
jest.resetModules();

let mockUseParams = () => ({});
const navigateMock = jest.fn();

let mockUsers: any[] = [];

jest.mock('react-redux', () => {
  const actual = jest.requireActual('react-redux');
  return {
    ...actual,
    useSelector: (fn: any) => fn({ users: { users: mockUsers } }),
    useDispatch: () => jest.fn()
  };
});

// Keep useMemo deterministic (not a hook) so the component can be executed in tests
const actualReact = jest.requireActual('react');
jest.mock('react', () => ({ ...actualReact, useMemo: (fn: any) => fn() }));

const React = require('react');
const { render, screen, fireEvent } = require('@testing-library/react');
const { Provider } = require('react-redux');
const { configureStore } = require('@reduxjs/toolkit');

jest.mock('react-router-dom', () => {
  const actual = jest.requireActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
    useParams: () => mockUseParams(),
    useLocation: () => ({ pathname: window.location.pathname, search: '', hash: '', state: null, key: 'default' })
  };
});

const UserViewPage = require('../../../src/pages/userManagement/UserViewPage').default;

// Mock the heavy child component `UserViewPanel` so we can trigger the callbacks
jest.mock('../../../src/components/userView/UserViewPanel', () => (props: any) => {
  const { selectedUser, onClose, onEdit, onCancel } = props;
  return (
    <div>
      <div data-testid="uvp-selected">{selectedUser ? String(selectedUser.id) : 'null'}</div>
      <button data-testid="uvp-close" onClick={() => onClose && onClose()} />
      <button data-testid="uvp-cancel" onClick={() => onCancel && onCancel()} />
      <button data-testid="uvp-edit" onClick={() => onEdit && onEdit(selectedUser?.id ?? undefined, 2)} />
      <button data-testid="uvp-edit-no-tab" onClick={() => onEdit && onEdit(selectedUser?.id ?? undefined)} />
    </div>
  );
});

const createStore = (users: any[] = []) => {
  mockUsers = users;
  return configureStore({
    reducer: {
      users: (state = { users, hasUsers: users.length > 0, loading: false, initialFetchAttempted: true }) => state
    }
  });
};

describe('UserViewPage', () => {
  beforeEach(() => {
    // clear the shared navigate mock and reset params provider
    navigateMock.mockClear();
    mockUseParams = () => ({});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders selected user when id param matches', () => {
    mockUseParams = () => ({ id: '42' });
    const store = createStore([{ id: 42, firstname: 'A' }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    expect(screen.getByTestId('uvp-selected').textContent).toBe('42');
  });

  it('renders null when no id param provided', () => {
    mockUseParams = () => ({});
    const store = createStore([{ id: 1 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    expect(screen.getByTestId('uvp-selected').textContent).toBe('null');
  });

  it('renders null when id param provided but user not found', () => {
    mockUseParams = () => ({ id: '99' });
    const store = createStore([{ id: 1 }, { id: 2 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    expect(screen.getByTestId('uvp-selected').textContent).toBe('null');
  });

  it('handleEdit navigates to edit page without tab query when tabIndex not provided (non-admin)', () => {
    window.history.pushState({}, '', '/user-management/view/5');
    mockUseParams = () => ({ id: '5' });
    const store = createStore([{ id: 5 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    fireEvent.click(screen.getByTestId('uvp-edit-no-tab'));
    expect(navigateMock).toHaveBeenCalledWith('/user-management/edit/5');
  });

  it('handleEdit navigates to admin edit page without tab when tabIndex not provided (admin)', () => {
    window.history.pushState({}, '', '/admin/user-management/view/7');
    mockUseParams = () => ({ id: '7' });
    const store = createStore([{ id: 7 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    fireEvent.click(screen.getByTestId('uvp-edit-no-tab'));
    expect(navigateMock).toHaveBeenCalledWith('/admin/user-management/edit/7');
  });

  it('handleClose navigates to non-admin base path', () => {
    // ensure location is non-admin
    window.history.pushState({}, '', '/user-management/view/1');
    mockUseParams = () => ({ id: '1' });
    const store = createStore([{ id: 1 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    fireEvent.click(screen.getByTestId('uvp-close'));
    expect(navigateMock).toHaveBeenCalledWith('/user-management');
  });

  it('handleEdit navigates to edit page with tab query (non-admin)', () => {
    window.history.pushState({}, '', '/user-management/view/5');
    mockUseParams = () => ({ id: '5' });
    const store = createStore([{ id: 5 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    fireEvent.click(screen.getByTestId('uvp-edit'));
    expect(navigateMock).toHaveBeenCalledWith('/user-management/edit/5?tab=2');
  });

  it('handleClose and handleEdit use admin base path when pathname includes /admin', () => {
    // set admin path
    window.history.pushState({}, '', '/admin/user-management/view/9');
    mockUseParams = () => ({ id: '9' });
    const store = createStore([{ id: 9 }]);
    render(
      <Provider store={store}>
        <UserViewPage />
      </Provider>
    );

    fireEvent.click(screen.getByTestId('uvp-cancel'));
    expect(navigateMock).toHaveBeenCalledWith('/admin/user-management');

    fireEvent.click(screen.getByTestId('uvp-edit'));
    expect(navigateMock).toHaveBeenCalledWith('/admin/user-management/edit/9?tab=2');
  });
});

export {};

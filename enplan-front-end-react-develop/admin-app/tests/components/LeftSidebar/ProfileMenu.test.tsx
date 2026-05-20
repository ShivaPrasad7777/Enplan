import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProfileMenu from '../../../../admin-app/src/components/LeftSidebar/ProfileMenu';

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('ProfileMenu component', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('does not render menu items when anchorEl is null (closed)', () => {
    const onClose = jest.fn();
    render(<ProfileMenu anchorEl={null} onClose={onClose} />);

    // Menu should be closed so Sign Out should not be present
    expect(screen.queryByText('Sign Out')).toBeNull();
  });

  it('renders open when anchorEl provided and clicking Sign Out clears sessionStorage, closes and navigates', async () => {
    const onClose = jest.fn();

    // Replace sessionStorage with a mock wrapper so we can spy on clear()
    const originalStorage = window.sessionStorage;
    const mockStorage: Storage = Object.create(originalStorage);
    mockStorage.clear = jest.fn(() => originalStorage.clear());
    Object.defineProperty(window, 'sessionStorage', { value: mockStorage, configurable: true });
    const anchor = document.createElement('div');
    document.body.appendChild(anchor);

    render(<ProfileMenu anchorEl={anchor} onClose={onClose} />);

    // Menu items render in a portal; wait for the menu item to appear
    const menuItem = await waitFor(() => screen.getByText('Sign Out'));

    fireEvent.click(menuItem);

    expect((window.sessionStorage.clear as jest.Mock).mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(onClose).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
    // restore original storage
    Object.defineProperty(window, 'sessionStorage', { value: originalStorage, configurable: true });
  });

  it('handles sessionStorage.clear throwing (error path) and still closes and navigates', async () => {
    const onClose = jest.fn();


    // Force sessionStorage.clear to throw to exercise catch block by replacing storage
    const originalStorage = window.sessionStorage;
    const mockStorage: Storage = Object.create(originalStorage);
    mockStorage.clear = jest.fn(() => { throw new Error('no storage'); });
    Object.defineProperty(window, 'sessionStorage', { value: mockStorage, configurable: true });

    const anchor = document.createElement('div');
    document.body.appendChild(anchor);

    render(<ProfileMenu anchorEl={anchor} onClose={onClose} />);

    const menuItem = await waitFor(() => screen.getByText('Sign Out'));

    fireEvent.click(menuItem);

    // Even if clear throws, onClose and navigate should still be called
    expect(onClose).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/login');

    // restore original storage implementation
    Object.defineProperty(window, 'sessionStorage', { value: originalStorage, configurable: true });
  });

  it('clicking Sign Out calls event.stopPropagation and triggers close/navigate', async () => {
    const onClose = jest.fn();

    // spy on Event.stopPropagation to ensure it's called
    const stopSpy = jest.spyOn(Event.prototype, 'stopPropagation');

    // Replace sessionStorage with a mock wrapper so we can spy on clear()
    const originalStorage = window.sessionStorage;
    const mockStorage: Storage = Object.create(originalStorage);
    mockStorage.clear = jest.fn(() => originalStorage.clear());
    Object.defineProperty(window, 'sessionStorage', { value: mockStorage, configurable: true });

    const anchor = document.createElement('div');
    document.body.appendChild(anchor);

    render(<ProfileMenu anchorEl={anchor} onClose={onClose} />);

    const menuItem = await waitFor(() => screen.getByText('Sign Out'));

    fireEvent.click(menuItem);

    expect(stopSpy).toHaveBeenCalled();
    expect((window.sessionStorage.clear as jest.Mock).mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(onClose).toHaveBeenCalled();
    // restore
    stopSpy.mockRestore();
    Object.defineProperty(window, 'sessionStorage', { value: originalStorage, configurable: true });
  });
});

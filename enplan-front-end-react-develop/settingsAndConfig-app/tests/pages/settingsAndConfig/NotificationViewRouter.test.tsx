import React from 'react';
import { render, waitFor } from '@testing-library/react';

// Live mocks that tests will reconfigure per-case
let mockLocation: any = { pathname: '/notification/1/view' };
let mockParams: any = { notificationTypeId: '1' };
let globalMockState: any = { notificationType: { types: [] } };

jest.mock('react-router-dom', () => ({
  useParams: () => mockParams,
  useLocation: () => mockLocation,
  // Render a visible Navigate so tests can assert "to" and "state"
  Navigate: ({ to, replace, state }: any) => (
    <div data-testid="navigate-to" data-to={to} data-replace={replace ? 'true' : 'false'} data-state={JSON.stringify(state)}>{to}</div>
  )
}));

jest.mock('react-redux', () => ({
  useSelector: (fn: any) => (typeof fn === 'function' ? fn(globalMockState) : globalMockState)
}));

// Simplified child components for assertable outputs
jest.mock('../../../src/pages/settingsAndConfig/EmailIntegrationsView', () => () => <div data-testid="email-view">EmailView</div>);
jest.mock('../../../src/pages/settingsAndConfig/MobileNotificationsView', () => () => <div data-testid="mobile-view">MobileView</div>);
jest.mock('../../../src/pages/settingsAndConfig/ChannelIntegrationsView', () => () => <div data-testid="channel-view">ChannelView</div>);

import NotificationViewRouter from '../../../src/pages/settingsAndConfig/NotificationViewRouter';

describe('NotificationViewRouter', () => {
  beforeEach(() => {
    jest.resetModules();
    // reasonable defaults
    mockLocation = { pathname: '/notification/1/view' };
    mockParams = { notificationTypeId: '1' };
    globalMockState = { notificationType: { types: [] } };
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders EmailIntegrationsView when notification type not found (default)', async () => {
    // types empty -> not found
    globalMockState.notificationType = { types: [{ id: 2, notification_type: 'Mobile' }] };
    mockParams.notificationTypeId = '1';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => expect(getByTestId('email-view')).toBeTruthy());
  });

  it('renders MobileNotificationsView for mobile/sms/whatsapp names (case-insensitive)', async () => {
    globalMockState.notificationType = { types: [{ id: '2', notification_type: 'SMS Alert' }] };
    mockParams.notificationTypeId = '2';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => expect(getByTestId('mobile-view')).toBeTruthy());
  });

  it('renders ChannelIntegrationsView for channel/slack/teams names', async () => {
    globalMockState.notificationType = { types: [{ id: '3', notification_type: 'Slack Channel' }] };
    mockParams.notificationTypeId = '3';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => expect(getByTestId('channel-view')).toBeTruthy());
  });

  it('redirects system notifications to configure with admin basePath', async () => {
    globalMockState.notificationType = { types: [{ id: '4', notification_type: 'System Notification' }] };
    mockParams.notificationTypeId = '4';
    mockLocation.pathname = '/admin/settings-and-config/notification/4/view';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => {
      const nav = getByTestId('navigate-to');
      expect(nav.getAttribute('data-to')).toBe('/admin/settings-and-config/notification/4/configure');
      expect(nav.getAttribute('data-replace')).toBe('true');
      expect(nav.getAttribute('data-state')).toBe(JSON.stringify({ editMode: true }));
    });
  });

  it('redirects system notifications to configure with settings-and-config basePath', async () => {
    globalMockState.notificationType = { types: [{ id: '5', notification_type: 'system' }] };
    mockParams.notificationTypeId = '5';
    mockLocation.pathname = '/settings-and-config/notification/5/view';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => {
      const nav = getByTestId('navigate-to');
      expect(nav.getAttribute('data-to')).toBe('/settings-and-config/notification/5/configure');
    });
  });

  it('redirects system notifications to configure with no basePath (fallback)', async () => {
    globalMockState.notificationType = { types: [{ id: '6', notification_type: 'SYSTEM ALERT' }] };
    mockParams.notificationTypeId = '6';
    mockLocation.pathname = '/some/other/path/notification/6/view';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => {
      const nav = getByTestId('navigate-to');
      expect(nav.getAttribute('data-to')).toBe('/notification/6/configure');
    });
  });

  it('handles notification_type undefined gracefully and falls back to email view', async () => {
    // notification_type missing
    globalMockState.notificationType = { types: [{ id: '7', /* notification_type intentionally undefined */ }] } as any;
    mockParams.notificationTypeId = '7';

    const { getByTestId } = render(<NotificationViewRouter />);
    await waitFor(() => expect(getByTestId('email-view')).toBeTruthy());
  });
});

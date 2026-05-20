import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
// Mock react-redux and react-router-dom hooks to control behavior
jest.mock('react-redux', () => ({ ...(jest.requireActual('react-redux') as any), useSelector: jest.fn() }));
jest.mock('react-router-dom', () => ({ ...(jest.requireActual('react-router-dom') as any), useParams: jest.fn(), useLocation: jest.fn() }));

import * as reactRedux from 'react-redux';
import * as router from 'react-router-dom';

// Keep a single test file covering all branches of NotificationConfigureRouter
// Override React.lazy in this test to return deterministic mock components
const ReactTest = jest.requireActual('react');
ReactTest.lazy = (importFn: Function) => {
  const text = importFn.toString();
  if (text.includes('SetupSMTP')) return () => <div data-testid="setup-smtp">SMTP</div>;
  if (text.includes('SetupChannelIntegration')) return () => <div data-testid="setup-channel">CHANNEL</div>;
  if (text.includes('SetupMobileNotification')) return () => <div data-testid="setup-mobile">MOBILE</div>;
  if (text.includes('ConfigureSystemNotification')) return () => <div data-testid="configure-system">SYSTEM</div>;
  return () => <div data-testid="mocked-lazy-component">MOCK</div>;
};

// Ensure the module system uses our modified React.lazy for imports
jest.doMock('react', () => ({ ...(jest.requireActual('react') as any), lazy: ReactTest.lazy }));

const useSelectorMock = reactRedux.useSelector as jest.MockedFunction<any>;
const useParamsMock = router.useParams as jest.MockedFunction<any>;
const useLocationMock = router.useLocation as jest.MockedFunction<any>;

describe('NotificationConfigureRouter', () => {
  const NotificationConfigureRouter = require('../../../src/pages/settingsAndConfig/NotificationConfigureRouter').default;

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders channel integration when type contains channel by id match', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: '2' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 2, notification_type: 'Email Channel' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-channel')).toBeInTheDocument();
  });

  it('falls back to channel when id not found but name contains channel', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: 'notfound' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 99, notification_type: 'Some Channel Type' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-channel')).toBeInTheDocument();
  });

  it('renders system config when type contains system', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: '100' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 100, notification_type: 'System Notification' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('configure-system')).toBeInTheDocument();
  });

  it('renders mobile when providerType present in location state', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: '1' });
    useLocationMock.mockReturnValue({ state: { providerType: 'twilio' }, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 1, notification_type: 'SMTP' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-mobile')).toBeInTheDocument();
  });

  it('renders mobile when type contains sms or whatsapp (case insensitive)', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: '5' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 5, notification_type: 'WhatsApp Provider' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-mobile')).toBeInTheDocument();
  });

  it('defaults to SMTP when no other matches', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: '10' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 10, notification_type: 'Some Other' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-smtp')).toBeInTheDocument();
  });

  it('handles missing notificationTypeId gracefully and defaults to SMTP', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: undefined });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 1, notification_type: 'channel fallback' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-smtp')).toBeInTheDocument();
  });

  it('is case insensitive when matching by name', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: 'SysTem' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 55, notification_type: 'system notification' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('configure-system')).toBeInTheDocument();
  });

  it('handles entries with undefined notification_type without throwing and still matches channel fallback', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: 'notpresent' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    // First entry has undefined notification_type (exercises the || '' branch), second matches channel
    useSelectorMock.mockReturnValue({ types: [ { id: 1 }, { id: 2, notification_type: 'Some Channel' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-channel')).toBeInTheDocument();
  });

  it('when numeric id is provided but not found, skips name search and falls back to channel', async () => {
    useParamsMock.mockReturnValue({ notificationTypeId: '999' });
    useLocationMock.mockReturnValue({ state: undefined, pathname: '/dummy' });
    useSelectorMock.mockReturnValue({ types: [ { id: 2, notification_type: 'Channel Only' } ] });

    render(<NotificationConfigureRouter />);
    expect(await screen.findByTestId('setup-channel')).toBeInTheDocument();
  });
});

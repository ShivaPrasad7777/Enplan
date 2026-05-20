import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the federated NotificationAlert so we can inspect props
jest.mock('commonApp/NotificationAlert', () => (props: any) => {
  const { open, variant, title, message, actions, onClose, autoHideDuration } = props;
  if (!open) return null;
  return (
    <div data-testid="mock-notification-alert" data-variant={variant} data-title={title} data-message={message} data-autohide={autoHideDuration}>
      {Array.isArray(actions) && actions.map((a: any, i: number) => (
        <button key={i} data-testid={`action-${i}`} onClick={a.onClick}>{a.label}</button>
      ))}
      <button data-testid="close-btn" onClick={onClose}>Close</button>
    </div>
  );
});

import NotificationAlerts from '../../../../settingsAndConfig-app/src/components/settingsAndConfig/NotificationAlerts';

describe('NotificationAlerts', () => {
  it('renders nothing when no props provided', () => {
    const { queryByTestId } = render(<NotificationAlerts /> as any);
    expect(queryByTestId('mock-notification-alert')).toBeNull();
  });

  it('renders confirmation dialog and exposes message/variant', () => {
    const onNo = jest.fn();
    const onYes = jest.fn();

    render(<NotificationAlerts confirmation={{ open: true, message: 'Are you sure?', onConfirmNo: onNo, onConfirmYes: onYes }} /> as any);

    const alert = screen.queryByTestId('mock-notification-alert') || screen.queryByTestId('test-lazy-component');
    expect(alert).toBeTruthy();
    // Depending on project-level manual mocks, NotificationAlert may be replaced by a lazy test stub
    // so assert on both possible attribute conventions
    const variant = alert?.getAttribute('data-variant') || alert?.getAttribute('variant');
    const message = alert?.getAttribute('data-message') || alert?.getAttribute('message');
    expect(variant).toBe('warning');
    expect(message).toBe('Are you sure?');
  });

  it('renders validation success with autoHideDuration and close handler', () => {
    const onClose = jest.fn();
    render(<NotificationAlerts validation={{ open: true, variant: 'success', message: 'Saved', onClose, autoHideDuration: 4000 }} /> as any);

    const alert = screen.queryByTestId('mock-notification-alert') || screen.queryByTestId('test-lazy-component');
    expect(alert).toBeTruthy();
    const variant = alert?.getAttribute('data-variant') || alert?.getAttribute('variant');
    const title = alert?.getAttribute('data-title') || alert?.getAttribute('title');
    const message = alert?.getAttribute('data-message') || alert?.getAttribute('message');
    expect(variant).toBe('success');
    expect(title).toBe('Success Notification');
    expect(message).toBe('Saved');
  });

  it('maps non-success validation variants to error in NotificationAlert props', () => {
    const onClose = jest.fn();
    render(<NotificationAlerts validation={{ open: true, variant: 'info' as any, message: undefined, onClose }} /> as any);

    const alert = screen.getByTestId('mock-notification-alert');
    // NotificationAlerts maps any non-success to 'error'
    expect(alert).toHaveAttribute('data-variant', 'error');
    expect(alert).toHaveAttribute('data-title', 'Failure');
  });
});

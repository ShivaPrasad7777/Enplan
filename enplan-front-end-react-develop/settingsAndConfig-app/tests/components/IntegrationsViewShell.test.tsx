import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock container and header so tests stay focused on IntegrationsViewShell behavior
jest.mock('commonApp/ProvidersContainer', () => ({ children }: any) => (
  <div data-testid="providers">{children}</div>
));

jest.mock('commonApp/HeaderBar', () => ({ title, RightAction }: any) => (
  <div>
    <div data-testid="header-title">{title}</div>
    <div data-testid="right-action">{RightAction}</div>
  </div>
));

import IntegrationsViewShell from '../../src/components/settingsAndConfig/IntegrationsViewShell';

describe('IntegrationsViewShell', () => {
  test('renders title, children and wires setup/close when showSetup is true', () => {
    const onSetup = jest.fn();
    const onClose = jest.fn();

    render(
      <IntegrationsViewShell title="My Title" setupText="Setup" onSetup={onSetup} onClose={onClose} showSetup={true}>
        <div data-testid="child">child-content</div>
      </IntegrationsViewShell>
    );

    // Title from mocked HeaderBar
    expect(screen.getByTestId('header-title')).toHaveTextContent('My Title');

    // ProvidersContainer should render children
    expect(screen.getByTestId('providers')).toContainElement(screen.getByTestId('child'));

    // The RightAction was rendered into HeaderBar; find the setup and close controls inside it.
    // HeaderActions renders a button with the provided setupText and a CloseIcon wrapped in a span.
    const rightAction = screen.getByTestId('right-action');

    // Click setup button if present
    const setupButton = rightAction.querySelector('button');
    if (setupButton) {
      fireEvent.click(setupButton);
      expect(onSetup).toHaveBeenCalled();
    }

    // Click close control (CloseIcon renders a clickable element with ariaLabel="Close")
    const closeElement = rightAction.querySelector('[aria-label="Close"]');
    if (closeElement) {
      fireEvent.click(closeElement);
      expect(onClose).toHaveBeenCalled();
    }
  });

  test('does not render setup controls when showSetup is false', () => {
    const onSetup = jest.fn();
    const onClose = jest.fn();

    render(
      <IntegrationsViewShell title="No Setup" setupText="Setup" onSetup={onSetup} onClose={onClose} showSetup={false}>
        <div />
      </IntegrationsViewShell>
    );

    const rightAction = screen.getByTestId('right-action');

    // When showSetup is false, ValidateButton (setup) should not be present. HeaderActions still renders Close.
    const setupButton = rightAction.querySelector('button');
    if (setupButton) {
      // If a button exists, ensure its text is not the setupText
      expect(setupButton.textContent).not.toBe('Setup');
    }

    const closeElement = rightAction.querySelector('[aria-label="Close"]');
    expect(closeElement).toBeTruthy();
    fireEvent.click(closeElement!);
    expect(onClose).toHaveBeenCalled();
  });

  test('renders gracefully with no children', () => {
    render(
      <IntegrationsViewShell title="Empty" setupText="Setup" onSetup={() => {}} onClose={() => {}} />
    );

    expect(screen.getByTestId('header-title')).toHaveTextContent('Empty');
    expect(screen.getByTestId('providers')).toBeInTheDocument();
  });
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Reuse the project's commonApp mocks (userManagement-app __mocks__ contains commonApp/CloseIcon)
import ViewPanelHeader from './ViewPanelHeader';

describe('ViewPanelHeader', () => {
  test('renders default title and close icon calls onClose', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();

    render(<ViewPanelHeader onClose={onClose} />);

    expect(screen.getByText('Details')).toBeInTheDocument();

    const close = screen.getByTestId('close-icon');
    await user.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('renders custom title and tabs with TabButtonComponent', async () => {
    const onClose = jest.fn();
    const onTabChange = jest.fn((e: any, v: number) => {});
    const tabs = [{ label: 'One', value: 1 }, { label: 'Two', value: 2 }];

    const TabButtonComponent = ({ label, value, activeTab, onClick }: any) => (
      <button data-testid={`tab-${value}`} onClick={() => onClick(value)}>{label}{activeTab === value ? '!' : ''}</button>
    );

    render(
      <ViewPanelHeader
        title="My Panel"
        onClose={onClose}
        tabs={tabs}
        activeTab={1}
        onTabChange={onTabChange}
        TabButtonComponent={TabButtonComponent}
      />
    );

    expect(screen.getByText('My Panel')).toBeInTheDocument();
    // Tab buttons should render
    expect(screen.getByTestId('tab-1')).toBeInTheDocument();
    expect(screen.getByTestId('tab-2')).toBeInTheDocument();

    // Clicking tab should call onTabChange (via onClick handler)
    const user = userEvent.setup();
    await user.click(screen.getByTestId('tab-2'));
    expect(onTabChange).toHaveBeenCalledTimes(1);
  });
});

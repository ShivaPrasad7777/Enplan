import React from 'react';
import { render, screen } from '@testing-library/react';

// Mock MasterGroupPage (must be before importing CalendarPage) to avoid
// pulling in large app internals and to ensure we can assert the prop.
jest.mock('../../src/pages/master/MasterGroupPage', () => ({
  __esModule: true,
  default: (props: any) => (
    React.createElement(React.Fragment, null,
      React.createElement('h5', null, 'Calendar Master'),
      React.createElement('p', null, 'Manage calendar masters here.'),
      React.createElement('div', { 'data-testid': 'master-group-name' }, props?.groupName ?? '')
    )
  ),
}));

import CalendarPage from '../../src/pages/master/CalendarPage';

describe('CalendarPage', () => {
  test('renders title and description', () => {
    render(<CalendarPage />);

    const heading = screen.getByRole('heading', { level: 5, name: /Calendar Master/i });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent('Calendar Master');

    const desc = screen.getByText(/Manage calendar masters here\./i);
    expect(desc).toBeInTheDocument();
  });

  test('uses semantic h5 element for heading', () => {
    render(<CalendarPage />);
    const heading = screen.getByRole('heading', { level: 5 });
    expect(heading.tagName).toBe('H5');
  });

  test('passes the correct groupName prop to MasterGroupPage', () => {
    render(<CalendarPage />);
    const mgp = screen.getByTestId('master-group-name');
    expect(mgp).toBeInTheDocument();
    expect(mgp).toHaveTextContent('Calendar');
  });

  test('matches snapshot and unmounts cleanly', () => {
    const { container, unmount } = render(<CalendarPage />);
    expect(container.firstChild).toMatchSnapshot();
    unmount();
    expect(container.innerHTML).toBe('');
  });
});

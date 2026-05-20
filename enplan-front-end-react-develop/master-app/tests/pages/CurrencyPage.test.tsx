import React from 'react';
import { render, screen } from '@testing-library/react';

jest.mock('../../src/pages/master/MasterGroupPage', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ groupName }: { groupName: string }) => (
      React.createElement('div', { 'data-testid': 'master-group' }, `Group: ${groupName}`)
    ),
  };
});

import CurrencyPage from '../../src/pages/master/CurrencyPage';

describe('CurrencyPage', () => {
  test('renders MasterGroupPage with groupName Currency', () => {
    render(<CurrencyPage />);
    const el = screen.getByTestId('master-group');
    expect(el).toBeInTheDocument();
    expect(el).toHaveTextContent('Group: Currency');
  });

  test('matches snapshot', () => {
    const { container } = render(<CurrencyPage />);
    expect(container).toMatchSnapshot();
  });

  test('is a React functional component (exported as default)', () => {
    expect(typeof CurrencyPage).toBe('function');
  });
});

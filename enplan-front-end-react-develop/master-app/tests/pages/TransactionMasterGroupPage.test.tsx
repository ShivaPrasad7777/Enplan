import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock the MasterGroupPage so we can assert it was invoked with the
// expected `groupName` prop without rendering the full implementation.
jest.mock('../../src/pages/master/MasterGroupPage', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) => {
      try {
        (globalThis as any).__lastMasterGroupProps = props;
      } catch (e) {
        console.error('Error marking coverage:', e);
        // ignore assignment failures in some environments
      }
      return <div data-testid="mastergroup-mock">Group:{props.groupName}</div>;
    }
  };
});

import TransactionMasterGroupPage from '../../src/pages/master/TransactionMasterGroupPage';

describe('TransactionMasterGroupPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete (globalThis as any).__lastMasterGroupProps;
  });

  it('renders MasterGroupPage with groupName Transaction', () => {
    render(
      <MemoryRouter>
        <TransactionMasterGroupPage />
      </MemoryRouter>
    );

    const el = screen.getByTestId('mastergroup-mock');
    expect(el).toBeInTheDocument();
    expect(el).toHaveTextContent('Group:Transaction');

    // Ensure the mocked component received the expected prop
    expect((globalThis as any).__lastMasterGroupProps).toBeDefined();
    expect((globalThis as any).__lastMasterGroupProps.groupName).toBe('Transaction');
  });
});

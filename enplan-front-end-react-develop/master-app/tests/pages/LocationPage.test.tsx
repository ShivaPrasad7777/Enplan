import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import LocationPage from '../../src/pages/master/LocationPage';

// Mock MasterGroupPage so we can assert the prop and deterministic output
jest.mock('../../src/pages/master/MasterGroupPage', () => {
  return ({ groupName }: { groupName: string }) => (
    <div>
      <h1>{groupName} Master</h1>
      <p>Manage location masters here.</p>
      <span data-testid="groupName">{groupName}</span>
    </div>
  );
});

describe('LocationPage', () => {
  const renderWithTheme = (ui: React.ReactElement) =>
    render(<ThemeProvider theme={createTheme()}>{ui}</ThemeProvider>);

  it('renders heading and description', () => {
    renderWithTheme(<LocationPage />);

    expect(screen.getByText('Location Master')).toBeInTheDocument();
    expect(screen.getByText('Manage location masters here.')).toBeInTheDocument();
  });

  it('passes groupName prop to MasterGroupPage', () => {
    renderWithTheme(<LocationPage />);
    expect(screen.getByTestId('groupName').textContent).toBe('Location');
  });

  it('is a functional component (default export)', () => {
    expect(typeof LocationPage).toBe('function');
  });

  it('matches snapshot', () => {
    const { container } = renderWithTheme(<LocationPage />);
    expect(container.firstChild).toMatchSnapshot();
  });
});

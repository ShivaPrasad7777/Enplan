import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

jest.mock('commonApp/SelectField', () => ({
  __esModule: true,
  default: (props: any) => React.createElement('div', { 'data-testid': `select-${props.label}` }, props.label),
}));

import SizePage from '../../src/pages/master/SizePage';

describe('SizePage', () => {
  test('renders toolbar and no-results when no masters', () => {
    render(
      <MemoryRouter>
        <SizePage />
      </MemoryRouter>
    );

    expect(screen.getByText('List Toolbar Mock')).toBeInTheDocument();
    expect(screen.getByText('No Results Found')).toBeInTheDocument();
  });

  test('renders container Box as a div element', () => {
    const { container } = render(
      <MemoryRouter>
        <SizePage />
      </MemoryRouter>
    );
    const box = container.querySelector('div');
    expect(box).toBeTruthy();
  });

  test('matches snapshot', () => {
    const { asFragment } = render(
      <MemoryRouter>
        <SizePage />
      </MemoryRouter>
    );
    expect(asFragment()).toMatchSnapshot();
  });
});

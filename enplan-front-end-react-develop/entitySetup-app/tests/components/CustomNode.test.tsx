import React from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';

// Mock external dependencies used by CustomNode
jest.mock('../../src/utils/graphUtils', () => ({
  getEntityColors: jest.fn((entityType: string) => {
    if (entityType?.toLowerCase().includes('rollup')) {
      return { border: '#4285F4', title: '#4285F4' };
    }
    if (entityType?.toLowerCase().includes('planning')) {
      return { border: '#8E44AD', title: '#8E44AD' };
    }
    return { border: '#666666', title: '#666666' };
  })
}));

// Mock the shared Abbreviation component to simplify DOM assertions
jest.mock('commonApp/components/common/Abbreviation', () => ({
  __esModule: true,
  default: ({ text }: any) => <span data-testid="abbr">{text}</span>
}));

// Mock reactflow Handle + Position
jest.mock('reactflow', () => ({
  Handle: ({ type }: any) => <div data-testid={`handle-${type}`} />, 
  Position: { Left: 'left', Right: 'right' }
}), { virtual: true });

import CustomNode from '../../src/components/CustomNode';

const theme = createTheme();
const renderWithProviders = (ui: React.ReactElement) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('CustomNode component', () => {
  afterEach(() => jest.clearAllMocks());

  test('renders display name via Abbreviation and shows abbreviation icon', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'Alpha Beta', entityType: 'Planning' }} />);
    // Abbreviation component is mocked to render the text
    expect(screen.getByTestId('abbr')).toHaveTextContent('Alpha Beta');
    // getAbbreviation should render two-letter icon 'AB'
    expect(screen.getByText('AB')).toBeInTheDocument();
  });

  test('single-word displayName generates two-letter abbreviation', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'Alpha', entityType: 'Planning' }} />);
    expect(screen.getByText('AL')).toBeInTheDocument();
  });

  test('empty or missing displayName falls back to EN', () => {
    const { unmount } = renderWithProviders(<CustomNode data={{ displayName: '', entityType: 'Planning' }} />);
    expect(screen.getByText('EN')).toBeInTheDocument();
    unmount();

    renderWithProviders(<CustomNode data={{ /* displayName undefined */ entityType: 'Planning' } as any} />);
    expect(screen.getAllByText('EN').length).toBeGreaterThanOrEqual(1);
  });

  test('rollup entity shows count badge when count > 0 and formatting adds leading zero', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'R', entityType: 'Rollup', totalDescendantsCount: 3 }} />);
    // badge text should be '03' (use regex to match text nodes that include comments/whitespace)
    expect(screen.getByText(/03/)).toBeInTheDocument();
  });

  test('rollup entity with count 0 shows empty badge text', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'R', entityType: 'Rollup', totalDescendantsCount: 0 }} />);
    // no '00' rendered
    expect(screen.queryByText('00')).not.toBeInTheDocument();
  });

  test('non-rollup (planning) entity shows planning indicator (no count)', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'P', entityType: 'Planning', totalDescendantsCount: 5 }} />);
    // Planning entities do not render the rollup count text
    expect(screen.queryByText(/0\d/)).not.toBeInTheDocument();
  });

  test('formatting for counts >= 10 does not prepend zero', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'X', entityType: 'Rollup', totalDescendantsCount: 15 }} />);
    // Component does not prepend a leading 0 for counts >= 10, expect '15'
    expect(screen.getByText(/15/)).toBeInTheDocument();
  });

  test('renders reactflow handles (source and target)', () => {
    renderWithProviders(<CustomNode data={{ displayName: 'H', entityType: 'Planning' }} />);
    expect(screen.getByTestId('handle-target')).toBeInTheDocument();
    expect(screen.getByTestId('handle-source')).toBeInTheDocument();
  });
});

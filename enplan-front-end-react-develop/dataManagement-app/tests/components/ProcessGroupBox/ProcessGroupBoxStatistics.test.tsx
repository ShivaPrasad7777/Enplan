import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProcessGroupBoxStatistics } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxStatistics';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxUtils', () => ({
  StatRow: ({ label, value }: any) => <div data-testid={`stat-${label}`}>{label}: {value}</div>,
}));

describe('ProcessGroupBoxStatistics', () => {
  const defaultProps = {
    isProcessor: true,
    queued: '100',
    input: '200',
    read: '150',
    written: '180',
    output: '190',
    taskTime: '50ms',
  };

  it('should render all statistics for processor', () => {
    render(<ProcessGroupBoxStatistics {...defaultProps} />);

    expect(screen.getByTestId('stat-Queued')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Input')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Read')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Written')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Output')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Task Time')).toBeInTheDocument();
  });

  it('should render statistics for process group', () => {
    render(<ProcessGroupBoxStatistics {...defaultProps} isProcessor={false} />);

    expect(screen.getByTestId('stat-Queued')).toBeInTheDocument();
    expect(screen.getByTestId('stat-In:')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Read/Write:')).toBeInTheDocument();
    expect(screen.getByTestId('stat-Out:')).toBeInTheDocument();
  });

  it('should display correct values for processor', () => {
    render(<ProcessGroupBoxStatistics {...defaultProps} />);

    expect(screen.getByText(/In: 200/)).toBeInTheDocument();
    expect(screen.getByText(/Read\/Write:/)).toBeInTheDocument();
  });

  it('should display correct values for process group', () => {
    render(<ProcessGroupBoxStatistics {...defaultProps} isProcessor={false} />);

    expect(screen.getByText(/Queued: 100/)).toBeInTheDocument();
    expect(screen.getByText(/In:/)).toBeInTheDocument();
  });
});

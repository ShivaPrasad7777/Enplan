import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConnectionBox from '../../../src/components/ConnectionBox/ConnectionBox';

describe('ConnectionBox', () => {
  const defaultProps = {
    sourcePosition: { x: 100, y: 100 },
    targetPosition: { x: 200, y: 200 },
    relationship: 'success',
    queued: '10 (1024 bytes)',
  };

  it('should render connection box with relationship and queued values', () => {
    render(<ConnectionBox {...defaultProps} />);
    expect(screen.getByText(/Name/i)).toBeInTheDocument();
    expect(screen.getByText('success')).toBeInTheDocument();
    expect(screen.getByText(/Queued/i)).toBeInTheDocument();
    expect(screen.getByText('10 (1024 bytes)')).toBeInTheDocument();
  });

  it('should use default queued value when not provided', () => {
    const { queued, ...props } = defaultProps;
    render(<ConnectionBox {...props} />);
    expect(screen.getByText('0 (0 bytes)')).toBeInTheDocument();
  });

  it('should calculate midpoint position correctly', () => {
    const { container } = render(<ConnectionBox {...defaultProps} />);
    const box = container.querySelector('div') as HTMLElement;
    expect(box).toHaveStyle({ left: '150px' }); // (100 + 200) / 2
    expect(box).toHaveStyle({ top: '150px' }); // (100 + 200) / 2
  });

  it('should have correct styling', () => {
    const { container } = render(<ConnectionBox {...defaultProps} />);
    const box = container.querySelector('div') as HTMLElement;
    expect(box).toHaveStyle({ position: 'absolute' });
    expect(box).toHaveStyle({ transform: 'translate(-50%, -50%)' });
    expect(box).toHaveStyle({ backgroundColor: '#ffffff' });
    expect(box).toHaveStyle({ zIndex: '1000' });
  });

  it('should display custom queued value', () => {
    render(<ConnectionBox {...defaultProps} queued="50 (5120 bytes)" />);
    expect(screen.getByText('50 (5120 bytes)')).toBeInTheDocument();
  });

  it('should calculate midpoint for different positions', () => {
    const { container } = render(
      <ConnectionBox
        sourcePosition={{ x: 0, y: 0 }}
        targetPosition={{ x: 400, y: 300 }}
        relationship="failure"
      />
    );
    const box = container.querySelector('div') as HTMLElement;
    expect(box).toHaveStyle({ left: '200px' }); // (0 + 400) / 2
    expect(box).toHaveStyle({ top: '150px' }); // (0 + 300) / 2
  });
});


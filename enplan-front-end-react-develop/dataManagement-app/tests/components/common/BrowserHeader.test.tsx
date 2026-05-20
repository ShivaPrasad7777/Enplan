import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrowserHeader from '../../../src/components/common/BrowserHeader';

jest.mock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: (props) => {
    return React.createElement('div', { 'data-testid': 'custom-tooltip', title: props.title }, props.children);
  }
}), { virtual: true });

describe('BrowserHeader', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render title', () => {
    render(<BrowserHeader title="Test Title" onClose={mockOnClose} />);
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('should call onClose when close button is clicked', () => {
    render(<BrowserHeader title="Test Title" onClose={mockOnClose} />);
    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should use custom className when provided', () => {
    const { container } = render(
      <BrowserHeader title="Test" onClose={mockOnClose} className="custom-header" />
    );
    expect(container.querySelector('.custom-header')).toBeInTheDocument();
  });

  it('should use default className when not provided', () => {
    const { container } = render(
      <BrowserHeader title="Test" onClose={mockOnClose} />
    );
    expect(container.querySelector('.browser__header')).toBeInTheDocument();
  });

  it('should use custom closeButtonClassName when provided', () => {
    const { container } = render(
      <BrowserHeader
        title="Test"
        onClose={mockOnClose}
        closeButtonClassName="custom-close"
      />
    );
    expect(container.querySelector('.custom-close')).toBeInTheDocument();
  });
});

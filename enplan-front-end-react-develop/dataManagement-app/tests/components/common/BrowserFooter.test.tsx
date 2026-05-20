import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrowserFooter from '../../../src/components/common/BrowserFooter';

describe('BrowserFooter', () => {
  const mockOnClose = jest.fn();
  const mockOnAdd = jest.fn();
  const defaultProps = {
    onClose: mockOnClose,
    onAdd: mockOnAdd,
    isAddDisabled: false,
    cancelButtonClassName: 'cancel-btn',
    addButtonClassName: 'add-btn',
    footerClassName: 'footer',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render Cancel and Add buttons', () => {
    render(<BrowserFooter {...defaultProps} />);
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByText('Add')).toBeInTheDocument();
  });

  it('should call onClose when Cancel button is clicked', () => {
    render(<BrowserFooter {...defaultProps} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should call onAdd when Add button is clicked', () => {
    render(<BrowserFooter {...defaultProps} />);
    fireEvent.click(screen.getByText('Add'));
    expect(mockOnAdd).toHaveBeenCalledTimes(1);
  });

  it('should disable Add button when isAddDisabled is true', () => {
    render(<BrowserFooter {...defaultProps} isAddDisabled={true} />);
    const addButton = screen.getByText('Add');
    expect(addButton).toBeDisabled();
  });

  it('should enable Add button when isAddDisabled is false', () => {
    render(<BrowserFooter {...defaultProps} isAddDisabled={false} />);
    const addButton = screen.getByText('Add');
    expect(addButton).not.toBeDisabled();
  });

  it('should apply correct class names', () => {
    const { container } = render(<BrowserFooter {...defaultProps} />);
    expect(container.querySelector('.footer')).toBeInTheDocument();
    expect(container.querySelector('.cancel-btn')).toBeInTheDocument();
    expect(container.querySelector('.add-btn')).toBeInTheDocument();
  });
});

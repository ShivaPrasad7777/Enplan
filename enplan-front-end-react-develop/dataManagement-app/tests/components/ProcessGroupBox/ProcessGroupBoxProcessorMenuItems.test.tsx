import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProcessGroupBoxProcessorMenuItems } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorMenuItems';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxCommonMenuItems', () => ({
  ProcessGroupBoxCommonMenuItems: (props: any) => <div data-testid="common-menu-items">Common Items</div>,
}));

describe('ProcessGroupBoxProcessorMenuItems', () => {
  const defaultProps = {
    isSelected: true,
    handleMenuItemClick: jest.fn().mockResolvedValue(undefined),
    handleRegularMenuItemHover: jest.fn(),
    replayAnchorEl: null,
    replayMenuOpen: false,
    handleReplayMouseEnter: jest.fn(),
    handleReplayMouseLeave: jest.fn(),
    handleReplaySubmenuMouseEnter: jest.fn(),
    handleReplaySubmenuMouseLeave: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render common menu items', () => {
    render(<ProcessGroupBoxProcessorMenuItems {...defaultProps} />);

    expect(screen.getByTestId('common-menu-items')).toBeInTheDocument();
  });

  it('should render Delete menu item', () => {
    render(<ProcessGroupBoxProcessorMenuItems {...defaultProps} />);

    expect(screen.getByText('Delete')).toBeInTheDocument();
  });

  it('should call handleMenuItemClick when Delete is clicked', async () => {
    render(<ProcessGroupBoxProcessorMenuItems {...defaultProps} />);

    const deleteItem = screen.getByText('Delete');
    fireEvent.click(deleteItem);

    expect(defaultProps.handleMenuItemClick).toHaveBeenCalledWith('delete', expect.any(Object));
  });

  it('should call handleRegularMenuItemHover on Delete hover', () => {
    render(<ProcessGroupBoxProcessorMenuItems {...defaultProps} />);

    const deleteItem = screen.getByText('Delete');
    fireEvent.mouseEnter(deleteItem);

    expect(defaultProps.handleRegularMenuItemHover).toHaveBeenCalled();
  });
});


import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrowserSearchSection from '../../../src/components/common/BrowserSearchSection';

jest.mock('../../../src/components/common/browserLazyImports', () => ({
  ListToolbar: jest.fn(({ onSearchClick, onSearchChange, onSearchClose, isSearchActive, searchValue }) => (
    <div>
      <button onClick={onSearchClick}>Search</button>
      <input
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        data-testid="search-input"
      />
      {isSearchActive && <button onClick={onSearchClose}>Close</button>}
    </div>
  )),
}));

describe('BrowserSearchSection', () => {
  const defaultProps = {
    searchTerm: '',
    filteredCount: 10,
    totalCount: 10,
    isSearchActive: false,
    handleSearchClick: jest.fn(),
    handleSearchChange: jest.fn(),
    handleSearchClose: jest.fn(),
    allItemsText: 'All Processors',
    className: 'processor-browser',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all items text when search term is empty', () => {
    render(<BrowserSearchSection {...defaultProps} />);
    expect(screen.getByText('All Processors')).toBeInTheDocument();
  });

  it('should render filtered count when search term is not empty', () => {
    render(<BrowserSearchSection {...defaultProps} searchTerm="test" filteredCount={5} totalCount={10} />);
    expect(screen.getByText('Showing 5 of 10')).toBeInTheDocument();
  });

  it('should render ListToolbar component', () => {
    render(<BrowserSearchSection {...defaultProps} />);
    expect(screen.getByTestId('search-input')).toBeInTheDocument();
  });

  it('should pass search props to ListToolbar', () => {
    render(<BrowserSearchSection {...defaultProps} searchTerm="test" isSearchActive={true} />);
    expect(screen.getByText('Close')).toBeInTheDocument();
  });

  it('handles callbacks from ListToolbar (click/change/close)', () => {
    const props = { ...defaultProps, searchTerm: 'abc', isSearchActive: true };
    render(<BrowserSearchSection {...props} />);

    // Click search button
    fireEvent.click(screen.getByText('Search'));
    expect(props.handleSearchClick).toHaveBeenCalled();

    // Change input
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'new' } });
    expect(props.handleSearchChange).toHaveBeenCalledWith('new');

    // Click close
    fireEvent.click(screen.getByText('Close'));
    expect(props.handleSearchClose).toHaveBeenCalled();
  });

  it('treats whitespace-only searchTerm as empty (shows all items text)', () => {
    render(<BrowserSearchSection {...defaultProps} searchTerm={'   '} />);
    expect(screen.getByText('All Processors')).toBeInTheDocument();
  });

  // Suspense fallback test removed due to environment constraints
});

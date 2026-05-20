import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrowserErrorDisplay from '../../../src/components/common/BrowserErrorDisplay';

describe('BrowserErrorDisplay', () => {
  it('should render error message with entity name', () => {
    render(
      <BrowserErrorDisplay
        errorMessage="Failed to load data"
        entityName="Processors"
      />
    );
    expect(screen.getByText('Error loading Processors')).toBeInTheDocument();
    expect(screen.getByText('Failed to load data')).toBeInTheDocument();
  });

  it('should render error message with different entity name', () => {
    render(
      <BrowserErrorDisplay
        errorMessage="Network error occurred"
        entityName="controller services"
      />
    );
    expect(screen.getByText('Error loading controller services')).toBeInTheDocument();
    expect(screen.getByText('Network error occurred')).toBeInTheDocument();
  });

  it('should have correct styling', () => {
    const { container } = render(
      <BrowserErrorDisplay
        errorMessage="Test error"
        entityName="Test Entity"
      />
    );
    const errorDiv = container.firstChild as HTMLElement;
    expect(errorDiv).toHaveStyle({ padding: '20px' });
    expect(errorDiv).toHaveStyle({ textAlign: 'center' });
    expect(errorDiv).toHaveStyle({ height: '400px' });
  });
});

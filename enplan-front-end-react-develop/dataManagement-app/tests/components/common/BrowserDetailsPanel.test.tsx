import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrowserDetailsPanel from '../../../src/components/common/BrowserDetailsPanel';

describe('BrowserDetailsPanel', () => {
  const defaultProps = {
    className: 'browser-details',
    unknownItemName: 'Unknown Service',
    noDescriptionText: 'No description available.',
  };

  it('should render selected item with type and description', () => {
    const selectedItem = {
      type: 'TestService',
      description: 'Test description text',
    };
    render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={selectedItem}
        createError={null}
      />
    );
    expect(screen.getByText('TestService')).toBeInTheDocument();
    expect(screen.getByText('Test description text')).toBeInTheDocument();
  });

  it('should render unknown item name when type is missing', () => {
    const selectedItem = {
      description: 'Test description',
    };
    render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={selectedItem}
        createError={null}
      />
    );
    expect(screen.getByText('Unknown Service')).toBeInTheDocument();
  });

  it('should render no description text when description is missing', () => {
    const selectedItem = {
      type: 'TestService',
    };
    render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={selectedItem}
        createError={null}
      />
    );
    expect(screen.getByText('No description available.')).toBeInTheDocument();
  });

  it('should render no description text when description is empty string', () => {
    const selectedItem = {
      type: 'TestService',
      description: '',
    };
    render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={selectedItem}
        createError={null}
      />
    );
    expect(screen.getByText('No description available.')).toBeInTheDocument();
  });

  it('should render no description text when description is only whitespace', () => {
    const selectedItem = {
      type: 'TestService',
      description: '   ',
    };
    render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={selectedItem}
        createError={null}
      />
    );
    expect(screen.getByText('No description available.')).toBeInTheDocument();
  });

  it('should render create error when provided', () => {
    render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={null}
        createError="Error creating service"
      />
    );
    expect(screen.getByText('Error creating service')).toBeInTheDocument();
  });

  it('should not render content when selectedItem is null', () => {
    const { container } = render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={null}
        createError={null}
      />
    );
    expect(screen.queryByText('TestService')).not.toBeInTheDocument();
  });

  it('should have correct styling', () => {
    const { container } = render(
      <BrowserDetailsPanel
        {...defaultProps}
        selectedItem={{ type: 'TestService' }}
        createError={null}
      />
    );
    const panel = container.firstChild as HTMLElement;
    expect(panel).toHaveStyle({ top: '482px' });
  });
});

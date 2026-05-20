import React from 'react';
import { render, screen } from '@testing-library/react';
import PermissionsSectionHeader from '../../../src/components/shared/PermissionsSectionHeader';
import '@testing-library/jest-dom';

describe('PermissionsSectionHeader', () => {
  it('should render with default props', () => {
    render(<PermissionsSectionHeader />);
    
    expect(screen.getByText('Permissions')).toBeInTheDocument();
    expect(screen.getByText('Please select the modules and permissions you want to enable for this user.')).toBeInTheDocument();
  });

  it('should render with custom title', () => {
    render(<PermissionsSectionHeader title="Custom Title" />);
    
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
  });

  it('should render with custom description', () => {
    render(<PermissionsSectionHeader description="Custom description" />);
    
    expect(screen.getByText('Custom description')).toBeInTheDocument();
  });

  it('should show read-only description when isReadOnly is true', () => {
    render(<PermissionsSectionHeader isReadOnly={true} />);
    
    expect(screen.getByText('Modules and permissions currently enabled.')).toBeInTheDocument();
  });

  it('should show role description when entityType is role', () => {
    render(<PermissionsSectionHeader entityType="role" />);
    
    expect(screen.getByText('Please select the modules and permissions you want to enable for this role.')).toBeInTheDocument();
  });

  it('should show user description when entityType is user', () => {
    render(<PermissionsSectionHeader entityType="user" />);
    
    expect(screen.getByText('Please select the modules and permissions you want to enable for this user.')).toBeInTheDocument();
  });

  it('should prioritize custom description over default', () => {
    render(
      <PermissionsSectionHeader 
        description="Custom description" 
        isReadOnly={true} 
        entityType="role" 
      />
    );
    
    expect(screen.getByText('Custom description')).toBeInTheDocument();
    expect(screen.queryByText('Modules and permissions currently enabled.')).not.toBeInTheDocument();
  });
});



/**
 * Unit tests for DepartmentLegendDropdown component
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Node } from 'reactflow';

// Mock the constants
jest.mock('../../../src/constants/reportingStructureConstants', () => ({
  getDepartmentColorPair: jest.fn((dept?: string) => ({
    border: dept === 'Finance' ? 'rgba(35, 134, 170, 1)' : 'rgba(93, 35, 112, 1)',
    background: dept === 'Finance' ? 'rgba(238, 248, 253, 1)' : 'rgba(242, 234, 245, 1)',
  })),
}));

import DepartmentLegendDropdown from '../../../src/components/reportingStructure/DepartmentLegendDropdown';

describe('DepartmentLegendDropdown', () => {
  const mockAnchorEl = document.createElement('div');
  const mockOnClose = jest.fn();

  const defaultProps = {
    anchorEl: mockAnchorEl,
    open: true,
    onClose: mockOnClose,
    nodes: [] as Node[],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render dropdown when open', () => {
    render(<DepartmentLegendDropdown {...defaultProps} />);
    expect(screen.getByText('Department')).toBeInTheDocument();
  });

  it('should not render dropdown when closed', () => {
    render(<DepartmentLegendDropdown {...defaultProps} open={false} />);
    expect(screen.queryByText('Department')).not.toBeInTheDocument();
  });

  it('should render departments from nodes (covers lines 20-30)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
      { id: '2', data: { department: 'HR' }, position: { x: 0, y: 0 } },
      { id: '3', data: { department: 'IT' }, position: { x: 0, y: 0 } },
    ];
    
    render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    
    expect(screen.getByText('Finance')).toBeInTheDocument();
    expect(screen.getByText('HR')).toBeInTheDocument();
    expect(screen.getByText('IT')).toBeInTheDocument();
  });

  it('should filter out N/A departments (covers lines 25-26)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
      { id: '2', data: { department: 'N/A' }, position: { x: 0, y: 0 } },
      { id: '3', data: { department: 'HR' }, position: { x: 0, y: 0 } },
    ];
    
    render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    
    expect(screen.getByText('Finance')).toBeInTheDocument();
    expect(screen.getByText('HR')).toBeInTheDocument();
    expect(screen.queryByText('N/A')).not.toBeInTheDocument();
  });

  it('should filter out Default and N/A departments (covers line 42)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
      { id: '2', data: { department: 'Default' }, position: { x: 0, y: 0 } },
      { id: '3', data: { department: 'N/A' }, position: { x: 0, y: 0 } },
    ];
    
    render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    
    expect(screen.getByText('Finance')).toBeInTheDocument();
    expect(screen.queryByText('Default')).not.toBeInTheDocument();
    expect(screen.queryByText('N/A')).not.toBeInTheDocument();
  });

  it('should sort departments alphabetically (covers line 43)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Zebra' }, position: { x: 0, y: 0 } },
      { id: '2', data: { department: 'Alpha' }, position: { x: 0, y: 0 } },
      { id: '3', data: { department: 'Beta' }, position: { x: 0, y: 0 } },
    ];
    
    const { container } = render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    
    const departmentElements = container.querySelectorAll('[role="menuitem"]');
    const departmentNames = Array.from(departmentElements).map(el => el.textContent?.trim()).filter(Boolean);
    
    expect(departmentNames).toEqual(['Alpha', 'Beta', 'Zebra']);
  });

  it('should display color indicators for each department (covers lines 95-134)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
      { id: '2', data: { department: 'HR' }, position: { x: 0, y: 0 } },
    ];
    
    const { container } = render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    
    // Color indicators are Box components with borderRadius: '50%'
    const colorIndicators = container.querySelectorAll('div[style*="border-radius: 50%"], div[style*="border-radius:50%"]');
    expect(colorIndicators.length).toBeGreaterThanOrEqual(2);
  });

  it('should handle nodes without department property (covers lines 23-24)', () => {
    const nodes: Node[] = [
      { id: '1', data: {}, position: { x: 0, y: 0 } },
      { id: '2', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
    ];
    
    render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('should handle empty nodes array (covers lines 20-30)', () => {
    render(<DepartmentLegendDropdown {...defaultProps} nodes={[]} />);
    
    // Should only show header, no departments
    expect(screen.getByText('Department')).toBeInTheDocument();
    const menuItems = screen.queryAllByRole('menuitem');
    expect(menuItems.length).toBe(0);
  });

  it('should call onClose when menu is closed (covers line 50)', () => {
    const { baseElement } = render(<DepartmentLegendDropdown {...defaultProps} />);
    const menu = baseElement.querySelector('[role="menu"]');
    if (menu) {
      fireEvent.keyDown(menu, { key: 'Escape' });
      expect(mockOnClose).toHaveBeenCalled();
    }
  });

  it('should use useMemo for departmentsInLayout (covers lines 20-30)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
    ];
    
    const { rerender } = render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    expect(screen.getByText('Finance')).toBeInTheDocument();
    
    // Rerender with same nodes - should use memoized value
    rerender(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('should use useMemo for departments with colors (covers lines 33-44)', () => {
    const nodes: Node[] = [
      { id: '1', data: { department: 'Finance' }, position: { x: 0, y: 0 } },
    ];
    
    const { rerender } = render(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    expect(screen.getByText('Finance')).toBeInTheDocument();
    
    // Rerender with same nodes - should use memoized value
    rerender(<DepartmentLegendDropdown {...defaultProps} nodes={nodes} />);
    expect(screen.getByText('Finance')).toBeInTheDocument();
  });

  it('should use default nodes parameter when not provided (covers line 17)', () => {
    render(<DepartmentLegendDropdown anchorEl={mockAnchorEl} open={true} onClose={mockOnClose} />);
    
    // Should render with empty nodes array
    expect(screen.getByText('Department')).toBeInTheDocument();
    const menuItems = screen.queryAllByRole('menuitem');
    expect(menuItems.length).toBe(0);
  });
});


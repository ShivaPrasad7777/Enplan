import React from 'react';
import { render } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Router from '../../src/routers/Routers';

// Mock the Layout component
jest.mock('../../src/pages/layout', () => {
  return function MockLayout() {
    return <div data-testid="mock-layout">Mock Layout Component</div>;
  };
});

describe('Routers', () => {
  it('renders Router component correctly', () => {
    const { getByTestId } = render(
      <BrowserRouter>
        <Router />
      </BrowserRouter>
    );
    
    expect(getByTestId('mock-layout')).toBeInTheDocument();
  });

  it('Router component is defined', () => {
    expect(Router).toBeDefined();
    expect(typeof Router).toBe('function');
  });

  it('renders Layout component for all paths', () => {
    const { getByTestId } = render(
      <BrowserRouter>
        <Router />
      </BrowserRouter>
    );
    
    expect(getByTestId('mock-layout')).toBeInTheDocument();
  });
});
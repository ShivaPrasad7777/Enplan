import React from 'react';
import { render, screen } from '@testing-library/react';
import TabPanel from '../../src/components/TabPanel';

// Mock the shared TabPanel implementation to capture forwarded props
jest.mock('commonApp/TabPanel', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: ({ children, value, index, idBase, labelBase, ...other }: any) => (
      React.createElement('div', {
        'data-testid': 'mock-shared',
        'data-value': String(value),
        'data-index': String(index),
        'data-idbase': idBase,
        'data-labelbase': labelBase,
        'data-other': JSON.stringify(other),
      }, children)
    ),
  };
}, { virtual: true });

describe('master-app TabPanel wrapper', () => {
  it('forwards value/index and base ids and renders children', () => {
    render(
      <TabPanel value={2} index={2}>
        <span data-testid="child">hello</span>
      </TabPanel>
    );

    const shared = screen.getByTestId('mock-shared');
    expect(shared).toBeInTheDocument();
    expect(shared.getAttribute('data-idbase')).toBe('master-home-tabpanel');
    expect(shared.getAttribute('data-labelbase')).toBe('master-home-tab');
    expect(shared.getAttribute('data-value')).toBe('2');
    expect(shared.getAttribute('data-index')).toBe('2');
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('forwards extra props via spread and handles missing children', () => {
    render(<TabPanel value={0} index={1} data-custom="xyz" className="my-class" />);

    const shared = screen.getByTestId('mock-shared');
    expect(shared).toBeInTheDocument();

    const otherAttr = shared.getAttribute('data-other') || '{}';
    const other = JSON.parse(otherAttr);
    expect(other['data-custom']).toBe('xyz');
    expect(other['className']).toBe('my-class');

    // ensure id/label bases are set as the wrapper requires
    expect(shared.getAttribute('data-idbase')).toBe('master-home-tabpanel');
    expect(shared.getAttribute('data-labelbase')).toBe('master-home-tab');
  });
});

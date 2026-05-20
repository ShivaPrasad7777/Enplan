import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock MUI primitives used by Settings so tests are deterministic
jest.mock('@mui/material', () => {
  const React = require('react');
  return {
    __esModule: true,
    Box: ({ children, sx, ...rest }: any) =>
      React.createElement('div', { 'data-testid': 'box', 'data-sx': JSON.stringify(sx || {}), ...rest }, children),
    Typography: ({ children, variant, sx, ...rest }: any) =>
      React.createElement('span', { 'data-testid': `typography-${variant || 'body'}`, 'data-sx': JSON.stringify(sx || {}), ...rest }, children),
  };
});

import Settings from '../../../../settingsAndConfig-app/src/pages/settingsAndConfig/Settings';

describe('Settings page component', () => {
  test('renders main headings and description texts', () => {
    render(<Settings />);

    expect(screen.getByText('Settings & Configuration')).toBeInTheDocument();
    expect(screen.getByText('Settings & Configuration options will be available here.')).toBeInTheDocument();
  });

  test('Box and Typography receive expected sx styling', () => {
    render(<Settings />);

    const box = screen.getByTestId('box');
    const data = box.getAttribute('data-sx') || '{}';
    const sx = JSON.parse(data);
    expect(sx).toMatchObject({ width: '100%', height: '100%', padding: '24px', backgroundColor: '#FAFAF9' });

    const title = screen.getByTestId('typography-h6');
    expect(title).toHaveTextContent('Settings & Configuration');

    const body = screen.getByTestId('typography-body');
    expect(body).toHaveTextContent('Settings & Configuration options will be available here.');
  });
});

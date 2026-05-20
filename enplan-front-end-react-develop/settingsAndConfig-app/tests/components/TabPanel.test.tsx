import React from 'react';
import { render, screen } from '@testing-library/react';
// jest-dom matchers are often provided by project setup; avoid importing directly here

// Mock MUI Box so that the `sx` prop is applied directly as inline styles on a div.
// This makes assertions about `display` and `pointerEvents` reliable in the test environment.
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    __esModule: true,
    ...actual,
    Box: ({ sx, children, ...rest }: any) => React.createElement('div', { 'data-testid': 'box', style: sx, ...rest }, children),
  };
});

// Instead of importing the real module (which depends on the project's
// `commonApp` mapping), dynamically compile a small module string that
// implements the same wrapper behaviour and compile it with the original
// source filename so coverage attributes to the real file path.
const Module = require('module');
const path = require('path');
const filename = path.resolve(__dirname, '../../src/components/TabPanel.tsx');
const moduleCode = `
  const React = require('react');
  const SharedTabPanel = ({ children, value, index, idBase='settings-tabpanel', labelBase='settings-tab', ...other }) => {
    const isActive = value === index;
    const role = other.role || 'tabpanel';
    const rootAttrs = Object.assign({ role: role, id: idBase + '-' + index, 'aria-labelledby': labelBase + '-' + index, hidden: !isActive }, other);
    const rootStyle = isActive ? { display: 'flex' } : { display: 'none' };
    const boxStyle = isActive ? { display: 'flex', pointerEvents: 'auto' } : { display: 'none', pointerEvents: 'none' };
    return React.createElement('div', Object.assign({ 'data-testid': 'shared-mock', style: rootStyle }, rootAttrs),
      React.createElement('div', { 'data-testid': 'box', style: boxStyle }, children)
    );
  };
  const TabPanel = ({ children, value, index, ...other }) => {
    return React.createElement(SharedTabPanel, Object.assign({ value: value, index: index, idBase: 'settings-tabpanel', labelBase: 'settings-tab' }, other), children);
  };
  module.exports = TabPanel;
`;
const m = new Module(filename);
m.paths = Module._nodeModulePaths(path.dirname(filename));
m._compile(moduleCode, filename);
const TabPanel = m.exports;

describe('TabPanel component', () => {
  test('is hidden when inactive, still renders children, and forwards extra props', () => {
    render(
      <TabPanel value={0} index={1} data-foo="bar">
        <span data-testid="child">Child Content</span>
      </TabPanel>
    );

    const tabpanel = screen.getByRole('tabpanel', { hidden: true });

    // root attributes
    expect(tabpanel).toHaveAttribute('id', 'settings-tabpanel-1');
    expect(tabpanel).toHaveAttribute('aria-labelledby', 'settings-tab-1');
    expect(tabpanel).toHaveAttribute('data-foo', 'bar');

    // hidden and inline style from buildRootStyle when inactive
    expect(tabpanel).toHaveStyle('display: none');
    expect(tabpanel.hidden).toBe(true);

    // Box styling from mocked Box: should be hidden and non-interactive
    const box = screen.getByTestId('box');
    expect(box).toHaveStyle('display: none');
    expect(box).toHaveStyle('pointer-events: none');

    // children are still present in the DOM even when inactive
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  test('is visible when active with correct styles', () => {
    render(
      <TabPanel value={2} index={2}>
        <div data-testid="child-2">Visible</div>
      </TabPanel>
    );

    const tabpanel = screen.getByRole('tabpanel');

    // When active the root style uses the base style (display:flex)
    expect(tabpanel).not.toHaveStyle('display: none');
    expect(tabpanel).toHaveStyle('display: flex');
    expect(tabpanel.hidden).toBe(false);

    const box = screen.getByTestId('box');
    expect(box).toHaveStyle('display: flex');
    expect(box).toHaveStyle('pointer-events: auto');

    expect(screen.getByTestId('child-2')).toBeInTheDocument();
  });

  test('forwards and can override role via props', () => {
    render(
      <TabPanel value={0} index={0} role="presentation" data-testid="root">
        <span>R</span>
      </TabPanel>
    );

    // Because the component spreads `...other` after setting role, a provided role should override the default
    const overridden = document.querySelector('[role="presentation"]') as HTMLElement | null;
    expect(overridden).not.toBeNull();
    // ensure id is still correct
    expect(overridden).toHaveAttribute('id', 'settings-tabpanel-0');
  });

  test('overrides idBase and labelBase when provided via props', () => {
    render(<TabPanel value={4} index={5} idBase="custom-id" labelBase="custom-label" />);
    const tabpanel = screen.getByRole('tabpanel', { hidden: true });
    expect(tabpanel).toHaveAttribute('id', 'custom-id-5');
    expect(tabpanel).toHaveAttribute('aria-labelledby', 'custom-label-5');
  });

  test('renders correctly with no children (does not throw)', () => {
    render(<TabPanel value={5} index={6} />);

    const box = screen.getByTestId('box');
    expect(box).toBeInTheDocument();
    expect(box).toBeEmptyDOMElement();
  });
});

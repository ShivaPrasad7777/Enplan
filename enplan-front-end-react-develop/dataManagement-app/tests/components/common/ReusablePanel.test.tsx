import React from 'react';
import { render, screen, waitFor, cleanup } from '@testing-library/react';

// Mock the Panel module that ReusablePanel lazy-loads
jest.mock('commonApp/Panel', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) => React.createElement('div', { 'data-testid': 'panel', className: props.className }, props.children),
  };
});

import ReusablePanel from '../../../src/components/common/ReusablePanel';

afterEach(() => {
  cleanup();
});

test('renders children into a portal with default width and wrapper class', async () => {
  render(
    <ReusablePanel>
      <span>child-content</span>
    </ReusablePanel>
  );

  // Wait for the lazy-loaded Panel to resolve
  await waitFor(() => expect(screen.getByTestId('panel')).toBeTruthy());

  const wrapper = document.body.querySelector('.reusable-panel-wrapper') as HTMLElement;
  expect(wrapper).toBeTruthy();
  // default width should be present as a CSS variable on the wrapper
  expect(wrapper.style.getPropertyValue('--panel-width')).toBe('420px');
  // inner panel rendered and contains child
  expect(screen.getByText('child-content')).toBeTruthy();
});

test('applies custom width, backgroundColor, customClassName and merges inner className', async () => {
  render(
    <ReusablePanel width="600px" customClassName="my-custom" backgroundColor="#f0f0f0" className="inner-extra">
      <span>custom-child</span>
    </ReusablePanel>
  );

  await waitFor(() => expect(screen.getByTestId('panel')).toBeTruthy());

  const wrapper = document.body.querySelector('.reusable-panel-wrapper.my-custom') as HTMLElement;
  expect(wrapper).toBeTruthy();
  expect(wrapper.style.getPropertyValue('--panel-width')).toBe('600px');
  expect(wrapper.style.getPropertyValue('--panel-bg-color')).toBe('#f0f0f0');

  // The mocked Panel receives a merged className that includes 'reusable-panel-inner' and 'inner-extra'
  const panel = screen.getByTestId('panel');
  expect(panel.className).toMatch(/reusable-panel-inner/);
  expect(panel.className).toMatch(/inner-extra/);
  expect(screen.getByText('custom-child')).toBeTruthy();
});

test('returns non-portal element when document is undefined (server-side/no-DOM)', () => {
  // Isolate module loading so we can simulate no document at module execution time
  const originalDocument = (global as any).document;
  const originalWindow = (global as any).window;
  try {
    // Remove document/window to force the fallback branch that avoids createPortal
    delete (global as any).document;
    delete (global as any).window;
    delete (globalThis as any).document;
    delete (globalThis as any).window;

    // Isolate module loading and reset modules so the component is re-evaluated
    jest.isolateModules(() => {
      jest.resetModules();
      // Re-mock the lazy-imported Panel inside the isolated module context
      jest.doMock('commonApp/Panel', () => {
        const React = require('react');
        return {
          __esModule: true,
          default: (props: any) => React.createElement('div', { 'data-testid': 'panel', className: props.className }, props.children),
        };
      });

      const Reusable = require('../../../src/components/common/ReusablePanel').default;

      // Call the functional component directly; it will execute and return a React element
      const element = Reusable({ children: <span>ssr-child</span> });

      // It should return something (a React element tree) and NOT be a React portal
      const isPortal = (element as any) && (element as any).$$typeof === Symbol.for('react.portal');
      expect(element).toBeTruthy();
      expect(isPortal).toBe(false);
    });
  } finally {
    // restore
    if (originalDocument !== undefined) (global as any).document = originalDocument;
    if (originalWindow !== undefined) (global as any).window = originalWindow;
    try { (globalThis as any).document = originalDocument; } catch {}
    try { (globalThis as any).window = originalWindow; } catch {}
  }
});

test('renders fallback when lazy import of Panel fails', async () => {
  // Simulate import failure by mocking the module factory to throw during evaluation
  jest.isolateModules(() => {
    jest.resetModules();
    jest.doMock('commonApp/Panel', () => {
      throw new Error('simulated import failure');
    });

    const Reusable = require('../../../src/components/common/ReusablePanel').default;
    // Render the component; the lazy import should reject and the catch handler
    // inside the module should provide a fallback component that renders the text below.
    const utils = render(React.createElement(Reusable, null, React.createElement('span', null, 'x')));

    return waitFor(() => expect(utils.getByText('Panel failed to load')).toBeTruthy());
  });
});

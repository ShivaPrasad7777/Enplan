import React from 'react';
import { render, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConnectionRenderer from '../src/components/ConnectionRenderer/ConnectionRenderer';

// These tests provide a `.processor-container` with child elements that
// have `data-processor-id` attributes and mocked bounding rects so the
// ConnectionRenderer can compute DOM positions and render SVG paths.

describe('ConnectionRenderer', () => {
  const processors = [
    { id: 'p1', name: 'A', position: { x: 10, y: 20 } },
    { id: 'p2', name: 'B', position: { x: 210, y: 20 } },
  ];

  const makeRect = (left: number, top: number, width = 100, height = 50) => ({
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
  } as DOMRect);

  beforeEach(() => {
    // Clear document body for deterministic placement
    document.body.innerHTML = '';
  });

  // Provide a lightweight MutationObserver mock to avoid native observer
  // scheduling overhead during tests. We'll restore it after tests.
  const OriginalMutationObserver = (global as any).MutationObserver;
  beforeAll(() => {
    const observeMock = jest.fn();
    const disconnectMock = jest.fn();
    // Simple class replacement
    (global as any).MutationObserver = class {
      callback: any;
      constructor(cb: any) {
        this.callback = cb;
      }
      observe = observeMock;
      disconnect = disconnectMock;
    };
    // Attach mocks for assertions if needed
    (global as any).__MOCK_OBSERVE = observeMock;
    (global as any).__MOCK_DISCONNECT = disconnectMock;
  });
  afterAll(() => {
    (global as any).MutationObserver = OriginalMutationObserver;
    delete (global as any).__MOCK_OBSERVE;
    delete (global as any).__MOCK_DISCONNECT;
  });

  test('renders SVG paths and markers with correct colors for relationships', async () => {
    // Build a wrapper that represents the processor container
    const wrapper = document.createElement('div');
    wrapper.className = 'processor-container';
    document.body.appendChild(wrapper);

    // Create processor elements with data attributes and mocked rects
    const p1 = document.createElement('div');
    p1.setAttribute('data-processor-id', 'p1');
    p1.getBoundingClientRect = () => makeRect(10, 20, 100, 50);
    wrapper.appendChild(p1);

    const p2 = document.createElement('div');
    p2.setAttribute('data-processor-id', 'p2');
    p2.getBoundingClientRect = () => makeRect(250, 20, 100, 50);
    wrapper.appendChild(p2);

    // Container rect and scroll
    wrapper.getBoundingClientRect = () => makeRect(0, 0, 800, 600);
    // ensure scrollLeft/Top exist
    (wrapper as any).scrollLeft = 0;
    (wrapper as any).scrollTop = 0;

    const connections = [
      { id: 'c1', sourceId: 'p1', targetId: 'p2', relationships: ['success', 'failure', 'other'] },
    ];

    render(<ConnectionRenderer connections={connections as any} processors={processors as any} />, { container: wrapper });

    await waitFor(() => {
      const paths = document.querySelectorAll('path');
      // Should render one path per relationship (3)
      expect(paths.length).toBeGreaterThanOrEqual(3);

      // Color mapping: success -> green, failure -> red, other -> gray
      const colors = Array.from(paths).map((p) => p.getAttribute('stroke'));
      expect(colors).toEqual(expect.arrayContaining(['#4caf50', '#f44336', '#8a8a8a']));

      // marker defs should be present and reference same colors
      const markerPaths = document.querySelectorAll('defs marker path');
      expect(markerPaths.length).toBeGreaterThanOrEqual(3);
      const markerFills = Array.from(markerPaths).map((mp) => mp.getAttribute('fill'));
      expect(markerFills).toEqual(expect.arrayContaining(['#4caf50', '#f44336', '#8a8a8a']));

      // MutationObserver.observe should have been called for the container
      const observeSpy = (global as any).__MOCK_OBSERVE as jest.Mock;
      expect(observeSpy).toHaveBeenCalled();
    }, { timeout: 200 });

  });

  test('falls back to calculated center positions when DOM elements are missing', async () => {
    const wrapper = document.createElement('div');
    wrapper.className = 'processor-container';
    document.body.appendChild(wrapper);

    // Intentionally DO NOT append elements with data-processor-id so
    // calculateFallbackPositions will be used (processor positions are present)
    wrapper.getBoundingClientRect = () => makeRect(0, 0, 800, 600);
    (wrapper as any).scrollLeft = 0;
    (wrapper as any).scrollTop = 0;

    const connections = [
      { id: 'c2', sourceId: 'p1', targetId: 'p2', relationships: ['retry'] },
    ];

    render(<ConnectionRenderer connections={connections as any} processors={processors as any} />, { container: wrapper });

    await waitFor(() => {
      const paths = document.querySelectorAll('path');
      // Fallback still draws a path for the single relationship
      expect(paths.length).toBeGreaterThanOrEqual(1);
    }, { timeout: 200 });
  });

  test('renders nothing when there is no .processor-container ancestor', async () => {
    // Render into a container that is NOT inside a .processor-container
    const outer = document.createElement('div');
    document.body.appendChild(outer);

    const connections = [
      { id: 'c3', sourceId: 'p1', targetId: 'p2', relationships: ['none'] },
    ];

    render(<ConnectionRenderer connections={connections as any} processors={processors as any} />, { container: outer });

    await waitFor(() => {
      const paths = document.querySelectorAll('path');
      expect(paths.length).toBe(0);
    }, { timeout: 200 });
  });
});

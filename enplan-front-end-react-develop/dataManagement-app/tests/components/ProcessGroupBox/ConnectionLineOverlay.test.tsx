import { render } from '@testing-library/react';
import React from 'react';

import { ConnectionLineOverlay } from '../../../src/components/ProcessGroupBox/ConnectionLineOverlay';

describe('ConnectionLineOverlay', () => {
  beforeEach(() => {
    // Ensure document.body is clean for portal mounts
    document.body.innerHTML = '';
  });

  test('returns null when not dragging', () => {
    const arrowBox = { current: null } as React.RefObject<HTMLElement | null>;
    const { container } = render(
      <ConnectionLineOverlay isDragging={false} position={null} arrowBoxRef={arrowBox} />
    );
    expect(container.firstChild).toBeNull();
  });

  test('returns null when position is null even if dragging', () => {
    const arrowBox = { current: null } as React.RefObject<HTMLElement | null>;
    const { container } = render(
      <ConnectionLineOverlay isDragging={true} position={null} arrowBoxRef={arrowBox} />
    );
    expect(container.firstChild).toBeNull();
  });

  test('returns null when arrowBoxRef.current is null', () => {
    const arrowBox = { current: null } as React.RefObject<HTMLElement | null>;
    const { container } = render(
      <ConnectionLineOverlay isDragging={true} position={{ x: 10, y: 20 }} arrowBoxRef={arrowBox} />
    );
    expect(container.firstChild).toBeNull();
  });

  test('renders svg line when dragging with valid position and arrowBoxRef', () => {
    const el = document.createElement('div');

    // Mock getBoundingClientRect to return predictable values
    Object.defineProperty(el, 'getBoundingClientRect', {
      value: () => ({ left: 100, top: 200, width: 24, height: 24, right: 124, bottom: 224, x: 100, y: 200, toJSON: () => {} }),
    });

    // Append element so createPortal can append svg to document.body without issues
    document.body.appendChild(el);

    const arrowBox = { current: el } as React.RefObject<HTMLElement | null>;

    render(
      <ConnectionLineOverlay isDragging={true} position={{ x: 150, y: 250 }} arrowBoxRef={arrowBox} />
    );

    // The portal renders into document.body
    const svg = document.body.querySelector('svg');
    expect(svg).toBeTruthy();

    const line = document.body.querySelector('line');
    expect(line).toBeTruthy();

    // x1 = left + 12, y1 = top + 12
    expect(line!.getAttribute('x1')).toBe('112');
    expect(line!.getAttribute('y1')).toBe('212');
    expect(line!.getAttribute('x2')).toBe('150');
    expect(line!.getAttribute('y2')).toBe('250');
    expect(line!.getAttribute('stroke')).toBe('#1976d2');
    // note: attribute name in DOM is 'stroke-width' not 'strokeWidth'
    expect(line!.getAttribute('stroke-width')).toBe('2');
  });

  test('does not throw if document is undefined (simulated)', () => {
    const originalDocument = (global as any).document;
    try {
      // Simulate server environment where document might be undefined
      (global as any).document = undefined;

      const arrowBox = { current: null } as React.RefObject<HTMLElement | null>;
      expect(() =>
        render(
          <ConnectionLineOverlay isDragging={true} position={{ x: 1, y: 1 }} arrowBoxRef={arrowBox} />
        )
      ).not.toThrow();
    } finally {
      (global as any).document = originalDocument;
    }
  });
});

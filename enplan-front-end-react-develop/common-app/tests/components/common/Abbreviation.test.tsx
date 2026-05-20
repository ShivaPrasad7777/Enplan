import React from 'react';
import { render, screen, act } from '@testing-library/react';
import Abbreviation from '../../../src/components/common/Abbreviation';

describe('Abbreviation component', () => {
  afterEach(() => {
    // restore any mocked ResizeObserver
    // @ts-ignore
    delete (window as any).ResizeObserver;
    jest.restoreAllMocks();
  });

  test('renders N/A when text is null or undefined', () => {
    const { rerender } = render(<Abbreviation text={null} /> as any);
    expect(screen.getByText('N/A')).toBeInTheDocument();

    rerender(<Abbreviation text={undefined} /> as any);
    expect(screen.getByText('N/A')).toBeInTheDocument();
  });

  test('renders span when not truncated and uses window resize fallback', () => {
    // Ensure ResizeObserver is not present so branch uses window events
    // @ts-ignore
    delete (window as any).ResizeObserver;

    const addSpy = jest.spyOn(window, 'addEventListener');
    const removeSpy = jest.spyOn(window, 'removeEventListener');

    const { unmount } = render(<Abbreviation text={'short text'} tabIndexWhenTruncated={0} /> as any);

    const el = screen.getByText('short text');
    // set sizing so not truncated
    Object.defineProperty(el, 'clientWidth', { value: 100, configurable: true });
    Object.defineProperty(el, 'scrollWidth', { value: 100, configurable: true });

    act(() => {
      window.dispatchEvent(new Event('resize'));
    });

    // still renders as span (not abbr)
    expect(el.tagName).toBe('SPAN');

    // cleanup should remove listener on unmount
    unmount();
    expect(addSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
  });

  test('uses ResizeObserver when available, toggles to abbr when truncated and respects tabIndex', () => {
    const observe = jest.fn();
    const disconnect = jest.fn();
    let cb: () => void = () => {};

    // Mock ResizeObserver on window
    // @ts-ignore
    (window as any).ResizeObserver = class {
      constructor(callback: () => void) {
        cb = callback;
      }
      observe = observe;
      disconnect = disconnect;
    } as any;

    const { unmount } = render(
      <Abbreviation text={'a very very long text that overflows'} tabIndexWhenTruncated={3} /> as any,
    );

    // initial element
    const el = screen.getByText('a very very long text that overflows');
    // set sizes to force truncation
    Object.defineProperty(el, 'clientWidth', { value: 10, configurable: true });
    Object.defineProperty(el, 'scrollWidth', { value: 1000, configurable: true });

    // trigger ResizeObserver callback
    act(() => {
      cb();
    });

    const abbr = screen.getByText('a very very long text that overflows');
    expect(abbr.tagName).toBe('ABBR');
    expect(abbr).toHaveAttribute('title', 'a very very long text that overflows');
    expect(abbr.getAttribute('tabindex')).toBe('3');
    // pointerEvents should be set to 'auto' in the inline style when truncated
    expect(abbr.getAttribute('style') || '').toMatch(/pointer-events:\s*auto/);

    // cleanup should call disconnect
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  test('when tabIndexWhenTruncated is null, no tabindex attribute is rendered', () => {
    const observe = jest.fn();
    const disconnect = jest.fn();
    let cb: () => void = () => {};

    // @ts-ignore
    (window as any).ResizeObserver = class {
      constructor(callback: () => void) {
        cb = callback;
      }
      observe = observe;
      disconnect = disconnect;
    } as any;

    render(<Abbreviation text={'overflowing text'} tabIndexWhenTruncated={null as any} /> as any);

    const el = screen.getByText('overflowing text');
    Object.defineProperty(el, 'clientWidth', { value: 5, configurable: true });
    Object.defineProperty(el, 'scrollWidth', { value: 100, configurable: true });

    act(() => cb());

    const abbr = screen.getByText('overflowing text');
    expect(abbr.tagName).toBe('ABBR');
    expect(abbr.hasAttribute('tabindex')).toBe(false);
  });

  test('checkTruncation handles null element without throwing', () => {
    let cb: () => void = () => {};
    const observe = jest.fn();
    const disconnect = jest.fn();

    // @ts-ignore
    (window as any).ResizeObserver = class {
      constructor(callback: () => void) {
        cb = callback;
      }
      observe = observe;
      disconnect = disconnect;
    } as any;

    const { unmount } = render(<Abbreviation text={'will unmount'} /> as any);

    // unmount to ensure elRef.current becomes null
    unmount();

    // calling the stored callback should execute checkTruncation with null el
    act(() => {
      expect(() => cb()).not.toThrow();
    });
  });
});

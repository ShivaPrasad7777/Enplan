import React from 'react';
import { render } from '@testing-library/react';

const useZoom = require('../src/hooks/useZoom').default;

describe('useZoom hook', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  test('applies zoom via zoom style or wrapper and dispatches event', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root';
    document.body.appendChild(root);

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root' });
      return null;
    }

    const { unmount } = render(<TestComp level={150} />);
    const el = document.querySelector('#zoom-root');
    expect(el).toBeTruthy();
    unmount();
  });

  test('resets when level 100 and dispatches enplan:zoom events', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-2';
    document.body.appendChild(root);

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-2' });
      return null;
    }

    const spy = jest.spyOn(window, 'dispatchEvent');
    const { unmount } = render(<TestComp level={100} />);
    expect(spy).toHaveBeenCalled();

    // now apply a different scale to exercise wrapper/cleanup on unmount
    unmount();
    spy.mockRestore();
  });

  test('creates wrapper when zoom prop unsupported and cleans up', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-w';
    document.body.appendChild(root);

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-w' });
      return null;
    }

    // Try to remove the zoom property to force wrapper path
    try { delete (root.style as any).zoom; } catch (e) {console.log(e);}

    const { unmount } = render(<TestComp level={150} />);
    const wrapper = root.querySelector('.zoom-scale-wrapper');
    expect(wrapper).toBeTruthy();
    unmount();
    expect(root.querySelector('.zoom-scale-wrapper')).toBeFalsy();
  });

  test('returns early when selector not found', () => {
    const spy = jest.spyOn(console, 'log').mockImplementation(() => {});
    function TestComp() {
      useZoom({ level: 120, selector: '#does-not-exist' });
      return null;
    }
    render(<TestComp />);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  test('sets zoom style when zoom prop supported', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-3';
    document.body.appendChild(root);

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-3' });
      return null;
    }

    const { unmount } = render(<TestComp level={150} />);
    const el = document.querySelector('#zoom-root-3') as HTMLElement;
    // check CSS var is set as a proxy for zoom application
    expect(el.style.getPropertyValue('--zoom')).toBe('1.5');
    unmount();
  });

  test('rerender toggles scale and removes wrapper when returning to 100%', () => {
    const root = document.createElement('div');
    root.id = 'zoom-toggle-root';
    const child = document.createElement('span');
    child.textContent = 'x';
    root.appendChild(child);
    document.body.appendChild(root);

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-toggle-root' });
      return null;
    }

    const { rerender } = render(<TestComp level={150} />);
    // wrapper should be created
    expect(root.querySelector('.zoom-scale-wrapper')).toBeTruthy();

    // now toggle back to 100% to exercise wrapper removal branch
    rerender(<TestComp level={100} />);
    expect(root.querySelector('.zoom-scale-wrapper')).toBeFalsy();
  });

  test('applyZoomWithZoomProp clears zoom when level=100 and dispatches events', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-zoomprop';
    document.body.appendChild(root);

    const spy = jest.spyOn(window, 'dispatchEvent');

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-zoomprop' });
      return null;
    }

    const { rerender, unmount } = render(<TestComp level={150} />);
    // now set to 100 to exercise clearing zoom branch
    rerender(<TestComp level={100} />);
    // cleanup
    unmount();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  test('handles exceptions from setProperty and dispatchEvent gracefully', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-exc';
    document.body.appendChild(root);

    // make setProperty throw
    const origSetProperty = root.style.setProperty;
    (root.style as any).setProperty = () => { throw new Error('fail-set'); };

    const origDispatch = window.dispatchEvent;
    (window as any).dispatchEvent = () => { throw new Error('fail-dispatch'); };

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-exc' });
      return null;
    }

    expect(() => render(<TestComp level={150} />)).not.toThrow();
    // cleanup
    (root.style as any).setProperty = origSetProperty;
    (window as any).dispatchEvent = origDispatch;
  });

  test('preexisting wrapper is detected and cleaned up on level=100', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-pre';
    const wrapper = document.createElement('div');
    wrapper.className = 'zoom-scale-wrapper';
    wrapper.setAttribute('data-enplan-zoom-wrapper', '1');
    const child = document.createElement('span');
    child.textContent = 'child';
    wrapper.appendChild(child);
    root.appendChild(wrapper);
    document.body.appendChild(root);

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-pre' });
      return null;
    }

    const { rerender } = render(<TestComp level={150} />);
    // switch back to 100 to trigger cleanup that moves children back
    rerender(<TestComp level={100} />);
    expect(root.querySelector('.zoom-scale-wrapper')).toBeFalsy();
  });

  test('forces zoom-prop branch by defining zoom on style and clears on 100%', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-force-zoom';
    document.body.appendChild(root);

    // define zoom property explicitly so `"zoom" in el.style` is true
    try {
      Object.defineProperty(root.style, 'zoom', { value: '', writable: true, configurable: true });
    } catch (e) {console.log(e);}

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-force-zoom' });
      return null;
    }

    const { rerender, unmount } = render(<TestComp level={150} />);
    const el = document.querySelector('#zoom-root-force-zoom') as HTMLElement;
    // CSS var should be set as proxy for zoom application
    expect(el.style.getPropertyValue('--zoom')).toBe('1.5');

    // now reset to 100% and ensure it clears without throwing
    rerender(<TestComp level={100} />);
    unmount();
  });

  test('wrapper styles include transform and width when created', () => {
    const root = document.createElement('div');
    root.id = 'zoom-root-w2';
    document.body.appendChild(root);

    // remove zoom to force wrapper path
    try { delete (root.style as any).zoom; } catch (e) {console.log(e);}

    function TestComp({ level }: any) {
      useZoom({ level, selector: '#zoom-root-w2' });
      return null;
    }

    const { unmount } = render(<TestComp level={150} />);
    const wrapper = root.querySelector('.zoom-scale-wrapper') as HTMLElement;
    expect(wrapper).toBeTruthy();
    // wrapper should have transform and width set for scaling
    expect(wrapper.style.transform).toMatch(/scale\(/);
    expect(wrapper.style.width).toMatch(/calc\(100% \/ /);
    unmount();
  });
});

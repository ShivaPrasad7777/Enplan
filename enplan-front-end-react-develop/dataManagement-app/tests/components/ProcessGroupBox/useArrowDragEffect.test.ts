import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { useArrowDragEffect } from '../../../src/components/ProcessGroupBox/useArrowDragEffect';

type Props = any;

const TestComponent = (props: Props) => {
  useArrowDragEffect(props);
  return React.createElement('div', { 'data-testid': 'host' }, 'host');
};

let _origElementFromPoint: any;

beforeAll(() => {
  _origElementFromPoint = (document as any).elementFromPoint;
});

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
  // restore elementFromPoint if changed
  (document as any).elementFromPoint = _origElementFromPoint;
  // remove any test-added nodes
  document.querySelectorAll('[data-test-target]').forEach(n => n.remove());
});

describe('useArrowDragEffect', () => {
  test('when not dragging, immediately sets arrow position to null and does not react to mousemove', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: false,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
      })
    );

    // hook should call setArrowDragPosition(null) on mount when not dragging
    expect(setArrowDragPosition).toHaveBeenCalledTimes(1);
    expect(setArrowDragPosition).toHaveBeenCalledWith(null);

    // dispatching mousemove should NOT trigger additional calls (no listeners attached)
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 5, clientY: 6 }));
    });

    expect(setArrowDragPosition).toHaveBeenCalledTimes(1);
  });

  test('mousemove updates position when dragging', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 11, clientY: 22 }));
    });

    expect(setArrowDragPosition).toHaveBeenCalled();
    // last call argument should be the coordinates
    const lastCall = setArrowDragPosition.mock.calls[setArrowDragPosition.mock.calls.length - 1];
    expect(lastCall[0]).toEqual({ x: 11, y: 22 });
  });

  test('mouseup clears drag state and does not call onConnectionEnd when none provided', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 1, clientY: 2 }));
    });

    expect(setIsDraggingArrow).toHaveBeenCalledWith(false);
    // ensure arrow position was cleared on mouseup
    expect(setArrowDragPosition).toHaveBeenCalledWith(null);
  });

  test('mouseup with target box calls onConnectionEnd when targetId differs', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();
    const onConnectionEnd = jest.fn();

    // create a target element that will be returned by document.elementFromPoint
    const target = document.createElement('div');
    target.setAttribute('data-box-id', 'target-1');
    target.setAttribute('data-test-target', '1');
    document.body.appendChild(target);

    (document as any).elementFromPoint = () => target;

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
        onConnectionEnd: onConnectionEnd,
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 100, clientY: 200 }));
    });

    expect(setIsDraggingArrow).toHaveBeenCalledWith(false);
    expect(setArrowDragPosition).toHaveBeenCalledWith(null);
    expect(onConnectionEnd).toHaveBeenCalledWith('target-1');
  });

  test('mouseup does not call onConnectionEnd when targetId equals source id or is falsy', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();
    const onConnectionEnd = jest.fn();

    // case 1: targetId equals source id -> should NOT call
    const sameTarget = document.createElement('div');
    sameTarget.setAttribute('data-box-id', 'box-1');
    sameTarget.setAttribute('data-test-target', '2');
    document.body.appendChild(sameTarget);

    (document as any).elementFromPoint = () => sameTarget;

    const { rerender } = render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
        onConnectionEnd: onConnectionEnd,
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 7, clientY: 8 }));
    });

    expect(onConnectionEnd).not.toHaveBeenCalled();

    // case 2: target exists but attribute is empty/falsy -> should NOT call
    const emptyAttr = document.createElement('div');
    emptyAttr.setAttribute('data-box-id', '');
    emptyAttr.setAttribute('data-test-target', '3');
    document.body.appendChild(emptyAttr);

    (document as any).elementFromPoint = () => emptyAttr;

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 9, clientY: 10 }));
    });

    expect(onConnectionEnd).not.toHaveBeenCalled();
  });

  test('uses custom dataAttribute when provided', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();
    const onConnectionEnd = jest.fn();

    const target = document.createElement('div');
    target.setAttribute('data-processor-id', 'proc-42');
    target.setAttribute('data-test-target', '4');
    document.body.appendChild(target);

    (document as any).elementFromPoint = () => target;

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
        onConnectionEnd: onConnectionEnd,
        dataAttribute: 'data-processor-id',
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 1, clientY: 2 }));
    });

    expect(onConnectionEnd).toHaveBeenCalledWith('proc-42');
  });

  test('onConnectionEnd not called when elementFromPoint returns null', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();
    const onConnectionEnd = jest.fn();

    (document as any).elementFromPoint = () => null;

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
        onConnectionEnd: onConnectionEnd,
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 0, clientY: 0 }));
    });

    expect(onConnectionEnd).not.toHaveBeenCalled();
  });

  test('onConnectionEnd not called when closest returns null', () => {
    const setArrowDragPosition = jest.fn();
    const setIsDraggingArrow = jest.fn();
    const onConnectionEnd = jest.fn();

    const fakeElem: any = { closest: () => null };
    (document as any).elementFromPoint = () => fakeElem;

    render(
      React.createElement(TestComponent, {
        isDraggingArrow: true,
        setArrowDragPosition: setArrowDragPosition,
        setIsDraggingArrow: setIsDraggingArrow,
        id: 'box-1',
        onConnectionEnd: onConnectionEnd,
      })
    );

    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 0, clientY: 0 }));
    });

    expect(onConnectionEnd).not.toHaveBeenCalled();
  });
});

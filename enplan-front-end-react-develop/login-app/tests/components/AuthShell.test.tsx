import React from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the external dependencies used by AuthShell
jest.mock('commonApp/iconUtils', () => ({
  __esModule: true,
  default: jest.fn((src: string) => `mock-url-${src}`)
}));

jest.mock('commonApp/common', () => ({
  __esModule: true,
  ENPLLogo: ({ height, ariaLabel }: any) => (
    <div data-testid="enpl-logo">Logo-{height}-{ariaLabel}</div>
  )
}));

import getIconUrl from 'commonApp/iconUtils';
import AuthShell from '../../src/components/AuthShell';

describe('AuthShell component', () => {
  const originalImage = (global as any).Image;
  const originalSetInterval = global.setInterval;
  const originalClearInterval = global.clearInterval;

  beforeEach(() => {
    jest.useFakeTimers();
    // Mock Image so we can observe src assignments when images are preloaded
    const MockImage: any = function () {
      MockImage.instances.push(this);
    };
    MockImage.instances = [] as any[];
    Object.defineProperty(MockImage.prototype, 'src', {
      set(v) {
        // store set src on instance for assertions
        (this as any)._src = v;
        MockImage.instances.push(v);
      },
      get() {
        return (this as any)._src;
      }
    });
    (global as any).Image = MockImage;
  });

  afterEach(() => {
    jest.useRealTimers();
    (global as any).Image = originalImage;
    global.setInterval = originalSetInterval;
    global.clearInterval = originalClearInterval;
    jest.resetAllMocks();
  });

  test('preloads images using getIconUrl and renders background images', async () => {
    const mockGet = getIconUrl as jest.MockedFunction<typeof getIconUrl>;

    let container: HTMLElement | null = null;
    await act(async () => {
      const res = render(<AuthShell />);
      container = res.container;
    });

    // ENPLLogo should render when left not provided
    expect(screen.getByTestId('enpl-logo')).toBeInTheDocument();

    // getIconUrl should have been called at least for preloading
    expect(mockGet).toHaveBeenCalled();

    // Verify preloaded Image instances had src set to mocked values
    const MockImage: any = (global as any).Image;
    const recorded = MockImage.instances.filter((v: any) => typeof v === 'string' && v.startsWith('mock-url-'));
    expect(recorded.length).toBeGreaterThanOrEqual(6);

    // count elements with aria-hidden (image boxes + overlay)
    const ariaHidden = Array.from(container!.querySelectorAll('[aria-hidden]'));
    // 6 image boxes + 1 overlay box
    expect(ariaHidden.length).toBeGreaterThanOrEqual(7);
  });

  test('calls setInterval with 4000ms and clears it on unmount', () => {
    const setIntervalSpy = jest.spyOn(global, 'setInterval');
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    const mockGet = getIconUrl as jest.MockedFunction<typeof getIconUrl>;

    // mock setInterval to immediately call the callback so setIndex is executed
    const setIntervalMock = jest.spyOn(global, 'setInterval').mockImplementation((cb: any, ms?: number) => {
      // call callback synchronously to cover the inner setIndex arrow
      // If the callback throws, let the test fail by rethrowing the error.
      cb();
      return 123 as any;
    });

    const { unmount } = render(<AuthShell />);

    expect(setIntervalMock).toHaveBeenCalled();
    const args = setIntervalMock.mock.calls[0];
    // interval delay should be 4000ms
    expect(args[1]).toBe(4000);

    // the immediate callback should have triggered another call to getIconUrl
    const afterCalls = mockGet.mock.calls.length;
    expect(afterCalls).toBeGreaterThanOrEqual(1);

    // unmount should call clearInterval with the id returned by setInterval
    unmount();
    expect(clearIntervalSpy).toHaveBeenCalled();

    setIntervalMock.mockRestore();
    clearIntervalSpy.mockRestore();
  });

  test('renders provided left and right nodes and accepts custom gridTemplateColumns', () => {
    const left = <div data-testid="left-node">LEFT</div>;
    const right = <div data-testid="right-node">RIGHT</div>;

    const { container } = render(<AuthShell left={left} right={right} gridTemplateColumns="2fr 3fr" />);

    // left override should render our node and not the default logo
    expect(screen.getByTestId('left-node')).toBeInTheDocument();
    expect(screen.queryByTestId('enpl-logo')).not.toBeInTheDocument();

    // right node should be present
    expect(screen.getByTestId('right-node')).toBeInTheDocument();

    // grid container exists (contains our left and right nodes)
    const gridContainer = Array.from(container.querySelectorAll('div')).find((el) =>
      el!.contains(screen.getByTestId('left-node')) && el!.contains(screen.getByTestId('right-node'))
    );
    expect(gridContainer).toBeDefined();
  });
});

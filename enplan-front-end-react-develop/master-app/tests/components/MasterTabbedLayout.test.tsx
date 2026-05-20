import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

describe('MasterTabbedLayout component', () => {
  const origLocation = window.location;
  let originalGetBoundingClientRect: any;

  beforeAll(() => {
    // preserve original location
    // @ts-ignore
    delete (window as any).location;
    // save original getBoundingClientRect
    originalGetBoundingClientRect = Element.prototype.getBoundingClientRect;
  });

  afterAll(() => {
    // restore window.location
    (window as any).location = origLocation;
    Element.prototype.getBoundingClientRect = originalGetBoundingClientRect;
  });

  afterEach(() => {
    jest.resetModules();
    cleanup();
  });

  test('renders children and calls onTabClick when tabs are clicked', async () => {
    // ensure using real constants module
    const MasterTabbedLayout = require('../../src/components/MasterTabbedLayout').default;

    // set pathname that maps to default tab (0)
    (window as any).location = { pathname: '/' };

    const onTabClick = jest.fn();

    render(
      <MasterTabbedLayout onTabClick={onTabClick}>
        <div>child-content</div>
      </MasterTabbedLayout>
    );

    // children rendered
    expect(screen.getByText('child-content')).toBeTruthy();

    // Tabs should exist and clicking should call handler with correct index
    const addNewTab = screen.getByText('Add New Master');
    fireEvent.click(addNewTab);
    expect(onTabClick).toHaveBeenCalledWith(1);
  });

  test('positions and sizes the underline when active tab exists', async () => {
    const MasterTabbedLayout = require('../../src/components/MasterTabbedLayout').default;

    // Set pathname to trigger activeTab === 1
    (window as any).location = { pathname: '/add-new-master' };

    // Mock getBoundingClientRect to provide predictable measurements
    Element.prototype.getBoundingClientRect = function () {
      // if this element is a tab (has data-tab-index) return values for tab
      // @ts-ignore
      if (this.dataset && this.dataset.tabIndex !== undefined) {
        // tab index 1 will be considered active
        // return left so when subtracting wrapper.left we get 40
        return { left: this.dataset.tabIndex === '1' ? 50 : 0, width: this.dataset.tabIndex === '1' ? 100 : 80, top: 0, right: 0, bottom: 0, height: 0, x: 0, y: 0, toJSON() { return {}; } } as any;
      }
      // wrapper element: has children with data-tab-index
      if (this.querySelector && this.querySelector('[data-tab-index]')) {
        return { left: 10, width: 200, top: 0, right: 0, bottom: 0, height: 0, x: 0, y: 0, toJSON() { return {}; } } as any;
      }
      return { left: 0, width: 0, top: 0, right: 0, bottom: 0, height: 0, x: 0, y: 0, toJSON() { return {}; } } as any;
    };

    const onTabClick = jest.fn();

    const { container } = render(
      <MasterTabbedLayout onTabClick={onTabClick}>
        <div>content</div>
      </MasterTabbedLayout>
    );

    // underline element is rendered with aria-hidden="true"
    const underline = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(underline).toBeTruthy();

    // After effect runs it should have been positioned and made visible
    // left = rect.left - wrapperRect.left = 50 - 10 = 40
    expect(underline.style.transform).toBe('translateX(40px)');
    expect(underline.style.width).toBe('100px');
    expect(underline.style.opacity).toBe('1');
    expect(underline.style.transition).toBe('transform 0.18s ease, width 0.18s ease');
  });

  test('hides underline when no active element found (no tabs)', async () => {
    // Mock constants module so that masterHomeTabs is an empty array.
    jest.resetModules();
    jest.doMock('../../src/constants/masterHomeConstants', () => ({
      masterHomeStyles: {
        container: {},
        contentBox: {},
        navigationBar: {},
        navigationLeft: {},
        tabContainer: {},
        tabContent: {}
      },
      masterHomeTabs: []
    }));

    const MasterTabbedLayout = require('../../src/components/MasterTabbedLayout').default;

    // set pathname to a value that would normally select tab 1
    (window as any).location = { pathname: '/add-new-master' };

    const { container } = render(
      <MasterTabbedLayout onTabClick={jest.fn()}>
        <div>content</div>
      </MasterTabbedLayout>
    );

    const underline = container.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(underline).toBeTruthy();
    // No active element -> effect should set opacity to '0'
    expect(underline.style.opacity).toBe('0');
  });
});

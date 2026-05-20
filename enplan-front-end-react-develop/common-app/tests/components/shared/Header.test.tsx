import React from 'react';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';

import Header from '../../../src/components/shared/Header';

// Keep tests isolated: mock styles and heavy HeaderIcons implementation
jest.mock('../../../src/components/shared/Header.scss', () => ({}));
jest.mock('../../../src/components/shared/HeaderIcons', () => () => (
  <div data-testid="header-icons-mock" />
));

describe('Header Component', () => {
  const origGetBounding = Element.prototype.getBoundingClientRect;

  afterAll(() => {
    Element.prototype.getBoundingClientRect = origGetBounding;
    jest.restoreAllMocks();
  });

  it('renders RightContent when provided and does not render HeaderIcons', () => {
    render(
      <MemoryRouter initialEntries={["/home"]}>
        <Header
          navItems={[{ id: 'home', label: 'Home', path: '/home' }]}
          RightContent={<span>RIGHT</span>}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('RIGHT')).toBeInTheDocument();
    expect(screen.queryByTestId('header-icons-mock')).not.toBeInTheDocument();
  });

  it('sets active item from location and updates underline styles', async () => {
    // Make bounding rects predictable for header and active element
    Element.prototype.getBoundingClientRect = function () {
      // header element -> left 0
      if (this.classList && this.classList.contains('header')) {
        return { left: 0, width: 500, top: 0, height: 50, right: 500, bottom: 50 } as DOMRect;
      }
      // nav item -> left 10, width 100
      return { left: 10, width: 100, top: 0, height: 20, right: 110, bottom: 20 } as DOMRect;
    } as any;

    const navItems = [
      { id: 'one', label: 'One', path: '/one' },
      { id: 'two', label: 'Two', path: '/two' },
    ];

    const { container } = render(
      <MemoryRouter initialEntries={["/one"]}>
        <Header navItems={navItems} />
      </MemoryRouter>
    );

    // active class applied
    const activeLi = container.querySelector('[data-nav-id="one"]');
    expect(activeLi).toHaveClass('nav-item active');

    // underline should be visible with computed transform/width
    const underline = container.querySelector('.header-underline') as HTMLElement;
    await waitFor(() => expect(underline).toBeInTheDocument());
    expect(underline.style.opacity).toBe('1');
    expect(underline.style.transform).toContain('translateX(10px)');
    expect(underline.style.width).toBe('100px');
  });

  it('hides underline when no matching nav item exists', async () => {
    Element.prototype.getBoundingClientRect = function () {
      return { left: 0, width: 500, top: 0, height: 50, right: 500, bottom: 50 } as DOMRect;
    } as any;

    const navItems = [
      { id: 'one', label: 'One', path: '/one' },
    ];

    const { container } = render(
      <MemoryRouter initialEntries={["/other"]}>
        <Header navItems={navItems} />
      </MemoryRouter>
    );

    const underline = container.querySelector('.header-underline') as HTMLElement;
    await waitFor(() => expect(underline).toBeInTheDocument());
    expect(underline.style.opacity).toBe('0');
  });

  it('does not throw when document.body.classList.add throws (caught in effect)', () => {
    const spy = jest.spyOn(document.body.classList, 'add').mockImplementation(() => { throw new Error('boom'); });

    expect(() => render(
      <MemoryRouter initialEntries={["/home"]}>
        <Header navItems={[{ id: 'home', label: 'Home', path: '/home' }]} />
      </MemoryRouter>
    )).not.toThrow();

    spy.mockRestore();
  });

  // Note: Avoid mocking React.useRef as it changes Hooks order and breaks render.

  it('updates active item when clicking a link', async () => {
    Element.prototype.getBoundingClientRect = function () {
      if (this.classList && this.classList.contains('header')) {
        return { left: 0, width: 500, top: 0, height: 50, right: 500, bottom: 50 } as DOMRect;
      }
      return { left: 20, width: 80, top: 0, height: 20, right: 100, bottom: 20 } as DOMRect;
    } as any;

    const navItems = [
      { id: 'a', label: 'A', path: '/a' },
      { id: 'b', label: 'B', path: '/b' },
    ];

    const { container } = render(
      <MemoryRouter initialEntries={["/a"]}>
        <Header navItems={navItems} />
      </MemoryRouter>
    );

    const linkB = screen.getByText('B');
    act(() => {
      fireEvent.click(linkB);
    });

    await waitFor(() => {
      const liB = container.querySelector('[data-nav-id="b"]');
      expect(liB).toHaveClass('nav-item active');
    });
  });

  it('returns early when header/underline refs are null (mock stable useRef)', () => {
    const ReactModule = require('react');
    const origUseRef = ReactModule.useRef;

    // Stable mock: always return an object with current null for useRef
    const mock = jest.spyOn(ReactModule, 'useRef').mockImplementation(() => ({ current: null } as any));

    // Require Header after mocking to ensure hooks use the mocked useRef
    const HeaderLocal = require('../../../src/components/shared/Header').default;

    expect(() => render(
      <MemoryRouter initialEntries={["/home"]}>
        <HeaderLocal navItems={[{ id: 'home', label: 'Home', path: '/home' }]} />
      </MemoryRouter>
    )).not.toThrow();

    mock.mockRestore();
    ReactModule.useRef = origUseRef;
  });

  it('returns early when headerRef is null but underlineRef present', () => {
    const ReactModule = require('react');
    const origUseRef = ReactModule.useRef;
    let call = 0;
    const mock = jest.spyOn(ReactModule, 'useRef').mockImplementation(() => {
      call += 1;
      if (call === 1) return ({ current: null } as any); // headerRef
      if (call === 2) return ({ current: document.createElement('div') } as any); // underlineRef
      return ({ current: null } as any);
    });

    const HeaderLocal = require('../../../src/components/shared/Header').default;
    expect(() => render(
      <MemoryRouter initialEntries={["/home"]}>
        <HeaderLocal navItems={[{ id: 'home', label: 'Home', path: '/home' }]} />
      </MemoryRouter>
    )).not.toThrow();

    mock.mockRestore();
    ReactModule.useRef = origUseRef;
  });

  it('returns early when underlineRef is null but headerRef present', () => {
    const ReactModule = require('react');
    const origUseRef = ReactModule.useRef;
    let call = 0;
    const mock = jest.spyOn(ReactModule, 'useRef').mockImplementation(() => {
      call += 1;
      if (call === 1) return ({ current: document.createElement('div') } as any); // headerRef
      if (call === 2) return ({ current: null } as any); // underlineRef
      return ({ current: null } as any);
    });

    const HeaderLocal = require('../../../src/components/shared/Header').default;
    expect(() => render(
      <MemoryRouter initialEntries={["/home"]}>
        <HeaderLocal navItems={[{ id: 'home', label: 'Home', path: '/home' }]} />
      </MemoryRouter>
    )).not.toThrow();

    mock.mockRestore();
    ReactModule.useRef = origUseRef;
  });
});

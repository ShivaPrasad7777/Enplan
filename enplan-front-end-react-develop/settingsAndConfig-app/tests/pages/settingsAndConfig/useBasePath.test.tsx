import React from 'react';
import { render, act } from '@testing-library/react';

// We'll dynamically mock react-router-dom's useLocation to return different
// pathnames to exercise all branches in useBasePath.ts

const makeUseLocationMock = (pathname: string) => ({
  useLocation: () => ({ pathname }),
});

describe('useBasePath hook', () => {
  afterEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('returns /admin/settings-and-config when both admin and settings-and-config are present', () => {
    // mock module before importing hook
    jest.doMock('react-router-dom', () => makeUseLocationMock('/admin/settings-and-config/some/other'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    expect(value).toBe('/admin/settings-and-config');
  });

  it('returns /settings-and-config when only settings-and-config is present', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/settings-and-config/foo'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    expect(value).toBe('/settings-and-config');
  });

  it('returns empty string when neither admin nor settings-and-config present', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/other/path'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    expect(value).toBe('');
  });

  it('handles root and trailing slashes correctly (edge cases)', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/'));
    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });
    expect(value).toBe('');

    jest.resetModules();
    jest.doMock('react-router-dom', () => makeUseLocationMock('/settings-and-config/'));
    const { default: useBasePath2 } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value2: any;
    const TestComponent2 = () => {
      value2 = useBasePath2();
      return null;
    };
    act(() => {
      render(<TestComponent2 />);
    });
    expect(value2).toBe('/settings-and-config');
  });

  it('returns /admin/settings-and-config when segments are in reverse order', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/settings-and-config/admin/foo'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    expect(value).toBe('/admin/settings-and-config');
  });

  it('handles duplicate slashes and empty segments correctly', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/settings-and-config//foo'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    expect(value).toBe('/settings-and-config');
  });

  it('does not treat substrings as matching segments', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/myadmin/settings-and-config'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    // 'myadmin' is not equal to 'admin', so only settings-and-config matches
    expect(value).toBe('/settings-and-config');
  });

  it('is case sensitive and does not match uppercase segments', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock('/Admin/settings-and-config'));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    // 'Admin' !== 'admin' so only settings-and-config should match
    expect(value).toBe('/settings-and-config');
  });

  it('returns empty string for empty pathname', () => {
    jest.doMock('react-router-dom', () => makeUseLocationMock(''));

    const { default: useBasePath } = require('../../../src/pages/settingsAndConfig/shared/useBasePath');
    let value: any;
    const TestComponent = () => {
      value = useBasePath();
      return null;
    };
    act(() => {
      render(<TestComponent />);
    });

    expect(value).toBe('');
  });
});

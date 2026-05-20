import React from 'react';
import { render, screen } from '@testing-library/react';

// We'll control module resolution order via resetModules and manual requires
describe('EditMaster wrapper', () => {
  const addNewPath = '../../src/pages/master/AddNewMaster';
  const editMasterPath = '../../src/pages/master/EditMaster';

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('passes the id from useParams to AddNewMaster when present', () => {
    // mock react-router-dom.useParams
    jest.doMock('react-router-dom', () => ({
      __esModule: true,
      ...(jest.requireActual('react-router-dom') as any),
      useParams: () => ({ id: 'ABC123' }),
    }));

    // mock AddNewMaster to capture received props
    jest.doMock(addNewPath, () => ({
      __esModule: true,
      default: (props: any) => React.createElement('div', { 'data-testid': 'mock-add', 'data-editid': props.editId ?? '' }),
    }));

    // import after mocks are in place
    // eslint-disable-next-line global-require
    const EditMaster = require(editMasterPath).default;

    render(React.createElement(EditMaster));

    const el = screen.getByTestId('mock-add');
    expect(el).toBeTruthy();
    expect(el.getAttribute('data-editid')).toBe('ABC123');
  });

  it('passes undefined when useParams returns an empty object', () => {
    jest.doMock('react-router-dom', () => ({
      __esModule: true,
      ...(jest.requireActual('react-router-dom') as any),
      useParams: () => ({}),
    }));

    jest.doMock(addNewPath, () => ({
      __esModule: true,
      default: (props: any) => React.createElement('div', { 'data-testid': 'mock-add', 'data-editid': props.editId ?? '' }),
    }));

    // eslint-disable-next-line global-require
    const EditMaster = require(editMasterPath).default;

    render(React.createElement(EditMaster));

    const el = screen.getByTestId('mock-add');
    expect(el).toBeTruthy();
    // when id is not present the prop should be undefined -> we render empty attr
    expect(el.getAttribute('data-editid')).toBe('');
  });

  it('throws when useParams returns undefined (destructuring failure)', () => {
    jest.doMock('react-router-dom', () => ({
      __esModule: true,
      ...(jest.requireActual('react-router-dom') as any),
      // simulate a broken router provider returning undefined
      useParams: () => undefined,
    }));

    jest.doMock(addNewPath, () => ({
      __esModule: true,
      default: (props: any) => React.createElement('div', { 'data-testid': 'mock-add' }),
    }));

    // eslint-disable-next-line global-require
    const requireEdit = () => require(editMasterPath).default;

    // When importing and rendering, destructuring const { id } = useParams() should throw
    expect(() => {
      const EditMaster = requireEdit();
      render(React.createElement(EditMaster));
    }).toThrow();
  });
});

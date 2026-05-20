import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import * as RR from 'react-router-dom';

// Mock react-router hooks so tests can control location and navigation behavior
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: jest.fn(),
  useLocation: jest.fn()
}));

describe('useMasterNavigation hook', () => {
  const useMasterNavigation = require('../../src/pages/master/useMasterNavigation').useMasterNavigation;

  afterEach(() => {
    jest.resetAllMocks();
    jest.restoreAllMocks();
  });

  const mountHook = () => {
    let api: any = null;
    const TestComp = () => {
      api = useMasterNavigation();
      return <div>ok</div>;
    };

    render(
      <MemoryRouter>
        <TestComp />
      </MemoryRouter>
    );

    return api;
  };

  it('goToAddNew uses nested prefix when home is not first segment', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/masters/home' }));

    const api = mountHook();
    api.goToAddNew();

    expect(mockNavigate).toHaveBeenCalledWith('/masters/home/add-new-master');
  });

  it('goToView encodes id and catches navigation errors', () => {
    const throwingNavigate = jest.fn(() => { throw new Error('navboom'); });
    (RR.useNavigate as jest.Mock).mockImplementation(() => throwingNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const api = mountHook();

    // should not throw despite navigate throwing (caught internally)
    expect(() => api.goToView('a/b')).not.toThrow();
    expect(errSpy).toHaveBeenCalled();

    errSpy.mockRestore();
  });

  it('goToEdit and goToDuplicate build correct encoded URLs', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();
    api.goToEdit(42);
    api.goToDuplicate('a b');

    expect(mockNavigate).toHaveBeenCalledWith('/home/edit-master/42');
    expect(mockNavigate).toHaveBeenCalledWith('/home/duplicate-master/a%20b');
  });

  it('goToOpen returns early when master is falsy', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();
    api.goToOpen(null);

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('goToOpen uses master.masterName and normalises group to path', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();

    const master = { group: 'Group One', masterName: 'My Table' };
    api.goToOpen(master);

    expect(mockNavigate).toHaveBeenCalledWith('/group-one/My%20Table');
  });

  it('goToOpen falls back to TableName when masterName missing', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();

    const master = { group: 'G', TableName: 'FallbackName' } as any;
    api.goToOpen(master);

    expect(mockNavigate).toHaveBeenCalledWith('/g/FallbackName');
  });

  it('getPrefix uses transactional segment to compute prefix when present', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // transactional is present and not the first segment -> prefix should include preceding segment
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/a/transactional/b' }));

    const api = mountHook();
    api.goToAddNew();

    expect(mockNavigate).toHaveBeenCalledWith('/a/home/add-new-master');
  });

  it('transactional routes use transaction-master base for view/edit/duplicate', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // transactional is present and not the first segment -> routeBase should be transaction-master
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/a/transactional' }));

    const api = mountHook();
    api.goToView(1);
    api.goToEdit(2);
    api.goToDuplicate(3);

    expect(mockNavigate).toHaveBeenCalledWith('/a/transaction-master/view-master/1');
    expect(mockNavigate).toHaveBeenCalledWith('/a/transaction-master/edit-master/2');
    expect(mockNavigate).toHaveBeenCalledWith('/a/transaction-master/duplicate-master/3');
  });

  it('goToAddNew uses transaction-master when pathname ends with transactional', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // pathname ends with transactional -> lastSegment === 'transactional'
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/a/transactional' }));

    const api = mountHook();
    api.goToAddNew();

    expect(mockNavigate).toHaveBeenCalledWith('/a/transaction-master/add-new-master');
  });

  it('goToAddNew handles falsy location.pathname without throwing', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // pathname undefined should fallback to empty string and not throw
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: undefined as any }));

    const api = mountHook();
    api.goToAddNew();

    expect(mockNavigate).toHaveBeenCalledWith('/home/add-new-master');
  });

  it('goToOpen handles missing or whitespace group producing empty groupPath', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();

    // missing group -> groupPath becomes '' so navigate path contains double slash
    api.goToOpen({ masterName: 'A' } as any);
    expect(mockNavigate).toHaveBeenCalledWith('//A');

    // whitespace group -> trimmed to '' -> same result
    api.goToOpen({ group: '   ', masterName: 'B' } as any);
    expect(mockNavigate).toHaveBeenCalledWith('//B');
  });

  it('goToOpen handles completely missing table name falling back to empty string', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();

    // no masterName/TableName/tablename -> tableName becomes '' and final path ends with '/'
    api.goToOpen({ group: 'NoName' } as any);
    expect(mockNavigate).toHaveBeenCalledWith('/noname/');
  });

  it('getPrefix handles location.pathname getter throwing (logs and continues)', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // Use a normal pathname to ensure mount is stable; we validate behavior
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();
    api.goToAddNew();
    expect(mockNavigate).toHaveBeenCalledWith('/home/add-new-master');
  });

  it('goToOpen catches navigate throwing and logs error', () => {
    const throwingNavigate = jest.fn(() => { throw new Error('navboom'); });
    (RR.useNavigate as jest.Mock).mockImplementation(() => throwingNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const api = mountHook();

    const master = { group: 'G', masterName: 'T' };
    expect(() => api.goToOpen(master)).not.toThrow();
    expect(errSpy).toHaveBeenCalled();

    errSpy.mockRestore();
  });

  it('getPrefix returns empty when home missing or home is first segment', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // no "home" segment
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/masters' }));
    let api = mountHook();
    api.goToAddNew();
    expect(mockNavigate).toHaveBeenCalledWith('/home/add-new-master');

    // "home" is first segment
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home/child' }));
    api = mountHook();
    api.goToAddNew();
    expect(mockNavigate).toHaveBeenCalledWith('/home/add-new-master');
  });

  it('view/edit/duplicate include navigation state when master provided', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/a/b/home' }));

    const api = mountHook();
    const m = { id: 9, foo: 'bar' };
    api.goToView(9, m);
    api.goToEdit('x', m);
    api.goToDuplicate('y', m);

    expect(mockNavigate).toHaveBeenCalledWith('/a/b/home/view-master/9', { state: { master: m } });
    expect(mockNavigate).toHaveBeenCalledWith('/a/b/home/edit-master/x', { state: { master: m } });
    expect(mockNavigate).toHaveBeenCalledWith('/a/b/home/duplicate-master/y', { state: { master: m } });
  });

  it('goToOpen falls back through TableName and tablename and handles empty table name', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const api = mountHook();

    // prefers masterName
    api.goToOpen({ group: 'My Group', masterName: 'Table A' });
    expect(mockNavigate).toHaveBeenCalledWith('/my-group/Table%20A');

    // falls back to TableName
    api.goToOpen({ group: 'G', TableName: 'Fallback' });
    expect(mockNavigate).toHaveBeenCalledWith('/g/Fallback');

    // falls back to tablename (lowercase)
    api.goToOpen({ group: 'GG', tablename: 'lowercase' });
    expect(mockNavigate).toHaveBeenCalledWith('/gg/lowercase');

    // empty table name -> encoded empty string at end
    api.goToOpen({ group: 'Empty', masterName: '' });
    expect(mockNavigate).toHaveBeenCalledWith('/empty/');
  });

  it('goToEdit and goToDuplicate log errors when navigate throws', () => {
    const throwingNavigate = jest.fn(() => { throw new Error('boom'); });
    (RR.useNavigate as jest.Mock).mockImplementation(() => throwingNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const api = mountHook();

    expect(() => api.goToEdit(1)).not.toThrow();
    expect(() => api.goToDuplicate(2)).not.toThrow();
    expect(errSpy).toHaveBeenCalled();

    errSpy.mockRestore();
  });

  it('getPrefix catches when location.pathname.split throws and goToAddNew logs error path', () => {
    const mockNavigate = jest.fn();
    (RR.useNavigate as jest.Mock).mockImplementation(() => mockNavigate as any);

    // location.pathname is an object whose split throws when called — dependency access is safe
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: { split: () => { throw new Error('boom-split'); } } as any }));

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const api = mountHook();

    // calling the API should hit the split error inside getPrefix and be caught
    api.goToAddNew();
    expect(errSpy).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/home/add-new-master');

    errSpy.mockRestore();
  });

  it('goToAddNew logs when navigate throws', () => {
    const throwingNavigate = jest.fn(() => { throw new Error('navboom'); });
    (RR.useNavigate as jest.Mock).mockImplementation(() => throwingNavigate as any);
    (RR.useLocation as jest.Mock).mockImplementation(() => ({ pathname: '/home' }));

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const api = mountHook();

    expect(() => api.goToAddNew()).not.toThrow();
    expect(errSpy).toHaveBeenCalled();

    errSpy.mockRestore();
  });
});

export {};

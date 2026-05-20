import { convertUserModelToUser, convertUserModelsToUsers } from '../../src/utils/userConversionUtils';

describe('userConversionUtils', () => {
  test('converts basic model with numeric id and boolean selfreporting true', () => {
    const input: any = {
      id: '123',
      firstname: 'Alice',
      lastname: 'Smith',
      role: 'Admin',
      emailid: 'a@e.com',
      selfreporting: true,
      createdat: '2020-01-01',
      status: 'Active',
      isenabled: true,
    };

    const out = convertUserModelToUser(input);
    expect(out.id).toBe(123);
    expect(out.firstname).toBe('Alice');
    expect(out.phonenumber).toBe('');
    expect(out.selfreporting).toBe('true');
    expect(out.lastupdatedat).toBe('');
    expect(out.regions).toBeNull();
  });

  test.each([
    ['true', 'true'],
    ['1', 'true'],
    ['True', 'true'],
    ['TRUE', 'true'],
    ['false', 'false'],
    ['0', 'false'],
    ['False', 'false'],
    ['FALSE', 'false'],
  ])('parses string/number boolean-like selfreporting %p -> %p', (val, expected) => {
    const input: any = {
      id: '1',
      firstname: 'X',
      lastname: 'Y',
      role: 'R',
      emailid: 'e',
      selfreporting: val,
      createdat: '2020-01-01',
      status: 'S',
      isenabled: false,
    };

    const out = convertUserModelToUser(input);
    expect(out.selfreporting).toBe(expected);
  });

  test('unknown or empty selfreporting defaults to false', () => {
    const cases: any[] = [undefined, null, '', 'yes', 42];
    for (const val of cases) {
      const input: any = {
        id: '2',
        firstname: 'B',
        lastname: 'C',
        role: 'R',
        emailid: 'e',
        selfreporting: val,
        createdat: '2020-01-01',
        status: 'S',
        isenabled: false,
      };
      const out = convertUserModelToUser(input);
      expect(out.selfreporting).toBe('false');
    }
  });

  test('non-numeric id results in NaN (parseInt behaviour preserved)', () => {
    const input: any = {
      id: 'abc',
      firstname: 'N',
      lastname: 'M',
      role: 'R',
      emailid: 'e',
      selfreporting: false,
      createdat: '2020-01-01',
      status: 'S',
      isenabled: false,
    };
    const out = convertUserModelToUser(input);
    expect(Number.isNaN(out.id)).toBe(true);
  });

  test('optional fields default correctly to empty string or null', () => {
    const input: any = {
      id: '5',
      firstname: 'O',
      lastname: 'P',
      role: 'R',
      emailid: 'e',
      selfreporting: false,
      createdat: 'd',
      status: 'S',
      isenabled: true,
      // explicitly set some optional fields to undefined to exercise null coalescing
      phonenumber: undefined,
      department: undefined,
      reportingmanager: undefined,
      dottedorprojectmanager: undefined,
      lastupdatedat: undefined,
      createdby: undefined,
      lastupdatedby: undefined,
      transferedby: undefined,
      transferedto: undefined,
      transfereddate: undefined,
      regions: undefined,
      countries: undefined,
      divisions: undefined,
      groups: undefined,
      departments: undefined,
      class: undefined,
      subClass: undefined,
      permissions: undefined,
    };

    const out = convertUserModelToUser(input);
    expect(out.phonenumber).toBe('');
    expect(out.department).toBe('');
    expect(out.reportingmanager).toBe('');
    expect(out.dottedorprojectmanager).toBe('');
    expect(out.lastupdatedat).toBe('');
    expect(out.createdby).toBe('');
    expect(out.lastupdatedby).toBe('');
    expect(out.transferedby).toBe('');
    expect(out.transferedto).toBe('');
    expect(out.transfereddate).toBe('');
    expect(out.regions).toBeNull();
    expect(out.countries).toBeNull();
    expect(out.divisions).toBeNull();
    expect(out.groups).toBeNull();
    expect(out.departments).toBeNull();
    expect(out.class).toBeNull();
    expect(out.subClass).toBeNull();
    expect(out.permissions).toBeNull();
  });

  test('convertUserModelsToUsers deduplicates by id and maps all users', () => {
    const a: any = { id: '1', firstname: 'A', lastname: 'A', role: 'R', emailid: 'a', selfreporting: false, createdat: 'd', status: 'S', isenabled: true };
    const b: any = { id: '1', firstname: 'B', lastname: 'B', role: 'R', emailid: 'b', selfreporting: false, createdat: 'd', status: 'S', isenabled: true };
    const c: any = { id: '2', firstname: 'C', lastname: 'C', role: 'R', emailid: 'c', selfreporting: true, createdat: 'd', status: 'S', isenabled: false };

    const out = convertUserModelsToUsers([a, b, c]);
    // should dedupe '1' and contain two entries
    expect(out).toHaveLength(2);
    // ensure mapping applied
    const ids = out.map((u) => u.id);
    expect(ids).toContain(1);
    expect(ids).toContain(2);
  });

  test('handles undefined and empty id values during deduplication', () => {
    const a: any = { id: undefined, firstname: 'U1', lastname: 'L1', role: 'R', emailid: 'u1', selfreporting: false, createdat: 'd', status: 'S', isenabled: true };
    const b: any = { id: '', firstname: 'U2', lastname: 'L2', role: 'R', emailid: 'u2', selfreporting: false, createdat: 'd', status: 'S', isenabled: true };
    const c: any = { id: undefined, firstname: 'U3', lastname: 'L3', role: 'R', emailid: 'u3', selfreporting: true, createdat: 'd', status: 'S', isenabled: false };

    const out = convertUserModelsToUsers([a, b, c]);
    // undefined and '' normalize to the same key, so only one unique entry
    expect(out).toHaveLength(1);
  });

  test('convertUserModelToUser with missing id yields NaN id', () => {
    const input: any = {
      firstname: 'NoId',
      lastname: 'User',
      role: 'R',
      emailid: 'noid',
      selfreporting: false,
      createdat: 'd',
      status: 'S',
      isenabled: false,
    };
    const out = convertUserModelToUser(input as any);
    expect(Number.isNaN(out.id)).toBe(true);
  });

  test('falls back to 0 when parseInt returns nullish via stubbed global', () => {
    const originalParseInt = (global as any).parseInt;
    try {
      (global as any).parseInt = () => undefined;
      const input: any = { id: '999', firstname: 'Z', lastname: 'Z', role: 'R', emailid: 'z', selfreporting: false, createdat: 'd', status: 'S', isenabled: true };
      const out = convertUserModelToUser(input);
      expect(out.id).toBe(0);
    } finally {
      (global as any).parseInt = originalParseInt;
    }
  });
});

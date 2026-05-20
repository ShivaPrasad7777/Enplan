import axios from 'axios';

jest.mock('axios');
jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn((dbo, table, cols, filters) => ({ dbo, table, cols, filters })),
  createApiPayload: jest.fn((q) => ({ queries: q })),
  parseCsvToDtos: jest.fn((csvData, mapping, identity) => {
    // Simulate converting CSV arrays to DTOs using mapping keys order
    return csvData.map((row: any) => {
      const dto: any = {};
      Object.keys(mapping).forEach((k, i) => dto[k] = row[i]);
      return dto;
    });
  })
}));

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('userFetchService.fetchUserByEmail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.REACT_APP_DATA_API_URL;
  });

  // Require the module under test after mocks are in place so imports resolve to mocked helpers
  const { fetchUserByEmail } = require('../../src/services/userFetchService');

  test('returns user when response has data with key userinfo and records array', async () => {
    const resp = {
      data: {
        data: [ { key: 'user_management', value: { records: [{ id: 1, firstname: 'A', lastname: 'B', emailid: 'a@b.com', password: 'p' }] } } ]
      }
    };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('a@b.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(1);
    expect(user?.email).toBe('a@b.com');
    expect(mockedAxios.post).toHaveBeenCalled();
  });

  test('parses csvData using parseCsvToDtos when csvData present', async () => {
    const csvRow = ['2','C','D','c@d.com','pw'];
    const resp = { data: { data: [ { key: 'user_management', value: { csvData: [csvRow] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('c@d.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(Number(csvRow[0]));
    expect(user?.firstname).toBe(csvRow[1]);
    expect(user?.lastname).toBe(csvRow[2]);
    expect(user?.email).toBe(csvRow[3]);
  });

  test('falls back to root.sqlResults[0].records when top-level records missing', async () => {
    const resp = { data: { data: [], sqlResults: [ { records: [{ id: 3, firstname: 'E', lastname: 'F', emailid: 'e@f.com', password: 'pw' }] } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('e@f.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(3);
    expect(user?.firstname).toBe('E');
  });

  test('returns null when no records anywhere', async () => {
    const resp = { data: { data: [] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('no@one.com');
    expect(user).toBeNull();
  });

  test('handles different casing for fields and missing password => null', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: { records: [{ Id: 4, FirstName: 'G', LastName: 'H', EmailId: 'g@h.com' }] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('g@h.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(4);
    expect(user?.firstname).toBe('G');
    expect(user?.password).toBeNull();
  });

  test('returns null on axios error and logs the error', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedAxios.post.mockRejectedValueOnce(new Error('network'));

    const user = await fetchUserByEmail('x@y.com');
    expect(user).toBeNull();
    expect(consoleSpy).toHaveBeenCalledWith(expect.stringContaining('Failed to fetch user by email'), 'x@y.com', expect.any(Error));
    consoleSpy.mockRestore();
  });

  test('uses REACT_APP_DATA_API_URL when provided for API_URL and calls api utils', async () => {
    process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
    const apiUtils = require('commonApp/apiServiceUtils');
    const resp = { data: { data: [ { key: 'user_management', value: { records: [{ id: 8, firstname: 'L', lastname: 'M', emailid: 'l@m.com', password: 'pw' }] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('l@m.com');
    expect(user).not.toBeNull();
    expect(mockedAxios.post).toHaveBeenCalledWith('https://api.example.com/api/v1/data/Data/ExecuteSqlQueries', expect.any(Object));
    expect(apiUtils.createSqlQueryConfig).toHaveBeenCalled();
    expect(apiUtils.createApiPayload).toHaveBeenCalled();
  });

  test('handles when entry.value is already an array', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: [{ id: 9, firstname: 'N', lastname: 'O', emailid: 'n@o.com', password: 'pw' }] } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('n@o.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(9);
    expect(user?.firstname).toBe('N');
  });

  test('returns empty strings for missing name/email fields and null password', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: { records: [{ id: 10 }] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('missing@fields');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(10);
    expect(user?.firstname).toBe('');
    expect(user?.lastname).toBe('');
    expect(user?.email).toBe('');
    expect(user?.password).toBeNull();
  });

  test('csvData present but not an array falls back to sqlResults', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: { csvData: 'not-an-array' } } ], sqlResults: [ { records: [{ id: 11, firstname: 'P', lastname: 'Q', emailid: 'p@q.com' }] } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('p@q.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(11);
  });

  test('root.data not an array (object) still uses sqlResults fallback', async () => {
    const resp = { data: { data: { key: 'user_management', value: { records: [{ id: 12, firstname: 'R', lastname: 'S', emailid: 'r@s.com' }] } }, sqlResults: [ { records: [{ id: 13, firstname: 'T', lastname: 'U', emailid: 't@u.com' }] } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('t@u.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(13);
  });

  test('handles entry.value.records present but not an array -> returns null', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: { records: { id: 20, firstname: 'X' } } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('x@x.com');
    expect(user).toBeNull();
  });

  test('handles underscore and alternate casing keys including Password', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: { records: [{ Id: 21, First_Name: 'AA', Last_name: 'BB', eMail: 'aa@bb.com', Password: 'secret' }] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('aa@bb.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(21);
    expect(user?.firstname).toBe('AA');
    expect(user?.lastname).toBe('BB');
    expect(user?.email).toBe('aa@bb.com');
    expect(user?.password).toBe('secret');
  });

  test('parseCsvToDtos transform argument is invoked (covers inline identity transform)', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    // Make parseCsvToDtos call the transform function we pass from the source
    apiUtils.parseCsvToDtos.mockImplementationOnce((csvData: any, mapping: any, transform: any) => {
      return csvData.map((row: any) => {
        const dto: any = {};
        Object.keys(mapping).forEach((k: any, i: number) => dto[k] = row[i]);
        return transform(dto);
      });
    });

    const csvRow = ['30','Z','Y','z@y.com','pw2'];
    const resp = { data: { data: [ { key: 'user_management', value: { csvData: [csvRow] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('z@y.com');
    expect(user).not.toBeNull();
    expect(user?.email).toBe('z@y.com');
  });

  test('id falls back to 0 when no id or Id present', async () => {
    const resp = { data: { data: [ { key: 'user_management', value: { records: [{ firstname: 'NoId', lastname: 'Z', emailid: 'noid@a.com' }] } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('noid@a.com');
    expect(user).not.toBeNull();
    expect(user?.id).toBe(0);
  });

  test('sqlResults present but records not array -> returns null', async () => {
    const resp = { data: { data: [], sqlResults: [ { records: { id: 99 } } ] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const user = await fetchUserByEmail('no@one.com');
    expect(user).toBeNull();
  });
});

export {};

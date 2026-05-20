import { jest } from '@jest/globals';
import { fetchPlanningLevelsFromApi, planningLevelsToDropdownOptions } from '../../src/services/planningLevelService';

// Mock the external utility module used by the service
jest.mock('commonApp/apiServiceUtils', () => ({
  makeDataApiCall: jest.fn(),
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn(),
}));

import { makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

const mockedMakeDataApiCall = makeDataApiCall as jest.MockedFunction<typeof makeDataApiCall>;
const mockedParseCsvToDtos = parseCsvToDtos as jest.MockedFunction<typeof parseCsvToDtos>;
const mockedCreateSqlQueryConfig = createSqlQueryConfig as jest.MockedFunction<typeof createSqlQueryConfig>;
const mockedCreateApiPayload = createApiPayload as jest.MockedFunction<typeof createApiPayload>;

describe('planningLevelService', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('fetchPlanningLevelsFromApi - success path returns mapped models', async () => {
    // Arrange: simulate API returning CSV-like array (length > 1)
    mockedMakeDataApiCall.mockResolvedValue(['header', 'row1'] as any);

    // parseCsvToDtos will convert rows to DTOs
    mockedParseCsvToDtos.mockReturnValue([
      { Id: 1, LevelName: 'Level One' },
      { Id: 2, LevelName: 'Level Two' },
    ] as any);

    // createSqlQueryConfig/createApiPayload are called by the service - provide simple mocks
    mockedCreateSqlQueryConfig.mockReturnValue({} as any);
    mockedCreateApiPayload.mockReturnValue({} as any);

    // Act
    const result = await fetchPlanningLevelsFromApi();

    // Assert: models mapped correctly
    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ id: '1', levelName: 'Level One' });
    expect(result[1]).toEqual({ id: '2', levelName: 'Level Two' });

    // Ensure that helpers were called
    expect(mockedCreateSqlQueryConfig).toHaveBeenCalled();
    expect(mockedCreateApiPayload).toHaveBeenCalled();
    expect(mockedMakeDataApiCall).toHaveBeenCalled();
    expect(mockedParseCsvToDtos).toHaveBeenCalled();
  });

  test('fetchPlanningLevelsFromApi - short/empty csv array returns empty list', async () => {
    mockedMakeDataApiCall.mockResolvedValue([] as any);

    const result = await fetchPlanningLevelsFromApi();

    expect(result).toEqual([]);

    // also test when array length === 1
    mockedMakeDataApiCall.mockResolvedValue(['onlyHeader'] as any);
    const result2 = await fetchPlanningLevelsFromApi();
    expect(result2).toEqual([]);
  });

  test('fetchPlanningLevelsFromApi - api error is caught and returns empty array', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedMakeDataApiCall.mockRejectedValue(new Error('network failure'));

    const result = await fetchPlanningLevelsFromApi();

    expect(result).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  test('fetchPlanningLevelsFromApi - handles DTOs with null/undefined fields', async () => {
    mockedMakeDataApiCall.mockResolvedValue(['h', 'r'] as any);
    // DTOs missing values should map to empty strings
    mockedParseCsvToDtos.mockReturnValue([
      { Id: undefined, LevelName: undefined },
    ] as any);

    const result = await fetchPlanningLevelsFromApi();

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ id: '', levelName: '' });
  });

  test('planningLevelsToDropdownOptions - maps levels to options and handles empty list', () => {
    const levels = [
      { id: '10', levelName: 'Top' },
      { id: '20', levelName: 'Bottom' },
    ];

    const options = planningLevelsToDropdownOptions(levels as any);
    expect(options).toEqual([
      { value: '10', label: 'Top' },
      { value: '20', label: 'Bottom' },
    ]);

    expect(planningLevelsToDropdownOptions([])).toEqual([]);
  });
});

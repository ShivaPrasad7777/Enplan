import { jest } from '@jest/globals';

// Mock dependencies: serviceUtils.makeSaveApiCall and saveServiceUtils.quoteString
jest.mock('../../src/services/serviceUtils', () => ({
  makeSaveApiCall: jest.fn(),
}));
jest.mock('../../src/utils/saveServiceUtils', () => ({
  quoteString: (s: any) => `"${String(s)}"`,
}));

import { makeSaveApiCall } from '../../src/services/serviceUtils';
import { saveReportingStructure, validateReportingStructureData } from '../../src/services/reportingStructureSaveService';

describe('reportingStructureSaveService', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('validateReportingStructureData: collects required and business errors', () => {
    const data = [
      // missing email should trigger Email is required
      { userId: 1, userName: 'Alice', email: '', selfReporting: true },
      // selfReporting false and missing reportingManager
      { userId: 2, userName: 'Bob', email: 'bob@example.com', selfReporting: false },
      // reportingManager equals user email -> self reference
      { userId: 3, userName: 'Carol', email: 'carol@example.com', selfReporting: false, reportingManager: 'carol@example.com' },
      // dottedLineManager equals userName -> self reference
      { userId: 4, userName: 'Danny', email: 'danny@example.com', selfReporting: false, reportingManager: 'manager@example.com', dottedLineManager: 'Danny' },
    ] as any;

    const errors = validateReportingStructureData(data as any);
    // Expect at least four reported issues across rows
    expect(errors.length).toBeGreaterThanOrEqual(4);

    const messages = errors.map((e) => e.error);
    expect(messages).toEqual(expect.arrayContaining([
      'Email is required',
      'Reporting manager is required when self reporting is disabled',
      'User cannot be their own reporting manager',
      'User cannot be their own dotted line manager',
    ]));
  });

  test('saveReportingStructure throws on empty input', async () => {
    await expect(saveReportingStructure([])).rejects.toThrow('No reporting structure data to save');
  });

  test('saveReportingStructure calls makeSaveApiCall and returns success', async () => {
    (makeSaveApiCall as jest.Mock).mockResolvedValue(undefined);

    const payload = [
      { userId: 1, userName: 'Selfy', email: 'selfy@example.com', selfReporting: true },
      { userId: 2, userName: 'Eve', email: 'eve@example.com', selfReporting: false, reportingManager: 'mgr@example.com', dottedLineManager: 'dotted@example.com' },
    ] as any;

    const res = await saveReportingStructure(payload);

    expect(res).toEqual({ success: true, savedCount: 2, message: 'Reporting structure updated successfully' });
    // makeSaveApiCall called once with body containing csvData and tableName
    expect(makeSaveApiCall).toHaveBeenCalledTimes(1);
    const callArg = (makeSaveApiCall as jest.Mock).mock.calls[0][0];
    expect(callArg.tableName).toBe('user_management');
    expect(Array.isArray(callArg.csvData)).toBe(true);
    // csvData should include header + two rows
    expect(callArg.csvData.length).toBe(3);
    // ensure header is correct
    expect(callArg.csvData[0]).toBe('_ops|emailid|selfreporting|reportingmanager|dottedorprojectmanager');
    // ensure Self is present for selfReporting true (quoteString wraps it with quotes)
    expect(callArg.csvData.join('|')).toContain('"Self"');
    expect(callArg.uniqueColumn).toBe('emailid');
  });

  test('saveReportingStructure rethrows makeSaveApiCall error as Error', async () => {
    (makeSaveApiCall as jest.Mock).mockRejectedValue(new Error('API failed'));

    const payload = [
      { userId: 5, userName: 'Fail', email: 'fail@example.com', selfReporting: true },
    ] as any;

    await expect(saveReportingStructure(payload)).rejects.toThrow('API failed');
  });
});

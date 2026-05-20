import { jest } from '@jest/globals';

// Mock the nifiApiService used by the module under test.
jest.mock('../../../src/api/nifi/nifiApiService', () => {
  return {
    nifiApiService: {
      analyzeProcessorConfig: jest.fn(),
      createProcessorVerificationRequest: jest.fn(),
      getProcessorVerificationRequest: jest.fn(),
      deleteProcessorVerificationRequest: jest.fn()
    }
  };
});

import { nifiApiService } from '../../../src/api/nifi/nifiApiService';
import { handleProcessorVerification } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxVerificationHandler';

describe('ProcessGroupBoxVerificationHandler', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('successfully verifies and extracts explanations (covers many extract branches and cleanup failure)', async () => {
    // Override setTimeout to immediately invoke callbacks so polling completes quickly
    const originalSetTimeout = (global as any).setTimeout;
    (global as any).setTimeout = (cb: any) => { cb(); return 0 as any; };
    // analysisResponse includes configurationAnalysis.results and explanation
    (nifiApiService.analyzeProcessorConfig as jest.Mock).mockResolvedValue({
      configurationAnalysis: {
        results: [
          { explanation: 'analysis-exp-1' },
          { result: { explanation: 'analysis-nested' } }
        ]
      },
      explanation: 'overall-analysis'
    });

    // create returns nested request.requestId path
    (nifiApiService.createProcessorVerificationRequest as jest.Mock).mockResolvedValue({
      request: { requestId: 'req-1' }
    });

    // getProcessorVerificationRequest resolves once with a request containing various shapes
    (nifiApiService.getProcessorVerificationRequest as jest.Mock).mockResolvedValue({
      request: {
        complete: true,
        results: [
          { explanation: 'res-expl-1' },
          { outcome: 'INVALID', explanation: 'res-invalid' },
          { result: { explanation: 'res-nested' } }
        ],
        result: { explanation: 'req-result-expl' }
      }
    });

    // Force delete to fail to hit the cleanup catch branch
    (nifiApiService.deleteProcessorVerificationRequest as jest.Mock).mockRejectedValue(new Error('delete-failed'));

    const context: any = {
      processorId: ' proc-1 ', // include surrounding spaces to test trim()
      properties: { a: 'b' },
      setIsVerifying: jest.fn(),
      setVerificationResult: jest.fn()
    };

    const promise = handleProcessorVerification(context);
    await promise;

    // Restore original setTimeout
    (global as any).setTimeout = originalSetTimeout;

    // setIsVerifying called true at start and false at end
    expect(context.setIsVerifying).toHaveBeenCalled();
    expect((context.setIsVerifying as jest.Mock).mock.calls[0][0]).toBe(true);
    expect((context.setIsVerifying as jest.Mock).mock.calls.slice(-1)[0][0]).toBe(false);

    // setVerificationResult called once with expected structure
    expect(context.setVerificationResult).toHaveBeenCalled();
    const calls = (context.setVerificationResult as jest.Mock).mock.calls;
    const resultArg = calls[calls.length - 1][0];
    expect(resultArg).toBeTruthy();
    expect(resultArg.analysis).toBeDefined();
    expect(resultArg.verification).toBeDefined();
    expect(Array.isArray(resultArg.explanations)).toBe(true);

    // Ensure extracted explanations include the multiple sources we provided
    expect(resultArg.explanations).toEqual(
      expect.arrayContaining([
        'res-expl-1',
        'res-invalid',
        'res-nested',
        'req-result-expl',
        'analysis-exp-1',
        'analysis-nested',
        'overall-analysis'
      ])
    );

    // delete attempted with trimmed processorId and requestId
    expect(nifiApiService.deleteProcessorVerificationRequest).toHaveBeenCalledWith('proc-1', 'req-1');
  });

  it('throws when verification request id not found and sets error result', async () => {
    // analyze resolves but create returns no id
    (nifiApiService.analyzeProcessorConfig as jest.Mock).mockResolvedValue({ results: [] });
    (nifiApiService.createProcessorVerificationRequest as jest.Mock).mockResolvedValue({});
    (nifiApiService.deleteProcessorVerificationRequest as jest.Mock).mockResolvedValue(undefined);

    const context: any = {
      processorId: 'proc-2',
      properties: {},
      setIsVerifying: jest.fn(),
      setVerificationResult: jest.fn()
    };

    await handleProcessorVerification(context);

    // setVerificationResult should have been called with an error message from thrown Error
    expect(context.setVerificationResult).toHaveBeenCalled();
    const calls = (context.setVerificationResult as jest.Mock).mock.calls;
    const arg = calls[calls.length - 1][0];
    expect(arg.error).toMatch(/Verification request ID not found in response/);

    // delete should not be called because verificationRequestId was null
    expect(nifiApiService.deleteProcessorVerificationRequest).not.toHaveBeenCalled();
  });

  it('handles polling 404 by setting verification error and cleaning up', async () => {
    const originalSetTimeout = (global as any).setTimeout;
    (global as any).setTimeout = (cb: any) => { cb(); return 0 as any; };
    (nifiApiService.analyzeProcessorConfig as jest.Mock).mockResolvedValue({ results: [] });
    (nifiApiService.createProcessorVerificationRequest as jest.Mock).mockResolvedValue({ request: { requestId: 'req-404' } });

    // Simulate polling throwing a 404 response
    (nifiApiService.getProcessorVerificationRequest as jest.Mock).mockRejectedValue({ response: { status: 404 } });
    (nifiApiService.deleteProcessorVerificationRequest as jest.Mock).mockResolvedValue(undefined);

    const context: any = {
      processorId: 'proc-3',
      properties: {},
      setIsVerifying: jest.fn(),
      setVerificationResult: jest.fn()
    };

    const p = handleProcessorVerification(context);
    await p;

    (global as any).setTimeout = originalSetTimeout;

    expect(context.setVerificationResult).toHaveBeenCalled();
    const calls = (context.setVerificationResult as jest.Mock).mock.calls;
    const arg = calls[calls.length - 1][0];
    expect(arg.error).toBe('Verification request not found');

    // Cleanup should have been attempted with the request id
    expect(nifiApiService.deleteProcessorVerificationRequest).toHaveBeenCalledWith('proc-3', 'req-404');
  });
});

import {
  extractApiErrorInfo,
  formatErrorMessage,
  handleApiCall,
  handleToggleWithRollback,
} from '../../src/utils/apiErrorHandling';

describe('apiErrorHandling utilities', () => {
  let consoleLogSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('extractApiErrorInfo', () => {
    it('handles primitive errors', () => {
      const info = extractApiErrorInfo('simple error');
      expect(info.message).toBe('simple error');
      expect(info.errorCode).toBeUndefined();
      expect(info.statusCode).toBeUndefined();
    });

    it('extracts message, errorCode and status from error object', () => {
      const err = { message: 'Bad', errorCode: 'E123', response: { status: 502 } };
      const info = extractApiErrorInfo(err);
      expect(info.message).toBe('Bad');
      expect(info.errorCode).toBe('E123');
      expect(info.statusCode).toBe(502);
    });

    it('falls back to responseData.errorCode when errorCode not set', () => {
      const err = { message: 'NoCode', responseData: { errorCode: 404 } } as any;
      const info = extractApiErrorInfo(err);
      expect(info.message).toBe('NoCode');
      expect(info.errorCode).toBe(404);
    });
  });

  describe('formatErrorMessage', () => {
    it('includes error code when present', () => {
      const err = { message: 'm', errorCode: 'X' };
      const formatted = formatErrorMessage('Op', err);
      expect(formatted).toContain('Op: m');
      expect(formatted).toContain('(code: X)');
    });

    it('omits code when not present', () => {
      const err = { message: 'm' };
      const formatted = formatErrorMessage('Op', err);
      expect(formatted).toBe('Op: m');
    });
  });

  describe('handleApiCall', () => {
    it('returns result and calls onSuccess when apiCall resolves and logs when enabled', async () => {
      const apiCall = jest.fn().mockResolvedValue({ data: 'ok' });
      const onSuccess = jest.fn();

      const result = await handleApiCall(apiCall, 'TestOp', onSuccess, undefined, true);

      expect(result).toEqual({ data: 'ok' });
      expect(onSuccess).toHaveBeenCalledWith({ data: 'ok' });
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('does not log response when logResponse is false', async () => {
      const apiCall = jest.fn().mockResolvedValue('silent');
      const onSuccess = jest.fn();

      const result = await handleApiCall(apiCall, 'SilentOp', onSuccess, undefined, false);
      expect(result).toBe('silent');
      expect(onSuccess).toHaveBeenCalled();
      expect(consoleLogSpy).not.toHaveBeenCalled();
    });

    it('handles rejection, logs response details and calls onError returning null', async () => {
      const error = { message: 'boom', response: { data: { err: true }, status: 400 } };
      const apiCall = jest.fn().mockRejectedValue(error);
      const onError = jest.fn();

      const result = await handleApiCall(apiCall, 'FailOp', undefined, onError, true);

      expect(result).toBeNull();
      expect(onError).toHaveBeenCalledWith(error);
      // console.error should be called at least for error and response details
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('handles rejection without response property', async () => {
      const error = { message: 'nomar' };
      const apiCall = jest.fn().mockRejectedValue(error);
      const onError = jest.fn();

      const result = await handleApiCall(apiCall, 'NoResp', undefined, onError, true);

      expect(result).toBeNull();
      expect(onError).toHaveBeenCalledWith(error);
      // should not attempt to read response.data/status since missing
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('handles success when onSuccess is not provided', async () => {
      const apiCall = jest.fn().mockResolvedValue('ok-no-callback');

      const result = await handleApiCall(apiCall, 'NoCallback', undefined, undefined, true);

      expect(result).toBe('ok-no-callback');
      // onSuccess absent should not throw; logging occurs
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('handles rejection when onError is not provided', async () => {
      const error = { message: 'noHandler' };
      const apiCall = jest.fn().mockRejectedValue(error);

      const result = await handleApiCall(apiCall, 'NoErrCb', undefined, undefined, true);

      expect(result).toBeNull();
      // onError absent should not throw; error still logged
      expect(consoleErrorSpy).toHaveBeenCalled();
    });

    it('uses default logResponse when omitted', async () => {
      const apiCall = jest.fn().mockResolvedValue('default-log');

      // call without the optional onSuccess, onError and logResponse args
      const result = await handleApiCall(apiCall, 'DefaultLog');

      expect(result).toBe('default-log');
      // default should log the success
      expect(consoleLogSpy).toHaveBeenCalled();
    });

    it('extractApiErrorInfo handles null and numeric errorCode', () => {
      const e1 = null as any;
      const info1 = extractApiErrorInfo(e1);
      expect(info1.message).toBe('null');

      const e2 = { message: 'm2', errorCode: 500 } as any;
      const info2 = extractApiErrorInfo(e2);
      expect(info2.errorCode).toBe(500);
    });
  });

  describe('handleToggleWithRollback', () => {
    it('returns immediately for negative index', async () => {
      const items: any[] = [];
      const setItems = jest.fn();
      await handleToggleWithRollback(items, setItems, -1, true, 'enabled' as any, async () => {}, () => {}, 'Op');
      expect(setItems).not.toHaveBeenCalled();
    });

    it('performs optimistic update and calls reloadData on success, preserving is_enable when present', async () => {
      const items = [{ id: 1, enabled: false, is_enable: false }];
      const setItems = jest.fn();
      const apiCall = jest.fn().mockResolvedValue(undefined);
      const reloadData = jest.fn().mockResolvedValue(undefined);

      await handleToggleWithRollback(items, setItems, 0, true, 'enabled', apiCall, () => {}, 'ToggleOp', reloadData);

      // First call is optimistic update
      expect(setItems).toHaveBeenCalledTimes(1);
      const optimistic = setItems.mock.calls[0][0];
      expect(optimistic[0].enabled).toBe(true);
      // is_enable should also have been updated when present
      expect((optimistic[0] as any).is_enable).toBe(true);
      // reloadData should be called
      expect(reloadData).toHaveBeenCalled();
      expect(consoleDebugSpy).toHaveBeenCalled();
    });

    it('rolls back and calls errorHandler when apiCall fails', async () => {
      const prev = { id: 2, enabled: false };
      const items = [prev];
      const setItems = jest.fn();
      const apiError = { message: 'bad', errorCode: 'E5' };
      const apiCall = jest.fn().mockRejectedValue(apiError);
      const errorHandler = jest.fn();

      await handleToggleWithRollback(items, setItems, 0, true, 'enabled', apiCall, errorHandler, 'ToggleFail');

      // optimistic update then rollback
      expect(setItems).toHaveBeenCalledTimes(2);
      const optimistic = setItems.mock.calls[0][0];
      expect(optimistic[0].enabled).toBe(true);
      const rolledBack = setItems.mock.calls[1][0];
      expect(rolledBack[0]).toEqual(prev);
      // error handler should receive formatted message containing original message and code
      expect(errorHandler).toHaveBeenCalled();
      const msg = errorHandler.mock.calls[0][0];
      expect(msg).toContain('Failed to update status');
      expect(msg).toContain('bad');
      expect(msg).toContain('E5');
    });

    it('does not add is_enable when original item has no is_enable property', async () => {
      const items = [{ id: 3, enabled: false }];
      const setItems = jest.fn();
      const apiCall = jest.fn().mockResolvedValue(undefined);

      await handleToggleWithRollback(items, setItems, 0, true, 'enabled', apiCall, () => {}, 'NoIsEnable');

      const optimistic = setItems.mock.calls[0][0];
      expect(optimistic[0].enabled).toBe(true);
      expect((optimistic[0] as any).is_enable).toBeUndefined();
    });
  });
});

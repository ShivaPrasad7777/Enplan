import { handleValidationApiResponse, handleValidationApiError } from '../../src/utils/validationResponseUtils';

describe('validationResponseUtils', () => {
  describe('handleValidationApiResponse', () => {
    it('calls onSuccess when response.success is true', () => {
      const onSuccess = jest.fn();
      const onError = jest.fn();
      const response = { success: true };

      handleValidationApiResponse(response, 'ok', onSuccess, onError);

      expect(onSuccess).toHaveBeenCalledTimes(1);
      expect(onSuccess).toHaveBeenCalledWith('ok');
      expect(onError).not.toHaveBeenCalled();
    });

    it('calls onError with response.message when success is false and message exists', () => {
      const onSuccess = jest.fn();
      const onError = jest.fn();
      const response = { success: false, message: 'bad' };

      handleValidationApiResponse(response, 'ok', onSuccess, onError);

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith('bad');
      expect(onSuccess).not.toHaveBeenCalled();
    });

    it('calls onError with default message when response is undefined', () => {
      const onSuccess = jest.fn();
      const onError = jest.fn();

      // @ts-ignore test passing undefined
      handleValidationApiResponse(undefined, 'ok', onSuccess, onError);

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith('validation Failed');
      expect(onSuccess).not.toHaveBeenCalled();
    });

    it('calls onError with default message when message is missing', () => {
      const onSuccess = jest.fn();
      const onError = jest.fn();
      const response = { success: false };

      handleValidationApiResponse(response, 'ok', onSuccess, onError);

      expect(onError).toHaveBeenCalledTimes(1);
      expect(onError).toHaveBeenCalledWith('validation Failed');
      expect(onSuccess).not.toHaveBeenCalled();
    });
  });

  describe('handleValidationApiError', () => {
    it('logs the error and calls onError with default message', () => {
      const onError = jest.fn();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      handleValidationApiError(new Error('boom'), onError);

      expect(consoleErrorSpy).toHaveBeenCalled();
      expect(onError).toHaveBeenCalledWith('validation Failed');

      consoleErrorSpy.mockRestore();
    });

    it('handles non-Error throwables gracefully', () => {
      const onError = jest.fn();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // pass a string instead of Error
      handleValidationApiError('something went wrong', onError);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Validation API error:', 'something went wrong');
      expect(onError).toHaveBeenCalledWith('validation Failed');

      consoleErrorSpy.mockRestore();
    });
  });
});

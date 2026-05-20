import { createValidationHandlers, handleValidationResponse } from '../../src/utils/validationHandlers';

describe('validationHandlers utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createValidationHandlers', () => {
    it('calls showSuccess and sets success true', () => {
      const showSuccess = jest.fn();
      const showError = jest.fn();
      const setIsValidationSuccessful = jest.fn();

      const handlers = createValidationHandlers(showSuccess, showError, setIsValidationSuccessful);

      handlers.handleValidationSuccess('ok');

      expect(showSuccess).toHaveBeenCalledWith('ok');
      expect(setIsValidationSuccessful).toHaveBeenCalledWith(true);
      expect(showError).not.toHaveBeenCalled();
    });

    it('calls showError and sets success false', () => {
      const showSuccess = jest.fn();
      const showError = jest.fn();
      const setIsValidationSuccessful = jest.fn();

      const handlers = createValidationHandlers(showSuccess, showError, setIsValidationSuccessful);

      handlers.handleValidationError('bad');

      expect(showError).toHaveBeenCalledWith('bad');
      expect(setIsValidationSuccessful).toHaveBeenCalledWith(false);
      expect(showSuccess).not.toHaveBeenCalled();
    });
  });

  describe('handleValidationResponse', () => {
    const opName = 'OP';
    let successHandler: jest.Mock<any, any>;
    let errorHandler: jest.Mock<any, any>;
    let handlers: any;

    beforeEach(() => {
      successHandler = jest.fn();
      errorHandler = jest.fn();
      handlers = {
        handleValidationSuccess: successHandler,
        handleValidationError: errorHandler
      };
      // silence console logs to avoid noisy test output
      jest.spyOn(console, 'log').mockImplementation(() => {});
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('calls success handler when api returns success true', async () => {
      const api = jest.fn().mockResolvedValue({ success: true, data: 123 });
      const messages = { successMessage: 'S', failureMessage: 'F' };

      await handleValidationResponse(api, handlers, messages, opName);

      expect(api).toHaveBeenCalled();
      expect(successHandler).toHaveBeenCalledWith('S');
      expect(errorHandler).not.toHaveBeenCalled();
    });

    it('calls error handler when api returns success false', async () => {
      const api = jest.fn().mockResolvedValue({ success: false });
      const messages = { successMessage: 'S', failureMessage: 'F' };

      await handleValidationResponse(api, handlers, messages, opName);

      expect(api).toHaveBeenCalled();
      expect(errorHandler).toHaveBeenCalledWith('F');
      expect(successHandler).not.toHaveBeenCalled();
    });

    it('handles thrown error and calls error handler', async () => {
      const api = jest.fn().mockRejectedValue(new Error('boom'));
      const messages = { successMessage: 'S', failureMessage: 'F' };

      await handleValidationResponse(api, handlers, messages, opName);

      expect(api).toHaveBeenCalled();
      expect(errorHandler).toHaveBeenCalledWith('F');
      expect(successHandler).not.toHaveBeenCalled();
    });

    it('handles response missing success property (treated as falsy)', async () => {
      const api = jest.fn().mockResolvedValue({});
      const messages = { successMessage: 'S', failureMessage: 'F' };

      await handleValidationResponse(api, handlers, messages, opName);

      expect(errorHandler).toHaveBeenCalledWith('F');
      expect(successHandler).not.toHaveBeenCalled();
    });
  });
});

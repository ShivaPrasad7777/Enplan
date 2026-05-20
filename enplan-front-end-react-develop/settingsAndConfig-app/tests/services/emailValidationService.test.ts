import { validateEmailCredentials, EmailValidationRequest, EmailValidationResponse } from '../../src/services/emailValidationService';
import * as validationUtils from '../../src/services/validationUtils';

jest.mock('../../src/services/validationUtils');

const mockedValidateUsingEndpoint = validationUtils.validateUsingEndpoint as jest.MockedFunction<typeof validationUtils.validateUsingEndpoint>;

describe('emailValidationService', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('validateEmailCredentials', () => {
    const baseRequest: EmailValidationRequest = {
      apiToken: 'test-api-token-123',
      fromEmail: 'test@example.com',
    };

    it('should return success when validateUsingEndpoint resolves with success true', async () => {
      const mockResponse: EmailValidationResponse = {
        success: true,
        message: 'Mailersend credentials are valid',
      };
      mockedValidateUsingEndpoint.mockResolvedValue(mockResponse);

      const result = await validateEmailCredentials(baseRequest);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Mailersend credentials are valid');
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledTimes(1);
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        baseRequest,
        {
          successMessage: 'Mailersend credentials are valid',
          failureMessage: 'Email validation failed',
          completedMessage: 'Email validation completed',
        },
        'Email'
      );
    });

    it('should return failure when validateUsingEndpoint resolves with success false', async () => {
      const mockResponse: EmailValidationResponse = {
        success: false,
        message: 'Email validation failed',
      };
      mockedValidateUsingEndpoint.mockResolvedValue(mockResponse);

      const result = await validateEmailCredentials(baseRequest);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Email validation failed');
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledTimes(1);
    });

    it('should propagate error when validateUsingEndpoint throws an error', async () => {
      const errorMessage = 'Network error: Connection timeout';
      mockedValidateUsingEndpoint.mockRejectedValue(new Error(errorMessage));

      await expect(validateEmailCredentials(baseRequest)).rejects.toThrow(errorMessage);
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledTimes(1);
    });

    it('should handle error with custom message when validateUsingEndpoint throws', async () => {
      const customError = new Error('Invalid API token provided');
      mockedValidateUsingEndpoint.mockRejectedValue(customError);

      await expect(validateEmailCredentials(baseRequest)).rejects.toThrow('Invalid API token provided');
    });

    it('should call validateUsingEndpoint with correct parameters for different request data', async () => {
      const differentRequest: EmailValidationRequest = {
        apiToken: 'different-token-456',
        fromEmail: 'another@test.com',
      };
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'Valid' });

      await validateEmailCredentials(differentRequest);

      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        differentRequest,
        {
          successMessage: 'Mailersend credentials are valid',
          failureMessage: 'Email validation failed',
          completedMessage: 'Email validation completed',
        },
        'Email'
      );
    });

    it('should handle request with empty apiToken', async () => {
      const requestWithEmptyToken: EmailValidationRequest = {
        apiToken: '',
        fromEmail: 'test@example.com',
      };
      mockedValidateUsingEndpoint.mockResolvedValue({ success: false, message: 'Invalid token' });

      const result = await validateEmailCredentials(requestWithEmptyToken);

      expect(result.success).toBe(false);
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        requestWithEmptyToken,
        expect.any(Object),
        'Email'
      );
    });

    it('should handle request with empty fromEmail', async () => {
      const requestWithEmptyEmail: EmailValidationRequest = {
        apiToken: 'test-token',
        fromEmail: '',
      };
      mockedValidateUsingEndpoint.mockResolvedValue({ success: false, message: 'Invalid email' });

      const result = await validateEmailCredentials(requestWithEmptyEmail);

      expect(result.success).toBe(false);
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        requestWithEmptyEmail,
        expect.any(Object),
        'Email'
      );
    });

    it('should handle request with special characters in apiToken', async () => {
      const requestWithSpecialChars: EmailValidationRequest = {
        apiToken: 'token-with-special-chars-!@#$%^&*()',
        fromEmail: 'test@example.com',
      };
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'Valid' });

      const result = await validateEmailCredentials(requestWithSpecialChars);

      expect(result.success).toBe(true);
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        requestWithSpecialChars,
        expect.any(Object),
        'Email'
      );
    });

    it('should handle request with complex email address', async () => {
      const requestWithComplexEmail: EmailValidationRequest = {
        apiToken: 'test-token',
        fromEmail: 'user+tag@subdomain.example.co.uk',
      };
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'Valid' });

      const result = await validateEmailCredentials(requestWithComplexEmail);

      expect(result.success).toBe(true);
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        requestWithComplexEmail,
        expect.any(Object),
        'Email'
      );
    });

    it('should handle error that is not an Error instance', async () => {
      const stringError = 'String error message';
      mockedValidateUsingEndpoint.mockRejectedValue(stringError);

      await expect(validateEmailCredentials(baseRequest)).rejects.toBe(stringError);
    });

    it('should handle error with undefined message', async () => {
      const errorWithoutMessage = new Error();
      errorWithoutMessage.message = undefined as any;
      mockedValidateUsingEndpoint.mockRejectedValue(errorWithoutMessage);

      await expect(validateEmailCredentials(baseRequest)).rejects.toThrow();
    });

    it('should verify all default messages are passed correctly', async () => {
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'Success' });

      await validateEmailCredentials(baseRequest);

      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        expect.any(Object),
        {
          successMessage: 'Mailersend credentials are valid',
          failureMessage: 'Email validation failed',
          completedMessage: 'Email validation completed',
        },
        'Email'
      );
    });

    it('should verify the endpoint path is correct', async () => {
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'Success' });

      await validateEmailCredentials(baseRequest);

      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        'REACT_APP_EMAIL_API_URL',
        '/api/email-gateway/mailersend/validate',
        expect.any(Object),
        expect.any(Object),
        'Email'
      );
    });

    it('should verify the log prefix is set to Email', async () => {
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'Success' });

      await validateEmailCredentials(baseRequest);

      expect(mockedValidateUsingEndpoint).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        expect.any(Object),
        expect.any(Object),
        'Email'
      );
    });

    it('should handle multiple sequential calls correctly', async () => {
      mockedValidateUsingEndpoint
        .mockResolvedValueOnce({ success: true, message: 'First call success' })
        .mockResolvedValueOnce({ success: false, message: 'Second call failure' })
        .mockResolvedValueOnce({ success: true, message: 'Third call success' });

      const result1 = await validateEmailCredentials(baseRequest);
      const result2 = await validateEmailCredentials(baseRequest);
      const result3 = await validateEmailCredentials(baseRequest);

      expect(result1.success).toBe(true);
      expect(result1.message).toBe('First call success');
      expect(result2.success).toBe(false);
      expect(result2.message).toBe('Second call failure');
      expect(result3.success).toBe(true);
      expect(result3.message).toBe('Third call success');
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledTimes(3);
    });
  });
});









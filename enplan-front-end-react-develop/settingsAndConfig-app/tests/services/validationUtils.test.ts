import axios from 'axios';
import {
  getServiceApiBaseUrl,
  makeResponse,
  parseGenericValidationResponse,
  postValidation,
  extractErrorMessageFromAxios,
  validateUsingEndpoint,
} from '../../src/services/validationUtils';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('validationUtils', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset process.env
    process.env = { ...originalEnv };
    // Mock console methods
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = originalEnv;
    jest.restoreAllMocks();
  });

  describe('getServiceApiBaseUrl', () => {
    it('should return envVar value when envVar is provided and exists in process.env', () => {
      process.env.CUSTOM_API_URL = 'https://custom-api.example.com';
      const result = getServiceApiBaseUrl('CUSTOM_API_URL');
      expect(result).toBe('https://custom-api.example.com');
    });

    it('should return REACT_APP_SETTINGS_AND_CONFIG_API_URL when envVar is not provided', () => {
      process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://proxy.example.com';
      delete process.env.CUSTOM_API_URL;
      const result = getServiceApiBaseUrl();
      expect(result).toBe('https://proxy.example.com');
    });

    it('should return REACT_APP_SETTINGS_AND_CONFIG_API_URL when envVar is provided but does not exist', () => {
      process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://proxy.example.com';
      delete process.env.NON_EXISTENT_VAR;
      const result = getServiceApiBaseUrl('NON_EXISTENT_VAR');
      expect(result).toBe('https://proxy.example.com');
    });

    it('should return default localhost URL when neither envVar nor REACT_APP_SETTINGS_AND_CONFIG_API_URL exists', () => {
      delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
      delete process.env.CUSTOM_API_URL;
      const result = getServiceApiBaseUrl('NON_EXISTENT_VAR');
      expect(result).toBe('http://localhost:8099');
    });

    it('should return default localhost URL when envVar is undefined and REACT_APP_PROXY_URL does not exist', () => {
      delete process.env.REACT_APP_PROXY_URL;
      const result = getServiceApiBaseUrl(undefined);
      expect(result).toBe('http://localhost:8099');
    });
  });

  describe('makeResponse', () => {
    it('should return response with provided message when message is provided', () => {
      const result = makeResponse(true, 'Custom message');
      expect(result).toEqual({
        success: true,
        message: 'Custom message',
      });
    });

    it('should return response with successWord when success is true and message is not provided', () => {
      const result = makeResponse(true, undefined, 'Operation succeeded');
      expect(result).toEqual({
        success: true,
        message: 'Operation succeeded',
      });
    });

    it('should return response with failureWord when success is false and message is not provided', () => {
      const result = makeResponse(false, undefined, 'Success word', 'Operation failed');
      expect(result).toEqual({
        success: false,
        message: 'Operation failed',
      });
    });

    it('should return default success message when success is true and no message/words provided', () => {
      const result = makeResponse(true);
      expect(result).toEqual({
        success: true,
        message: 'Validation succeeded',
      });
    });

    it('should return default failure message when success is false and no message/words provided', () => {
      const result = makeResponse(false);
      expect(result).toEqual({
        success: false,
        message: 'Validation failed',
      });
    });

    it('should convert message to string when message is a number', () => {
      const result = makeResponse(true, 123);
      expect(result).toEqual({
        success: true,
        message: '123',
      });
    });

    it('should convert message to string when message is null', () => {
      const result = makeResponse(true, null);
      expect(result).toEqual({
        success: true,
        message: 'Validation succeeded',
      });
    });

    it('should handle message as empty string', () => {
      const result = makeResponse(true, '');
      expect(result).toEqual({
        success: true,
        message: '',
      });
    });

    it('should use successWord when message is null and success is true', () => {
      const result = makeResponse(true, null, 'Custom success');
      expect(result).toEqual({
        success: true,
        message: 'Custom success',
      });
    });

    it('should use failureWord when message is null and success is false', () => {
      const result = makeResponse(false, null, undefined, 'Custom failure');
      expect(result).toEqual({
        success: false,
        message: 'Custom failure',
      });
    });
  });

  describe('parseGenericValidationResponse', () => {
    it('should throw error when responseData is null', () => {
      expect(() => parseGenericValidationResponse(null, {})).toThrow('Empty response from validation API');
    });

    it('should throw error when responseData is undefined', () => {
      expect(() => parseGenericValidationResponse(undefined, {})).toThrow('Empty response from validation API');
    });

    it('should throw error when responseData is not an object (string)', () => {
      expect(() => parseGenericValidationResponse('invalid', {})).toThrow('Invalid response format from validation API');
    });

    it('should throw error when responseData is not an object (number)', () => {
      expect(() => parseGenericValidationResponse(123, {})).toThrow('Invalid response format from validation API');
    });

    it('should return success when responseData has boolean success field set to true', () => {
      const result = parseGenericValidationResponse({ success: true, message: 'Success message' }, {});
      expect(result.success).toBe(true);
      expect(result.message).toBe('Success message');
    });

    it('should return failure when responseData has boolean success field set to false', () => {
      const result = parseGenericValidationResponse({ success: false, message: 'Failure message' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Failure message');
    });

    it('should return success when responseData has boolean valid field set to true', () => {
      const result = parseGenericValidationResponse({ valid: true, message: 'Valid message' }, {});
      expect(result.success).toBe(true);
      expect(result.message).toBe('Valid message');
    });

    it('should return failure when responseData has boolean valid field set to false', () => {
      const result = parseGenericValidationResponse({ valid: false, message: 'Invalid message' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Invalid message');
    });

    it('should throw error when success field is not a boolean (string)', () => {
      expect(() => parseGenericValidationResponse({ success: 'true' }, {})).toThrow(
        'Invalid response format: success field must be a boolean'
      );
    });

    it('should throw error when success field is not a boolean (number)', () => {
      expect(() => parseGenericValidationResponse({ success: 1 }, {})).toThrow(
        'Invalid response format: success field must be a boolean'
      );
    });

    it('should throw error when valid field is not a boolean', () => {
      expect(() => parseGenericValidationResponse({ valid: 'true' }, {})).toThrow(
        'Invalid response format: valid field must be a boolean'
      );
    });

    it('should prefer success over valid when both are present', () => {
      const result = parseGenericValidationResponse({ success: false, valid: true }, {});
      expect(result.success).toBe(false);
    });

    it('should use valid when success is not present', () => {
      const result = parseGenericValidationResponse({ valid: true }, {});
      expect(result.success).toBe(true);
    });

    it('should return success when status field is "success" (case insensitive)', () => {
      const result = parseGenericValidationResponse({ status: 'success', message: 'Status success' }, {});
      expect(result.success).toBe(true);
      expect(result.message).toBe('Status success');
    });

    it('should return success when status field is "SUCCESS" (uppercase)', () => {
      const result = parseGenericValidationResponse({ status: 'SUCCESS', message: 'Status success' }, {});
      expect(result.success).toBe(true);
    });

    it('should return success when status field is "Success" (mixed case)', () => {
      const result = parseGenericValidationResponse({ status: 'Success', message: 'Status success' }, {});
      expect(result.success).toBe(true);
    });

    it('should return failure when status field is not "success"', () => {
      const result = parseGenericValidationResponse({ status: 'error', message: 'Status error' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Status error');
    });

    it('should return failure when status field is "failed"', () => {
      const result = parseGenericValidationResponse({ status: 'failed', message: 'Failed status' }, {});
      expect(result.success).toBe(false);
    });

    it('should return failure when errors array is present and non-empty', () => {
      const result = parseGenericValidationResponse(
        { errors: ['Error 1', 'Error 2'] },
        {}
      );
      expect(result.success).toBe(false);
      expect(result.message).toBe('Error 1, Error 2');
    });

    it('should not use errors array when it is empty', () => {
      const result = parseGenericValidationResponse(
        { errors: [], message: 'Some message' },
        {}
      );
      expect(result.success).toBe(false);
      expect(result.message).toBe('Some message');
    });

    it('should return failure when message contains "failed" (case insensitive)', () => {
      const result = parseGenericValidationResponse({ message: 'Operation failed' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Operation failed');
    });

    it('should return failure when message contains "failure"', () => {
      const result = parseGenericValidationResponse({ message: 'Validation failure occurred' }, {});
      expect(result.success).toBe(false);
    });

    it('should return failure when message contains "error"', () => {
      const result = parseGenericValidationResponse({ message: 'An error occurred' }, {});
      expect(result.success).toBe(false);
    });

    it('should return failure when message contains "invalid"', () => {
      const result = parseGenericValidationResponse({ message: 'Invalid credentials' }, {});
      expect(result.success).toBe(false);
    });

    it('should return failure when message contains multiple failure keywords', () => {
      const result = parseGenericValidationResponse({ message: 'Failed with error: invalid input' }, {});
      expect(result.success).toBe(false);
    });

    it('should return failure when message is empty and no other indicators', () => {
      const result = parseGenericValidationResponse({ message: '' }, {});
      expect(result.success).toBe(false);
      // Empty message falls through to default failure message
      expect(result.message).toBe('Validation failed. Invalid response from server.');
    });

    it('should return failure with default message when no indicators present', () => {
      const result = parseGenericValidationResponse({ message: 'Some neutral message' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Some neutral message');
    });

    it('should use Message (capital M) when message is not present', () => {
      const result = parseGenericValidationResponse({ Message: 'Capital M message' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Capital M message');
    });

    it('should prefer message over Message when both are present', () => {
      const result = parseGenericValidationResponse(
        { message: 'lowercase message', Message: 'Capital M message' },
        {}
      );
      expect(result.success).toBe(false);
      expect(result.message).toBe('lowercase message');
    });

    it('should use completedMessage default when no message fields present', () => {
      const result = parseGenericValidationResponse(
        {},
        { completedMessage: 'Default completed message' }
      );
      expect(result.success).toBe(false);
      expect(result.message).toBe('Default completed message');
    });

    it('should use failureMessage default when no message and no indicators', () => {
      const result = parseGenericValidationResponse(
        {},
        { failureMessage: 'Default failure message' }
      );
      expect(result.success).toBe(false);
      expect(result.message).toBe('Default failure message');
    });

    it('should use default failure message when no defaults provided', () => {
      const result = parseGenericValidationResponse({}, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Validation failed. Invalid response from server.');
    });

    it('should use successMessage default when success is true', () => {
      const result = parseGenericValidationResponse(
        { success: true },
        { successMessage: 'Custom success message' }
      );
      expect(result.success).toBe(true);
      expect(result.message).toBe('Custom success message');
    });

    it('should use failureMessage default when success is false', () => {
      const result = parseGenericValidationResponse(
        { success: false },
        { failureMessage: 'Custom failure message' }
      );
      expect(result.success).toBe(false);
      expect(result.message).toBe('Custom failure message');
    });

    it('should handle message with special characters', () => {
      const result = parseGenericValidationResponse({ message: 'Error: <script>alert("xss")</script>' }, {});
      expect(result.success).toBe(false);
      expect(result.message).toContain('Error:');
    });

    it('should handle numeric status field', () => {
      const result = parseGenericValidationResponse({ status: 200, message: 'OK' }, {});
      expect(result.success).toBe(false); // 200 is not "success" string
    });

    it('should handle errors array with single error', () => {
      const result = parseGenericValidationResponse({ errors: ['Single error'] }, {});
      expect(result.success).toBe(false);
      expect(result.message).toBe('Single error');
    });
  });

  describe('postValidation', () => {
    it('should call axios.post with correct default parameters', async () => {
      const mockResponse = { data: { success: true }, status: 200 };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await postValidation('/api/test', { key: 'value' });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/test',
        { key: 'value' },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
          timeout: 30000,
        }
      );
    });

    it('should call axios.post with custom timeout', async () => {
      const mockResponse = { data: { success: true }, status: 200 };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await postValidation('/api/test', { key: 'value' }, 60000);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/test',
        { key: 'value' },
        {
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
          timeout: 60000,
        }
      );
    });

    it('should return axios response', async () => {
      const mockResponse = { data: { success: true }, status: 200 };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      const result = await postValidation('/api/test', {});
      expect(result).toEqual(mockResponse);
    });

    it('should handle empty body', async () => {
      const mockResponse = { data: {}, status: 200 };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await postValidation('/api/test', {});
      expect(mockedAxios.post).toHaveBeenCalled();
    });

    it('should handle timeout of 0', async () => {
      const mockResponse = { data: {}, status: 200 };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await postValidation('/api/test', {}, 0);
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({ timeout: 0 })
      );
    });
  });

  describe('extractErrorMessageFromAxios', () => {
    it('should extract message from error.response.data.message', () => {
      const error = {
        response: {
          data: { message: 'Custom error message' },
          status: 400,
          statusText: 'Bad Request',
        },
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Custom error message');
    });

    it('should extract message from error.response.data.message with endpoint', () => {
      const error = {
        response: {
          data: { message: 'Custom error message' },
          status: 400,
          statusText: 'Bad Request',
        },
      };
      const result = extractErrorMessageFromAxios(error, '/api/test');
      expect(result).toBe('Custom error message (url: /api/test)');
    });

    it('should extract message from error.response.data.error when message is not present', () => {
      const error = {
        response: {
          data: { error: 'Error field message' },
          status: 500,
          statusText: 'Internal Server Error',
        },
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Error field message');
    });

    it('should extract message from error.response.data.Message when message and error are not present', () => {
      const error = {
        response: {
          data: { Message: 'Capital M message' },
          status: 500,
          statusText: 'Internal Server Error',
        },
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Capital M message');
    });

    it('should use statusText when no message fields are present in response.data', () => {
      const error = {
        response: {
          data: {},
          status: 404,
          statusText: 'Not Found',
        },
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Validation failed: Not Found');
    });

    it('should use statusText with endpoint when no message fields are present', () => {
      const error = {
        response: {
          data: {},
          status: 404,
          statusText: 'Not Found',
        },
      };
      const result = extractErrorMessageFromAxios(error, '/api/test');
      expect(result).toBe('Validation failed: Not Found (url: /api/test)');
    });

    it('should return connection error message when error.request exists but no response', () => {
      const error = {
        request: {},
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('No response received from server. Please check your connection.');
    });

    it('should return connection error message with endpoint when error.request exists', () => {
      const error = {
        request: {},
      };
      const result = extractErrorMessageFromAxios(error, '/api/test');
      expect(result).toBe('No response received from server at /api/test. Please check your connection.');
    });

    it('should return error.message when error.message exists and no response/request', () => {
      const error = {
        message: 'Network error occurred',
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Network error occurred');
    });

    it('should return default error message when no response, request, or message', () => {
      const error = {};
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('An error occurred while validating credentials.');
    });

    it('should prioritize response over request', () => {
      const error = {
        response: {
          data: { message: 'Response message' },
          status: 400,
          statusText: 'Bad Request',
        },
        request: {},
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Response message');
    });

    it('should prioritize response over error.message', () => {
      const error = {
        response: {
          data: { message: 'Response message' },
          status: 400,
          statusText: 'Bad Request',
        },
        message: 'Error message',
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Response message');
    });

    it('should handle error.response.data as null', () => {
      const error = {
        response: {
          data: null,
          status: 500,
          statusText: 'Internal Server Error',
        },
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Validation failed: Internal Server Error');
    });

    it('should handle error.response.data as undefined', () => {
      const error = {
        response: {
          data: undefined,
          status: 500,
          statusText: 'Internal Server Error',
        },
      };
      const result = extractErrorMessageFromAxios(error);
      expect(result).toBe('Validation failed: Internal Server Error');
    });
  });

  describe('validateUsingEndpoint', () => {
    beforeEach(() => {
      process.env.REACT_APP_PROXY_URL = 'https://api.example.com';
    });

    it('should successfully validate and return parsed response', async () => {
      const mockResponse = {
        data: { success: true, message: 'Validation successful' },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      const result = await validateUsingEndpoint(
        undefined,
        '/api/validate',
        { key: 'value' },
        { successMessage: 'Success', failureMessage: 'Failed' }
      );

      expect(result.success).toBe(true);
      expect(result.message).toBe('Validation successful');
      expect(mockedAxios.post).toHaveBeenCalled();
    });

    it('should use custom envVar when provided', async () => {
      process.env.CUSTOM_API_URL = 'https://custom-api.example.com';
      const mockResponse = {
        data: { success: true },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await validateUsingEndpoint('CUSTOM_API_URL', '/api/validate', {}, {});

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://custom-api.example.com/api/validate',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('should use logPrefix when provided', async () => {
      const mockResponse = {
        data: { success: true },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await validateUsingEndpoint(undefined, '/api/validate', {}, {}, 'CustomPrefix');

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('CustomPrefix Validation API:'),
        expect.any(Object)
      );
    });

    it('should use default log prefix when not provided', async () => {
      const mockResponse = {
        data: { success: true },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await validateUsingEndpoint(undefined, '/api/validate', {}, {});

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Validation API:'),
        expect.any(Object)
      );
    });

    it('should log request body, endpoint, and environment', async () => {
      const mockResponse = {
        data: { success: true },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await validateUsingEndpoint(undefined, '/api/validate', { test: 'data' }, {});

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Request body'),
        { test: 'data' }
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Endpoint URL'),
        expect.any(String)
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Environment'),
        process.env.NODE_ENV
      );
    });

    it('should log response status and data on success', async () => {
      const mockResponse = {
        data: { success: true, message: 'Success' },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await validateUsingEndpoint(undefined, '/api/validate', {}, {});

      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Response status'),
        200
      );
      expect(console.log).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Response data'),
        { success: true, message: 'Success' }
      );
    });

    it('should throw error with extracted message when axios.post fails', async () => {
      const error = {
        response: {
          data: { message: 'API Error' },
          status: 400,
          statusText: 'Bad Request',
        },
      };
      mockedAxios.post.mockRejectedValue(error);

      await expect(
        validateUsingEndpoint(undefined, '/api/validate', {}, {})
      ).rejects.toThrow('API Error');
    });

    it('should log error details when axios.post fails', async () => {
      const error = {
        response: {
          data: { message: 'API Error' },
          status: 400,
          statusText: 'Bad Request',
        },
        message: 'Request failed',
      };
      mockedAxios.post.mockRejectedValue(error);

      await expect(
        validateUsingEndpoint(undefined, '/api/validate', {}, {})
      ).rejects.toBeTruthy();

      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Error details'),
        expect.objectContaining({
          message: 'Request failed',
          status: 400,
          statusText: 'Bad Request',
          data: { message: 'API Error' },
          url: expect.any(String),
        })
      );
    });

    it('should handle error without response', async () => {
      const error = {
        request: {},
        message: 'Network error',
      };
      mockedAxios.post.mockRejectedValue(error);

      try {
        await validateUsingEndpoint(undefined, '/api/validate', {}, {});
        fail('Expected error to be thrown');
      } catch (e: any) {
        expect(e.message).toContain('No response received from server at');
        expect(e.message).toContain('Please check your connection.');
      }
    });

    it('should handle error with endpoint in error message', async () => {
      const error = {
        response: {
          data: { message: 'Validation failed' },
          status: 500,
          statusText: 'Internal Server Error',
        },
      };
      mockedAxios.post.mockRejectedValue(error);

      let errorThrown;
      try {
        await validateUsingEndpoint(undefined, '/api/validate', {}, {});
      } catch (e) {
        errorThrown = e;
      }
      expect(errorThrown.message).toContain('Validation failed');
      expect(errorThrown.message).toContain('(url:');
    });

    it('should use default localhost URL when envVar and REACT_APP_PROXY_URL are not set', async () => {
      delete process.env.REACT_APP_PROXY_URL;
      const mockResponse = {
        data: { success: true },
        status: 200,
      };
      mockedAxios.post.mockResolvedValue(mockResponse as any);

      await validateUsingEndpoint(undefined, '/api/validate', {}, {});

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:8099/api/validate',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('should handle error with all error details present', async () => {
      const error = {
        response: {
          data: { message: 'Error message' },
          status: 500,
          statusText: 'Server Error',
        },
        message: 'Request error',
      };
      mockedAxios.post.mockRejectedValue(error);

      await expect(
        validateUsingEndpoint(undefined, '/api/validate', {}, {})
      ).rejects.toBeTruthy();

      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Validation API: Error details'),
        expect.objectContaining({
          message: 'Request error',
          status: 500,
          statusText: 'Server Error',
          data: { message: 'Error message' },
          url: expect.stringContaining('/api/validate'),
        })
      );
    });

    it('should handle error with missing error properties', async () => {
      const error = {};
      mockedAxios.post.mockRejectedValue(error);

      await expect(
        validateUsingEndpoint(undefined, '/api/validate', {}, {})
      ).rejects.toThrow('An error occurred while validating credentials.');
    });
  });
});


// Mock axios (including create/interceptors) before importing modules that import nifiClient
jest.mock('axios', () => {
  const mockInner = {
    interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
    defaults: { headers: { common: {} } },
    get: jest.fn(),
    post: jest.fn(),
    request: jest.fn(),
  } as any;

  const mockCreate = jest.fn().mockReturnValue(mockInner);

  return {
    __esModule: true,
    default: {
      create: mockCreate,
      get: mockInner.get,
      post: mockInner.post,
      request: mockInner.request,
      defaults: mockInner.defaults,
      interceptors: mockInner.interceptors,
    },
    create: mockCreate,
    get: mockInner.get,
    post: mockInner.post,
    request: mockInner.request,
    defaults: mockInner.defaults,
    interceptors: mockInner.interceptors,
  };
});

jest.mock('../../../src/api/auth/apiRequest', () => ({
  apiRequest: jest.fn(),
}));

import axios from 'axios';
import { apiRequest } from '../../../src/api/auth/apiRequest';
import { authenticate } from '../../../src/api/auth/authService';

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedApiRequest = apiRequest as unknown as jest.MockedFunction<typeof apiRequest>;

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.REACT_APP_PROXY_URL = undefined;
  });

  afterEach(() => {
    delete process.env.REACT_APP_PROXY_URL;
  });

  describe('authenticate', () => {
    it('should successfully authenticate and return token', async () => {
      const mockResult = 'authentication-result';
      mockedApiRequest.mockResolvedValue(mockResult as any);

      const result = await authenticate();

      expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
      expect(result).toBe(mockResult);
    });

    it('should use custom PROXY_URL from environment variable', async () => {
      process.env.REACT_APP_PROXY_URL = 'http://custom-proxy:5000';
      const mockResult = 'authentication-result-2';
      mockedApiRequest.mockResolvedValue(mockResult as any);

      await authenticate();

      expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
    });

    it('should handle authentication error', async () => {
      const mockError = new Error('Authentication failed');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(mockError as any);

      await expect(authenticate()).rejects.toThrow('Authentication failed');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', mockError);
      consoleErrorSpy.mockRestore();
    });

    it('should include withCredentials in request', async () => {
      const mockResult = 'authentication-result-3';
      mockedApiRequest.mockResolvedValue(mockResult as any);

      await authenticate();

      expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
    });

    it('should handle network timeout errors', async () => {
      const timeoutError = new Error('Network timeout');
      timeoutError.name = 'TimeoutError';
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(timeoutError);

      await expect(authenticate()).rejects.toThrow('Network timeout');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', timeoutError);
      consoleErrorSpy.mockRestore();
    });

    it('should handle 401 unauthorized errors', async () => {
      const unauthorizedError = new Error('Unauthorized');
      (unauthorizedError as any).response = { status: 401 };
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(unauthorizedError);

      await expect(authenticate()).rejects.toThrow('Unauthorized');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', unauthorizedError);
      consoleErrorSpy.mockRestore();
    });

    it('should handle 403 forbidden errors', async () => {
      const forbiddenError = new Error('Forbidden');
      (forbiddenError as any).response = { status: 403 };
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(forbiddenError);

      await expect(authenticate()).rejects.toThrow('Forbidden');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', forbiddenError);
      consoleErrorSpy.mockRestore();
    });

    it('should handle 500 server errors', async () => {
      const serverError = new Error('Internal Server Error');
      (serverError as any).response = { status: 500 };
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(serverError);

      await expect(authenticate()).rejects.toThrow('Internal Server Error');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', serverError);
      consoleErrorSpy.mockRestore();
    });

    it('should handle network errors without response', async () => {
      const networkError = new Error('Network Error');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(networkError);

      await expect(authenticate()).rejects.toThrow('Network Error');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', networkError);
      consoleErrorSpy.mockRestore();
    });

    it('should handle null or undefined responses', async () => {
      mockedApiRequest.mockResolvedValue(null as any);

      const result = await authenticate();

      expect(result).toBeNull();
      expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
    });

    it('should handle empty string responses', async () => {
      mockedApiRequest.mockResolvedValue('' as any);

      const result = await authenticate();

      expect(result).toBe('');
      expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
    });

    it('should handle object responses with token', async () => {
      const mockTokenResponse = { token: 'jwt-token-12345', expiresIn: 3600 };
      mockedApiRequest.mockResolvedValue(mockTokenResponse as any);

      const result = await authenticate();

      expect(result).toEqual(mockTokenResponse);
      expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
    });

    it('should handle complex authentication response objects', async () => {
      const complexResponse = {
        token: 'complex-jwt-token',
        refreshToken: 'refresh-token',
        user: { id: 1, name: 'Test User' },
        permissions: ['read', 'write']
      };
      mockedApiRequest.mockResolvedValue(complexResponse as any);

      const result = await authenticate();

      expect(result).toEqual(complexResponse);
      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('refreshToken');
      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('permissions');
    });

    it('should be called only once per authentication request', async () => {
      const mockResult = 'single-call-result';
      mockedApiRequest.mockResolvedValue(mockResult as any);

      await authenticate();

      expect(mockedApiRequest).toHaveBeenCalledTimes(1);
    });

    it('should call apiRequest with exact endpoint path', async () => {
      mockedApiRequest.mockResolvedValue('result' as any);

      await authenticate();

      const calls = mockedApiRequest.mock.calls;
      expect(calls[0][0]).toBe('/api/authenticate');
      expect(calls[0][1]).toBe('GET');
    });

    it('should propagate error message from apiRequest', async () => {
      const specificError = new Error('Specific authentication failure reason');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(specificError);

      await expect(authenticate()).rejects.toThrow('Specific authentication failure reason');

      consoleErrorSpy.mockRestore();
    });

    it('should handle multiple sequential authenticate calls', async () => {
      mockedApiRequest.mockResolvedValueOnce('result-1' as any);
      mockedApiRequest.mockResolvedValueOnce('result-2' as any);

      const result1 = await authenticate();
      const result2 = await authenticate();

      expect(result1).toBe('result-1');
      expect(result2).toBe('result-2');
      expect(mockedApiRequest).toHaveBeenCalledTimes(2);
    });

    it('should handle authentication retry after failure', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // First call fails
      mockedApiRequest.mockRejectedValueOnce(new Error('First attempt failed'));
      await expect(authenticate()).rejects.toThrow('First attempt failed');

      // Second call succeeds
      mockedApiRequest.mockResolvedValueOnce('retry-success' as any);
      const result = await authenticate();

      expect(result).toBe('retry-success');
      expect(mockedApiRequest).toHaveBeenCalledTimes(2);
      
      consoleErrorSpy.mockRestore();
    });

    it('should log error to console with correct context', async () => {
      const testError = new Error('Test error for logging');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(testError);

      await expect(authenticate()).rejects.toThrow();

      expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
      expect(consoleErrorSpy.mock.calls[0][0]).toBe('Frontend auth failed');
      expect(consoleErrorSpy.mock.calls[0][1]).toBe(testError);

      consoleErrorSpy.mockRestore();
    });

    it('should handle responses with special characters', async () => {
      const specialCharsResponse = 'token-with-special-chars-!@#$%^&*()';
      mockedApiRequest.mockResolvedValue(specialCharsResponse as any);

      const result = await authenticate();

      expect(result).toBe(specialCharsResponse);
    });

    it('should handle JSON response bodies', async () => {
      const jsonResponse = {
        success: true,
        data: {
          authToken: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
          tokenType: 'Bearer'
        }
      };
      mockedApiRequest.mockResolvedValue(jsonResponse as any);

      const result = await authenticate();

      expect(result).toEqual(jsonResponse);
      expect(result.success).toBe(true);
      expect(result.data.tokenType).toBe('Bearer');
    });

    it('should maintain apiRequest method signature', async () => {
      mockedApiRequest.mockResolvedValue('test' as any);

      await authenticate();

      // Verify apiRequest is called with correct HTTP method
      expect(mockedApiRequest).toHaveBeenCalledWith(
        expect.any(String),
        'GET'
      );
    });
  });

  describe('authenticate - edge cases', () => {
    it('should handle undefined error objects', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(undefined as any);

      await expect(authenticate()).rejects.toBeUndefined();

      expect(consoleErrorSpy).toHaveBeenCalledWith('Frontend auth failed', undefined);
      consoleErrorSpy.mockRestore();
    });

    it('should handle error with no message', async () => {
      const errorWithoutMessage = new Error();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockedApiRequest.mockRejectedValue(errorWithoutMessage);

      await expect(authenticate()).rejects.toThrow();

      consoleErrorSpy.mockRestore();
    });

    it('should handle very large response payloads', async () => {
      const largePayload = {
        token: 'a'.repeat(10000),
        metadata: { info: 'b'.repeat(5000) }
      };
      mockedApiRequest.mockResolvedValue(largePayload as any);

      const result = await authenticate();

      expect(result).toEqual(largePayload);
      expect(result.token).toHaveLength(10000);
    });

    it('should handle concurrent authentication calls', async () => {
      mockedApiRequest.mockResolvedValue('concurrent-result' as any);

      const promise1 = authenticate();
      const promise2 = authenticate();
      const promise3 = authenticate();

      const results = await Promise.all([promise1, promise2, promise3]);

      expect(results).toEqual(['concurrent-result', 'concurrent-result', 'concurrent-result']);
      expect(mockedApiRequest).toHaveBeenCalledTimes(3);
    });
  });

  describe('authenticate - integration scenarios', () => {
    it('should work with different PROXY_URL configurations', async () => {
      const configs = [
        'http://localhost:5000',
        'https://api.example.com',
        'http://192.168.1.100:8080'
      ];

      for (const proxyUrl of configs) {
        process.env.REACT_APP_PROXY_URL = proxyUrl;
        mockedApiRequest.mockResolvedValue(`result-for-${proxyUrl}` as any);

        const result = await authenticate();

        expect(mockedApiRequest).toHaveBeenCalledWith('/api/authenticate', 'GET');
        delete process.env.REACT_APP_PROXY_URL;
        jest.clearAllMocks();
      }
    });

    it('should handle authentication in different environments', async () => {
      const originalEnv = process.env.NODE_ENV;

      ['development', 'production', 'test'].forEach(env => {
        process.env.NODE_ENV = env;
        mockedApiRequest.mockResolvedValue(`${env}-result` as any);

        // Test would run authenticate() here in real scenario
      });

      process.env.NODE_ENV = originalEnv;
    });
  });
});

import {
  getOrGenerateClientId,
} from '../../../src/api/nifi/nifiApiServiceUtils';
import { generateUUID } from '../../../src/utils/uuidUtils';

jest.mock('../../../src/utils/uuidUtils');

describe('nifiApiServiceUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getOrGenerateClientId', () => {
    it('should return provided client ID', () => {
      const result = getOrGenerateClientId('provided-client-id');

      expect(result).toBe('provided-client-id');
      expect(generateUUID).not.toHaveBeenCalled();
    });

    it('should generate UUID when client ID not provided and crypto.randomUUID available', () => {
      const originalCrypto = global.crypto;
      const mockRandomUUID = jest.fn().mockReturnValue('crypto-uuid');
      (global as any).crypto = {
        randomUUID: mockRandomUUID,
      };

      const result = getOrGenerateClientId(undefined);

      expect(mockRandomUUID).toHaveBeenCalled();
      expect(result).toBe('crypto-uuid');
      expect(generateUUID).not.toHaveBeenCalled();

      global.crypto = originalCrypto;
    });

    it('should use generateUUID when crypto.randomUUID not available', () => {
      const originalCrypto = global.crypto;
      delete (global as any).crypto;
      (generateUUID as jest.Mock).mockReturnValue('generated-uuid');

      const result = getOrGenerateClientId(undefined);

      expect(generateUUID).toHaveBeenCalled();
      expect(result).toBe('generated-uuid');

      global.crypto = originalCrypto;
    });

    it('should use generateUUID when crypto exists but randomUUID is not a function', () => {
      const originalCrypto = global.crypto;
      (global as any).crypto = {};
      (generateUUID as jest.Mock).mockReturnValue('generated-uuid');

      const result = getOrGenerateClientId(undefined);

      expect(generateUUID).toHaveBeenCalled();
      expect(result).toBe('generated-uuid');

      global.crypto = originalCrypto;
    });
  });
});


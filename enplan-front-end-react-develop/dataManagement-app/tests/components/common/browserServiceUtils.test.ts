import { getProcessGroupId, createServiceSelectHandler } from '../../../src/components/common/browserServiceUtils';
import { nifiApiService } from '../../../src/api/nifi/nifiApiService';
import { userProcessGroupMappingService } from '../../../src/services/userProcessGroupMapping';

jest.mock('../../../src/api/nifi/nifiApiService');
jest.mock('../../../src/services/userProcessGroupMapping');

describe('browserServiceUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getProcessGroupId', () => {
    it('should return provided parentGroupId when available', async () => {
      const result = await getProcessGroupId('parent-123');
      expect(result).toBe('parent-123');
      expect(nifiApiService.getRootProcessGroupId).not.toHaveBeenCalled();
    });

    it('should use root process group ID when parentGroupId is not provided', async () => {
      (nifiApiService.getRootProcessGroupId as jest.Mock).mockResolvedValue('root-123');
      const result = await getProcessGroupId();
      expect(result).toBe('root-123');
      expect(nifiApiService.getRootProcessGroupId).toHaveBeenCalledWith(undefined);
    });

    it('should retry with true parameter if first call fails', async () => {
      (nifiApiService.getRootProcessGroupId as jest.Mock)
        .mockRejectedValueOnce(new Error('First error'))
        .mockResolvedValueOnce('root-456');
      const result = await getProcessGroupId();
      expect(result).toBe('root-456');
      expect(nifiApiService.getRootProcessGroupId).toHaveBeenCalledTimes(2);
      expect(nifiApiService.getRootProcessGroupId).toHaveBeenLastCalledWith(true);
    });

    it('should use default process group ID if both root calls fail', async () => {
      (nifiApiService.getRootProcessGroupId as jest.Mock)
        .mockRejectedValueOnce(new Error('First error'))
        .mockRejectedValueOnce(new Error('Second error'));
      (userProcessGroupMappingService.getDefaultProcessGroupId as jest.Mock).mockResolvedValue('default-123');
      const result = await getProcessGroupId();
      expect(result).toBe('default-123');
    });

    it('should throw error if all methods fail', async () => {
      (nifiApiService.getRootProcessGroupId as jest.Mock)
        .mockRejectedValue(new Error('Root error'));
      (userProcessGroupMappingService.getDefaultProcessGroupId as jest.Mock)
        .mockRejectedValue(new Error('Default error'));
      await expect(getProcessGroupId()).rejects.toThrow('Unable to fetch process group ID');
    });
  });

  describe('createServiceSelectHandler', () => {
    it('should call setSelectedItem with service data', () => {
      const setSelectedItem = jest.fn();
      const handler = createServiceSelectHandler(setSelectedItem);
      const service = {
        id: 'service-123',
        type: 'TestService',
        version: '1.0.0',
        tags: ['tag1'],
        description: 'Test description',
      };
      handler(service);
      expect(setSelectedItem).toHaveBeenCalledWith({
        id: 'service-123',
        type: 'TestService',
        fullType: 'TestService',
        version: '1.0.0',
        tags: ['tag1'],
        description: 'Test description',
        restricted: false,
        bundle: undefined,
      });
    });

    it('should use default values for missing fields', () => {
      const setSelectedItem = jest.fn();
      const handler = createServiceSelectHandler(setSelectedItem);
      handler({ id: 'service-123' });
      expect(setSelectedItem).toHaveBeenCalledWith({
        id: 'service-123',
        type: '',
        fullType: '',
        version: '2.3.0',
        tags: [],
        description: '',
        restricted: false,
        bundle: undefined,
      });
    });

    it('should not call setSelectedItem if service has no id', () => {
      const setSelectedItem = jest.fn();
      const handler = createServiceSelectHandler(setSelectedItem);
      handler({} as any);
      expect(setSelectedItem).not.toHaveBeenCalled();
    });

    it('should use fullType if provided, otherwise use type', () => {
      const setSelectedItem = jest.fn();
      const handler = createServiceSelectHandler(setSelectedItem);
      handler({ id: 'service-123', fullType: 'com.example.FullType' });
      expect(setSelectedItem).toHaveBeenCalledWith(
        expect.objectContaining({ fullType: 'com.example.FullType' })
      );
    });
  });
});

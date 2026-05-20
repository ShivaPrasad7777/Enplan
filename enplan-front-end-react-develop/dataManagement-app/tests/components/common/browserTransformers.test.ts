import { createTransformApiResponse } from '../../../src/components/common/browserTransformers';
import { generateTags, extractDescription } from '../../../src/components/common/browserUtils';

jest.mock('../../../src/components/common/browserUtils', () => ({
  generateTags: jest.fn((serviceType, typeName, bundle) => ['tag1', 'tag2']),
  extractDescription: jest.fn((serviceType) => 'Test description'),
}));

describe('browserTransformers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createTransformApiResponse', () => {
    it('should return empty array when response key is missing', () => {
      const transform = createTransformApiResponse('processorTypes', 'proc-');
      const result = transform({});
      expect(result).toEqual([]);
    });

    it('should transform API response correctly', () => {
      const transform = createTransformApiResponse('processorTypes', 'proc-');
      const apiResponse = {
        processorTypes: [{
          type: 'com.example.Processor',
          bundle: { group: 'com.example', artifact: 'processor', version: '1.0.0' },
          restricted: false,
        }],
      };
      const result = transform(apiResponse);
      expect(result).toHaveLength(1);
      expect(result[0].type).toBe('Processor');
      expect(result[0].fullType).toBe('com.example.Processor');
      expect(result[0].version).toBe('1.0.0');
      expect(result[0].id).toContain('proc-');
    });

    it('should generate unique IDs for duplicate services', () => {
      const transform = createTransformApiResponse('processorTypes', 'proc-');
      const apiResponse = {
        processorTypes: [
          { type: 'com.example.Processor', bundle: { group: 'com.example', artifact: 'processor', version: '1.0.0' } },
          { type: 'com.example.Processor', bundle: { group: 'com.example', artifact: 'processor', version: '1.0.0' } },
        ],
      };
      const result = transform(apiResponse);
      expect(result).toHaveLength(2);
      expect(result[0].id).not.toBe(result[1].id);
    });

    it('should handle missing bundle fields', () => {
      const transform = createTransformApiResponse('processorTypes', 'proc-');
      const apiResponse = {
        processorTypes: [{
          type: 'com.example.Processor',
          bundle: {},
        }],
      };
      const result = transform(apiResponse);
      expect(result[0].bundle).toBeUndefined();
      expect(result[0].version).toBe('2.3.0');
    });

    it('should use default version when bundle version is missing', () => {
      const transform = createTransformApiResponse('processorTypes', 'proc-');
      const apiResponse = {
        processorTypes: [{
          type: 'com.example.Processor',
          bundle: { group: 'com.example', artifact: 'processor' },
        }],
      };
      const result = transform(apiResponse);
      expect(result[0].version).toBe('2.3.0');
    });

    it('should extract type name from full type', () => {
      const transform = createTransformApiResponse('processorTypes', 'proc-');
      const apiResponse = {
        processorTypes: [{
          type: 'com.example.MyProcessor',
          bundle: { group: 'com.example', artifact: 'processor', version: '1.0.0' },
        }],
      };
      const result = transform(apiResponse);
      expect(result[0].type).toBe('MyProcessor');
      expect(result[0].fullType).toBe('com.example.MyProcessor');
    });
  });
});

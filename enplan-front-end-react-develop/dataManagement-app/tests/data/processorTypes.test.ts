import { ProcessorType } from '../../src/data/processorTypes';

// Helper functions to test type guards and validators
function isValidProcessorType(obj: any): obj is ProcessorType {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    typeof obj.id === 'string' &&
    typeof obj.type === 'string' &&
    typeof obj.version === 'string' &&
    Array.isArray(obj.tags) &&
    (obj.fullType === undefined || typeof obj.fullType === 'string') &&
    (obj.description === undefined || typeof obj.description === 'string') &&
    (obj.restricted === undefined || typeof obj.restricted === 'boolean') &&
    (obj.bundle === undefined || (
      typeof obj.bundle === 'object' &&
      typeof obj.bundle.group === 'string' &&
      typeof obj.bundle.artifact === 'string' &&
      typeof obj.bundle.version === 'string'
    ))
  );
}

function createProcessorType(
  id: string,
  type: string,
  version: string,
  tags: string[] = [],
  options?: Partial<Omit<ProcessorType, 'id' | 'type' | 'version' | 'tags'>>
): ProcessorType {
  return {
    id,
    type,
    version,
    tags,
    ...options
  };
}

function cloneProcessorType(processor: ProcessorType): ProcessorType {
  return {
    ...processor,
    tags: [...processor.tags],
    bundle: processor.bundle ? { ...processor.bundle } : undefined
  };
}

function compareProcessorVersions(v1: string, v2: string): number {
  const parts1 = v1.split(/[-.]/).map(p => parseInt(p) || 0);
  const parts2 = v2.split(/[-.]/).map(p => parseInt(p) || 0);
  const maxLength = Math.max(parts1.length, parts2.length);
  
  for (let i = 0; i < maxLength; i++) {
    const p1 = parts1[i] || 0;
    const p2 = parts2[i] || 0;
    if (p1 !== p2) return p1 - p2;
  }
  return 0;
}

describe('processorTypes', () => {
  describe('Type Guard: isValidProcessorType', () => {
    it('should validate a valid processor type', () => {
      const validProcessor = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: []
      };
      expect(isValidProcessorType(validProcessor)).toBe(true);
    });

    it('should reject invalid objects', () => {
      expect(isValidProcessorType(null)).toBe(false);
      expect(isValidProcessorType(undefined)).toBe(false);
      expect(isValidProcessorType('string')).toBe(false);
      expect(isValidProcessorType(123)).toBe(false);
      expect(isValidProcessorType([])).toBe(false);
    });

    it('should reject objects missing required properties', () => {
      expect(isValidProcessorType({ id: 'test' })).toBe(false);
      expect(isValidProcessorType({ type: 'test' })).toBe(false);
      expect(isValidProcessorType({ version: '1.0' })).toBe(false);
      expect(isValidProcessorType({ tags: [] })).toBe(false);
      expect(isValidProcessorType({ id: 'test', type: 'test' })).toBe(false);
    });

    it('should validate object with optional properties', () => {
      const processorWithOptionals = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: ['tag1'],
        fullType: 'org.apache.nifi.processors.TestProcessor',
        description: 'Test description',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };
      expect(isValidProcessorType(processorWithOptionals)).toBe(true);
    });

    it('should reject objects with invalid bundle structure', () => {
      const invalidBundle = {
        id: 'test',
        type: 'Test',
        version: '1.0',
        tags: [],
        bundle: { group: 'test' } // Missing artifact and version
      };
      expect(isValidProcessorType(invalidBundle)).toBe(false);
    });
  });

  describe('Factory: createProcessorType', () => {
    it('should create a minimal processor type', () => {
      const processor = createProcessorType('id-1', 'Type1', '1.0.0');
      expect(processor.id).toBe('id-1');
      expect(processor.type).toBe('Type1');
      expect(processor.version).toBe('1.0.0');
      expect(processor.tags).toEqual([]);
    });

    it('should create a processor type with tags', () => {
      const processor = createProcessorType('id-1', 'Type1', '1.0.0', ['file', 'stream']);
      expect(processor.tags).toEqual(['file', 'stream']);
    });

    it('should create a processor type with options', () => {
      const processor = createProcessorType('id-1', 'Type1', '1.0.0', [], {
        fullType: 'org.apache.nifi.processors.Type1',
        description: 'Test processor',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      });
      expect(processor.fullType).toBe('org.apache.nifi.processors.Type1');
      expect(processor.description).toBe('Test processor');
      expect(processor.restricted).toBe(true);
      expect(processor.bundle?.group).toBe('org.apache.nifi');
    });
  });

  describe('Utility: cloneProcessorType', () => {
    it('should create a deep copy of a processor', () => {
      const original: ProcessorType = {
        id: 'original',
        type: 'Type1',
        version: '1.0.0',
        tags: ['tag1', 'tag2'],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };
      const cloned = cloneProcessorType(original);
      
      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.tags).not.toBe(original.tags);
      expect(cloned.bundle).not.toBe(original.bundle);
    });

    it('should clone without mutating original', () => {
      const original: ProcessorType = {
        id: 'original',
        type: 'Type1',
        version: '1.0.0',
        tags: ['tag1']
      };
      const cloned = cloneProcessorType(original);
      cloned.tags.push('tag2');
      
      expect(original.tags).toEqual(['tag1']);
      expect(cloned.tags).toEqual(['tag1', 'tag2']);
    });
  });

  describe('Utility: compareProcessorVersions', () => {
    it('should compare semantic versions correctly', () => {
      expect(compareProcessorVersions('1.0.0', '2.0.0')).toBeLessThan(0);
      expect(compareProcessorVersions('2.0.0', '1.0.0')).toBeGreaterThan(0);
      expect(compareProcessorVersions('1.0.0', '1.0.0')).toBe(0);
    });

    it('should handle different version formats', () => {
      expect(compareProcessorVersions('1.0', '1.0.0')).toBe(0);
      expect(compareProcessorVersions('2.3.1', '2.3.0')).toBeGreaterThan(0);
      expect(compareProcessorVersions('1', '2')).toBeLessThan(0);
    });

    it('should compare patch versions', () => {
      expect(compareProcessorVersions('1.0.1', '1.0.2')).toBeLessThan(0);
      expect(compareProcessorVersions('1.0.10', '1.0.9')).toBeGreaterThan(0);
    });
  });

  describe('ProcessorType interface', () => {
    it('should define required properties', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: []
      };

      expect(processor.id).toBe('test-id');
      expect(processor.type).toBe('TestProcessor');
      expect(processor.version).toBe('1.0.0');
      expect(processor.tags).toEqual([]);
    });

    it('should support optional fullType property', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        fullType: 'org.apache.nifi.processors.standard.TestProcessor',
        version: '1.0.0',
        tags: []
      };

      expect(processor.fullType).toBe('org.apache.nifi.processors.standard.TestProcessor');
    });

    it('should support optional description property', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: [],
        description: 'A test processor description'
      };

      expect(processor.description).toBe('A test processor description');
    });

    it('should support optional restricted property', () => {
      const restrictedProcessor: ProcessorType = {
        id: 'test-id',
        type: 'RestrictedProcessor',
        version: '1.0.0',
        tags: [],
        restricted: true
      };

      expect(restrictedProcessor.restricted).toBe(true);

      const unrestrictedProcessor: ProcessorType = {
        id: 'test-id-2',
        type: 'UnrestrictedProcessor',
        version: '1.0.0',
        tags: [],
        restricted: false
      };

      expect(unrestrictedProcessor.restricted).toBe(false);
    });

    it('should support optional bundle property', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-processors-nar',
          version: '2.3.0'
        }
      };

      expect(processor.bundle).toBeDefined();
      expect(processor.bundle?.group).toBe('org.apache.nifi');
      expect(processor.bundle?.artifact).toBe('nifi-standard-processors-nar');
      expect(processor.bundle?.version).toBe('2.3.0');
    });

    it('should support tags array', () => {
      const processorWithTags: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: ['file', 'read', 'write']
      };

      expect(processorWithTags.tags).toHaveLength(3);
      expect(processorWithTags.tags).toContain('file');
      expect(processorWithTags.tags).toContain('read');
      expect(processorWithTags.tags).toContain('write');
    });

    it('should support empty tags array', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: []
      };

      expect(processor.tags).toEqual([]);
      expect(processor.tags).toHaveLength(0);
    });

    it('should support all properties together', () => {
      const fullProcessor: ProcessorType = {
        id: 'full-processor-id',
        type: 'FullProcessor',
        fullType: 'org.apache.nifi.processors.standard.FullProcessor',
        version: '2.3.0',
        tags: ['tag1', 'tag2'],
        description: 'A full processor with all properties',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-processors-nar',
          version: '2.3.0'
        }
      };

      expect(fullProcessor.id).toBe('full-processor-id');
      expect(fullProcessor.type).toBe('FullProcessor');
      expect(fullProcessor.fullType).toBe('org.apache.nifi.processors.standard.FullProcessor');
      expect(fullProcessor.version).toBe('2.3.0');
      expect(fullProcessor.tags).toEqual(['tag1', 'tag2']);
      expect(fullProcessor.description).toBe('A full processor with all properties');
      expect(fullProcessor.restricted).toBe(true);
      expect(fullProcessor.bundle).toBeDefined();
      expect(fullProcessor.bundle?.group).toBe('org.apache.nifi');
      expect(fullProcessor.bundle?.artifact).toBe('nifi-standard-processors-nar');
      expect(fullProcessor.bundle?.version).toBe('2.3.0');
    });

    it('should handle minimal processor definition', () => {
      const minimalProcessor: ProcessorType = {
        id: 'minimal-id',
        type: 'MinimalProcessor',
        version: '1.0.0',
        tags: []
      };

      expect(minimalProcessor.id).toBe('minimal-id');
      expect(minimalProcessor.type).toBe('MinimalProcessor');
      expect(minimalProcessor.version).toBe('1.0.0');
      expect(minimalProcessor.tags).toEqual([]);
      expect(minimalProcessor.fullType).toBeUndefined();
      expect(minimalProcessor.description).toBeUndefined();
      expect(minimalProcessor.restricted).toBeUndefined();
      expect(minimalProcessor.bundle).toBeUndefined();
    });

    it('should support different version formats', () => {
      const processor1: ProcessorType = {
        id: 'test-1',
        type: 'Processor1',
        version: '1.0.0',
        tags: []
      };

      const processor2: ProcessorType = {
        id: 'test-2',
        type: 'Processor2',
        version: '2.3.0-SNAPSHOT',
        tags: []
      };

      const processor3: ProcessorType = {
        id: 'test-3',
        type: 'Processor3',
        version: '3',
        tags: []
      };

      expect(processor1.version).toBe('1.0.0');
      expect(processor2.version).toBe('2.3.0-SNAPSHOT');
      expect(processor3.version).toBe('3');
    });

    it('should support bundle with all required fields', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '2.3.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-processors-nar',
          version: '2.3.0'
        }
      };

      expect(processor.bundle).toBeDefined();
      expect(processor.bundle?.group).toBe('org.apache.nifi');
      expect(processor.bundle?.artifact).toBe('nifi-standard-processors-nar');
      expect(processor.bundle?.version).toBe('2.3.0');
    });

    it('should handle restricted processors correctly', () => {
      const restrictedProcessor: ProcessorType = {
        id: 'restricted-id',
        type: 'RestrictedProcessor',
        version: '1.0.0',
        tags: [],
        restricted: true
      };

      expect(restrictedProcessor.restricted).toBe(true);

      const nonRestrictedProcessor: ProcessorType = {
        id: 'non-restricted-id',
        type: 'NonRestrictedProcessor',
        version: '1.0.0',
        tags: [],
        restricted: false
      };

      expect(nonRestrictedProcessor.restricted).toBe(false);
    });

    it('should support complex fullType patterns for standard processors', () => {
      const processors: ProcessorType[] = [
        {
          id: 'generate-flowfile',
          type: 'GenerateFlowFile',
          fullType: 'org.apache.nifi.processors.standard.GenerateFlowFile',
          version: '2.3.0',
          tags: ['generate', 'test'],
          description: 'Generates FlowFiles',
          restricted: false
        },
        {
          id: 'get-file',
          type: 'GetFile',
          fullType: 'org.apache.nifi.processors.standard.GetFile',
          version: '2.3.0',
          tags: ['file', 'input'],
          description: 'Reads files from filesystem',
          restricted: false
        },
        {
          id: 'put-file',
          type: 'PutFile',
          fullType: 'org.apache.nifi.processors.standard.PutFile',
          version: '2.3.0',
          tags: ['file', 'output'],
          description: 'Writes files to filesystem',
          restricted: true
        }
      ];

      processors.forEach(processor => {
        expect(processor.fullType).toBeDefined();
        expect(processor.fullType).toContain('org.apache.nifi.processors');
      });

      const restrictedProcessors = processors.filter(p => p.restricted);
      expect(restrictedProcessors).toHaveLength(1);
    });

    it('should handle array manipulation on tags', () => {
      const processor: ProcessorType = {
        id: 'test-id',
        type: 'TestProcessor',
        version: '1.0.0',
        tags: ['initial', 'test']
      };

      processor.tags.push('added');
      expect(processor.tags).toContain('added');

      const filtered = processor.tags.filter(tag => tag !== 'initial');
      expect(filtered).toEqual(['test', 'added']);

      const mapped = processor.tags.map(tag => tag.toUpperCase());
      expect(mapped).toEqual(['INITIAL', 'TEST', 'ADDED']);

      const sorted = [...processor.tags].sort();
      expect(sorted).toEqual(['added', 'initial', 'test']);
    });

    it('should support bundle with different NAR types', () => {
      const standardProcessor: ProcessorType = {
        id: 'standard-proc',
        type: 'StandardProcessor',
        version: '2.3.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-processors-nar',
          version: '2.3.0'
        }
      };

      const customProcessor: ProcessorType = {
        id: 'custom-proc',
        type: 'CustomProcessor',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'com.example',
          artifact: 'custom-processors-nar',
          version: '1.0.0-beta'
        }
      };

      expect(standardProcessor.bundle?.artifact).toContain('standard');
      expect(customProcessor.bundle?.group).toBe('com.example');
      expect(customProcessor.bundle?.version).toContain('beta');
    });

    it('should allow undefined optional properties', () => {
      const processor: ProcessorType = {
        id: 'test',
        type: 'Test',
        version: '1.0',
        tags: [],
        fullType: undefined,
        description: undefined,
        restricted: undefined,
        bundle: undefined
      };

      expect(processor.fullType).toBeUndefined();
      expect(processor.description).toBeUndefined();
      expect(processor.restricted).toBeUndefined();
      expect(processor.bundle).toBeUndefined();
    });

    it('should support processors array operations', () => {
      const processors: ProcessorType[] = [
        {
          id: 'proc-1',
          type: 'Type1',
          version: '1.0.0',
          tags: ['file'],
          restricted: false
        },
        {
          id: 'proc-2',
          type: 'Type2',
          version: '2.0.0',
          tags: ['database'],
          restricted: true
        },
        {
          id: 'proc-3',
          type: 'Type3',
          version: '3.0.0',
          tags: ['network'],
          restricted: false
        }
      ];

      const restrictedProcessors = processors.filter(p => p.restricted === true);
      expect(restrictedProcessors).toHaveLength(1);
      expect(restrictedProcessors[0].id).toBe('proc-2');

      const processorIds = processors.map(p => p.id);
      expect(processorIds).toEqual(['proc-1', 'proc-2', 'proc-3']);

      const foundProcessor = processors.find(p => p.type === 'Type2');
      expect(foundProcessor?.id).toBe('proc-2');

      const sortedByVersion = [...processors].sort((a, b) => 
        compareProcessorVersions(a.version, b.version)
      );
      expect(sortedByVersion[0].id).toBe('proc-1');
      expect(sortedByVersion[2].id).toBe('proc-3');
    });

    it('should support spread operator for creating variations', () => {
      const baseProcessor: ProcessorType = {
        id: 'base',
        type: 'BaseProcessor',
        version: '1.0.0',
        tags: ['base']
      };

      const extendedProcessor: ProcessorType = {
        ...baseProcessor,
        id: 'extended',
        description: 'Extended processor',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };

      expect(extendedProcessor.id).toBe('extended');
      expect(extendedProcessor.type).toBe('BaseProcessor');
      expect(extendedProcessor.description).toBe('Extended processor');
      expect(baseProcessor.description).toBeUndefined();
    });

    it('should handle special characters in properties', () => {
      const processor: ProcessorType = {
        id: 'processor-with-dashes-123',
        type: 'Special/Processor:Type',
        fullType: 'org.apache.nifi.processors.Special$Processor',
        version: '2.3.0-RC1',
        tags: ['special-tag', 'tag:with:colon', 'tag/with/slash'],
        description: 'Processor with "quotes" and \'apostrophes\' and $pecial ch@rs'
      };

      expect(processor.id).toContain('-');
      expect(processor.type).toContain('/');
      expect(processor.fullType).toContain('$');
      expect(processor.version).toContain('-');
      expect(processor.tags[1]).toContain(':');
      expect(processor.description).toContain('"');
    });

    it('should support empty and non-empty descriptions', () => {
      const processorWithDescription: ProcessorType = {
        id: 'with-desc',
        type: 'Processor1',
        version: '1.0.0',
        tags: [],
        description: 'This processor reads data from various sources and transforms it'
      };

      const processorWithEmptyDescription: ProcessorType = {
        id: 'empty-desc',
        type: 'Processor2',
        version: '1.0.0',
        tags: [],
        description: ''
      };

      const processorWithoutDescription: ProcessorType = {
        id: 'no-desc',
        type: 'Processor3',
        version: '1.0.0',
        tags: []
      };

      expect(processorWithDescription.description?.length).toBeGreaterThan(0);
      expect(processorWithEmptyDescription.description).toBe('');
      expect(processorWithoutDescription.description).toBeUndefined();
    });

    it('should support multiple tags with categorization', () => {
      const processor: ProcessorType = {
        id: 'multi-tag',
        type: 'MultiTagProcessor',
        version: '1.0.0',
        tags: ['file', 'file-system', 'input', 'output', 'standard']
      };

      const fileTags = processor.tags.filter(tag => tag.startsWith('file'));
      expect(fileTags).toHaveLength(2);

      const ioTags = processor.tags.filter(tag => tag === 'input' || tag === 'output');
      expect(ioTags).toHaveLength(2);

      expect(processor.tags).toContain('standard');
    });

    it('should support object destructuring', () => {
      const processor: ProcessorType = {
        id: 'destructure-test',
        type: 'DestructureProcessor',
        version: '1.0.0',
        tags: ['tag1', 'tag2'],
        description: 'Test processor',
        restricted: false,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };

      const { id, type, version, tags, description, restricted, bundle } = processor;
      expect(id).toBe('destructure-test');
      expect(type).toBe('DestructureProcessor');
      expect(version).toBe('1.0.0');
      expect(tags).toHaveLength(2);
      expect(description).toBe('Test processor');
      expect(restricted).toBe(false);
      expect(bundle?.group).toBe('org.apache.nifi');
    });

    it('should support partial updates', () => {
      const originalProcessor: ProcessorType = {
        id: 'original',
        type: 'OriginalType',
        version: '1.0.0',
        tags: ['original']
      };

      const updatedProcessor: ProcessorType = {
        ...originalProcessor,
        description: 'Added description',
        restricted: true
      };

      expect(updatedProcessor.id).toBe(originalProcessor.id);
      expect(updatedProcessor.description).toBe('Added description');
      expect(updatedProcessor.restricted).toBe(true);
      expect(originalProcessor.description).toBeUndefined();
    });

    it('should handle deeply nested type checks', () => {
      const processor: ProcessorType = {
        id: 'nested-type',
        type: 'NestedProcessor',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-nested-processors-nar',
          version: '2.3.0'
        }
      };

      expect(processor.bundle?.group).toBe('org.apache.nifi');
      expect(processor.bundle?.artifact).toBe('nifi-nested-processors-nar');
      expect(processor.bundle?.version).toBe('2.3.0');
      
      if (processor.bundle) {
        const { group, artifact, version } = processor.bundle;
        expect(group).toBeTruthy();
        expect(artifact).toBeTruthy();
        expect(version).toBeTruthy();
      }
    });

    it('should support comparison operations', () => {
      const processor1: ProcessorType = {
        id: 'processor-1',
        type: 'Type1',
        version: '1.0.0',
        tags: []
      };

      const processor2: ProcessorType = {
        id: 'processor-2',
        type: 'Type1',
        version: '1.0.0',
        tags: []
      };

      expect(processor1.type).toBe(processor2.type);
      expect(processor1.version).toBe(processor2.version);
      expect(processor1.id).not.toBe(processor2.id);
    });

    it('should handle JSON serialization and deserialization', () => {
      const original: ProcessorType = {
        id: 'json-test',
        type: 'JSONProcessor',
        fullType: 'org.apache.nifi.processors.JSONProcessor',
        version: '2.3.0',
        tags: ['json', 'serialization'],
        description: 'Test JSON serialization',
        restricted: false,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-json-nar',
          version: '2.3.0'
        }
      };

      const json = JSON.stringify(original);
      const parsed: ProcessorType = JSON.parse(json);

      expect(parsed).toEqual(original);
      expect(parsed.id).toBe(original.id);
      expect(parsed.tags).toEqual(original.tags);
      expect(parsed.bundle).toEqual(original.bundle);
    });

    it('should support readonly-like usage patterns', () => {
      const processor: Readonly<ProcessorType> = {
        id: 'readonly-test',
        type: 'ReadonlyProcessor',
        version: '1.0.0',
        tags: Object.freeze(['tag1', 'tag2'])
      };

      expect(processor.id).toBe('readonly-test');
      expect(processor.tags).toHaveLength(2);
      expect(Object.isFrozen(processor.tags)).toBe(true);
    });

    it('should support conditional property assignment', () => {
      const hasDescription = true;
      const isRestricted = false;

      const processor: ProcessorType = {
        id: 'conditional',
        type: 'ConditionalProcessor',
        version: '1.0.0',
        tags: [],
        ...(hasDescription && { description: 'Conditional description' }),
        ...(isRestricted && { restricted: true })
      };

      expect(processor.description).toBe('Conditional description');
      expect(processor.restricted).toBeUndefined();
    });

    it('should support Map and Set operations with processor IDs', () => {
      const processors: ProcessorType[] = [
        { id: 'id-1', type: 'Type1', version: '1.0.0', tags: [] },
        { id: 'id-2', type: 'Type2', version: '1.0.0', tags: [] },
        { id: 'id-3', type: 'Type3', version: '1.0.0', tags: [] }
      ];

      const processorMap = new Map<string, ProcessorType>();
      processors.forEach(processor => {
        processorMap.set(processor.id, processor);
      });

      expect(processorMap.size).toBe(3);
      expect(processorMap.get('id-2')?.type).toBe('Type2');

      const idSet = new Set(processors.map(p => p.id));
      expect(idSet.size).toBe(3);
      expect(idSet.has('id-1')).toBe(true);
    });

    it('should support filtering and sorting', () => {
      const processors: ProcessorType[] = [
        { id: 'c', type: 'TypeC', version: '3.0.0', tags: [], restricted: true },
        { id: 'a', type: 'TypeA', version: '1.0.0', tags: [], restricted: false },
        { id: 'b', type: 'TypeB', version: '2.0.0', tags: [] }
      ];

      const sortedById = [...processors].sort((a, b) => a.id.localeCompare(b.id));
      expect(sortedById.map(p => p.id)).toEqual(['a', 'b', 'c']);

      const restrictedOnly = processors.filter(p => p.restricted === true);
      expect(restrictedOnly).toHaveLength(1);
      expect(restrictedOnly[0].id).toBe('c');

      const withRestricted = processors.filter(p => p.restricted !== undefined);
      expect(withRestricted).toHaveLength(2);
    });

    it('should validate type compatibility with Partial', () => {
      const partialProcessor: Partial<ProcessorType> = {
        id: 'partial-id',
        type: 'PartialType'
      };

      expect(partialProcessor.id).toBe('partial-id');
      expect(partialProcessor.version).toBeUndefined();
      expect(partialProcessor.tags).toBeUndefined();
    });

    it('should validate type compatibility with Pick', () => {
      type ProcessorIdentifier = Pick<ProcessorType, 'id' | 'type'>;
      
      const identifier: ProcessorIdentifier = {
        id: 'pick-id',
        type: 'PickType'
      };

      expect(identifier.id).toBe('pick-id');
      expect(identifier.type).toBe('PickType');
    });

    it('should validate type compatibility with Omit', () => {
      type ProcessorWithoutBundle = Omit<ProcessorType, 'bundle'>;
      
      const processor: ProcessorWithoutBundle = {
        id: 'omit-id',
        type: 'OmitType',
        version: '1.0.0',
        tags: [],
        description: 'Processor without bundle'
      };

      expect(processor.id).toBe('omit-id');
      expect(processor.description).toBe('Processor without bundle');
    });

    it('should support grouping processors by tag', () => {
      const processors: ProcessorType[] = [
        { id: '1', type: 'GetFile', version: '1.0', tags: ['file', 'input'] },
        { id: '2', type: 'PutFile', version: '1.0', tags: ['file', 'output'] },
        { id: '3', type: 'GetHTTP', version: '1.0', tags: ['http', 'input'] }
      ];

      const fileProcessors = processors.filter(p => p.tags.includes('file'));
      expect(fileProcessors).toHaveLength(2);

      const inputProcessors = processors.filter(p => p.tags.includes('input'));
      expect(inputProcessors).toHaveLength(2);

      const outputProcessors = processors.filter(p => p.tags.includes('output'));
      expect(outputProcessors).toHaveLength(1);
    });

    it('should handle processor with long description', () => {
      const longDescription = 'This is a very detailed processor description that explains ' +
        'what the processor does, how it works, what properties it has, ' +
        'and various use cases where it might be applicable. It can contain ' +
        'multiple sentences and technical details about the implementation.';

      const processor: ProcessorType = {
        id: 'long-desc',
        type: 'DetailedProcessor',
        version: '1.0.0',
        tags: ['detailed'],
        description: longDescription
      };

      expect(processor.description?.length).toBeGreaterThan(100);
      expect(processor.description).toContain('detailed');
      expect(processor.description).toContain('implementation');
    });

    it('should support chaining array methods on tags', () => {
      const processor: ProcessorType = {
        id: 'chain-test',
        type: 'ChainProcessor',
        version: '1.0.0',
        tags: ['file', 'database', 'network', 'security']
      };

      const result = processor.tags
        .filter(tag => tag.length > 4)
        .map(tag => tag.toUpperCase())
        .sort();

      expect(result).toEqual(['DATABASE', 'NETWORK', 'SECURITY']);
    });

    it('should support required properties with transformer comment', () => {
      // fullType is mentioned as "always set by transformer" in the interface
      const processor: ProcessorType = {
        id: 'transformer-test',
        type: 'TransformProcessor',
        fullType: 'org.apache.nifi.processors.standard.TransformProcessor',
        version: '1.0.0',
        tags: [],
        description: '', // Always set by transformer (empty string if none)
        restricted: false
      };

      expect(processor.fullType).toBe('org.apache.nifi.processors.standard.TransformProcessor');
      expect(processor.description).toBe('');
      expect(processor.restricted).toBe(false);
    });

    it('should handle processors with duplicate tags', () => {
      const processor: ProcessorType = {
        id: 'dup-tags',
        type: 'DuplicateTagProcessor',
        version: '1.0.0',
        tags: ['file', 'input', 'file', 'output']
      };

      const uniqueTags = [...new Set(processor.tags)];
      expect(processor.tags).toHaveLength(4);
      expect(uniqueTags).toHaveLength(3);
      expect(uniqueTags).toEqual(['file', 'input', 'output']);
    });

    it('should support complex bundle version formats', () => {
      const processors: ProcessorType[] = [
        {
          id: 'stable',
          type: 'Stable',
          version: '2.3.0',
          tags: [],
          bundle: { group: 'org.apache.nifi', artifact: 'nifi-nar', version: '2.3.0' }
        },
        {
          id: 'snapshot',
          type: 'Snapshot',
          version: '2.4.0-SNAPSHOT',
          tags: [],
          bundle: { group: 'org.apache.nifi', artifact: 'nifi-nar', version: '2.4.0-SNAPSHOT' }
        },
        {
          id: 'rc',
          type: 'RC',
          version: '2.5.0-RC1',
          tags: [],
          bundle: { group: 'org.apache.nifi', artifact: 'nifi-nar', version: '2.5.0-RC1' }
        }
      ];

      expect(processors[0].bundle?.version).not.toContain('-');
      expect(processors[1].bundle?.version).toContain('SNAPSHOT');
      expect(processors[2].bundle?.version).toContain('RC');
    });
  });
});


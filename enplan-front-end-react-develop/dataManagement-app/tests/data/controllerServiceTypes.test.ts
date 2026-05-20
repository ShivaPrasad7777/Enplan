import { ControllerServiceType } from '../../src/data/controllerServiceTypes';

// Helper functions to test type guards and validators
function isValidControllerServiceType(obj: any): obj is ControllerServiceType {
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

function createControllerServiceType(
  id: string,
  type: string,
  version: string,
  tags: string[] = [],
  options?: Partial<Omit<ControllerServiceType, 'id' | 'type' | 'version' | 'tags'>>
): ControllerServiceType {
  return {
    id,
    type,
    version,
    tags,
    ...options
  };
}

function cloneControllerServiceType(service: ControllerServiceType): ControllerServiceType {
  return {
    ...service,
    tags: [...service.tags],
    bundle: service.bundle ? { ...service.bundle } : undefined
  };
}

describe('controllerServiceTypes', () => {
  describe('Type Guard: isValidControllerServiceType', () => {
    it('should validate a valid controller service type', () => {
      const validService = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: []
      };
      expect(isValidControllerServiceType(validService)).toBe(true);
    });

    it('should reject invalid objects', () => {
      expect(isValidControllerServiceType(null)).toBe(false);
      expect(isValidControllerServiceType(undefined)).toBe(false);
      expect(isValidControllerServiceType('string')).toBe(false);
      expect(isValidControllerServiceType(123)).toBe(false);
    });

    it('should reject objects missing required properties', () => {
      expect(isValidControllerServiceType({ id: 'test' })).toBe(false);
      expect(isValidControllerServiceType({ type: 'test' })).toBe(false);
      expect(isValidControllerServiceType({ version: '1.0' })).toBe(false);
      expect(isValidControllerServiceType({ tags: [] })).toBe(false);
    });

    it('should validate object with optional properties', () => {
      const serviceWithOptionals = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: ['tag1'],
        fullType: 'org.apache.nifi.TestService',
        description: 'Test description',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };
      expect(isValidControllerServiceType(serviceWithOptionals)).toBe(true);
    });
  });

  describe('Factory: createControllerServiceType', () => {
    it('should create a minimal controller service type', () => {
      const service = createControllerServiceType('id-1', 'Type1', '1.0.0');
      expect(service.id).toBe('id-1');
      expect(service.type).toBe('Type1');
      expect(service.version).toBe('1.0.0');
      expect(service.tags).toEqual([]);
    });

    it('should create a controller service type with tags', () => {
      const service = createControllerServiceType('id-1', 'Type1', '1.0.0', ['tag1', 'tag2']);
      expect(service.tags).toEqual(['tag1', 'tag2']);
    });

    it('should create a controller service type with options', () => {
      const service = createControllerServiceType('id-1', 'Type1', '1.0.0', [], {
        fullType: 'org.apache.nifi.Type1',
        description: 'Test service',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      });
      expect(service.fullType).toBe('org.apache.nifi.Type1');
      expect(service.description).toBe('Test service');
      expect(service.restricted).toBe(true);
      expect(service.bundle?.group).toBe('org.apache.nifi');
    });
  });

  describe('Utility: cloneControllerServiceType', () => {
    it('should create a deep copy of a service', () => {
      const original: ControllerServiceType = {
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
      const cloned = cloneControllerServiceType(original);
      
      expect(cloned).toEqual(original);
      expect(cloned).not.toBe(original);
      expect(cloned.tags).not.toBe(original.tags);
      expect(cloned.bundle).not.toBe(original.bundle);
    });

    it('should clone without mutating original', () => {
      const original: ControllerServiceType = {
        id: 'original',
        type: 'Type1',
        version: '1.0.0',
        tags: ['tag1']
      };
      const cloned = cloneControllerServiceType(original);
      cloned.tags.push('tag2');
      
      expect(original.tags).toEqual(['tag1']);
      expect(cloned.tags).toEqual(['tag1', 'tag2']);
    });
  });

  describe('ControllerServiceType interface', () => {
    it('should define required properties', () => {
      const service: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: []
      };

      expect(service.id).toBe('test-id');
      expect(service.type).toBe('TestService');
      expect(service.version).toBe('1.0.0');
      expect(service.tags).toEqual([]);
    });

    it('should support optional fullType property', () => {
      const service: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        fullType: 'org.apache.nifi.services.TestService',
        version: '1.0.0',
        tags: []
      };

      expect(service.fullType).toBe('org.apache.nifi.services.TestService');
    });

    it('should support optional description property', () => {
      const service: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: [],
        description: 'A test service description'
      };

      expect(service.description).toBe('A test service description');
    });

    it('should support optional restricted property', () => {
      const restrictedService: ControllerServiceType = {
        id: 'test-id',
        type: 'RestrictedService',
        version: '1.0.0',
        tags: [],
        restricted: true
      };

      expect(restrictedService.restricted).toBe(true);

      const unrestrictedService: ControllerServiceType = {
        id: 'test-id-2',
        type: 'UnrestrictedService',
        version: '1.0.0',
        tags: [],
        restricted: false
      };

      expect(unrestrictedService.restricted).toBe(false);
    });

    it('should support optional bundle property', () => {
      const service: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-services-api-nar',
          version: '2.3.0'
        }
      };

      expect(service.bundle).toBeDefined();
      expect(service.bundle?.group).toBe('org.apache.nifi');
      expect(service.bundle?.artifact).toBe('nifi-standard-services-api-nar');
      expect(service.bundle?.version).toBe('2.3.0');
    });

    it('should support tags array', () => {
      const serviceWithTags: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: ['database', 'connection', 'pooling']
      };

      expect(serviceWithTags.tags).toHaveLength(3);
      expect(serviceWithTags.tags).toContain('database');
      expect(serviceWithTags.tags).toContain('connection');
      expect(serviceWithTags.tags).toContain('pooling');
    });

    it('should support empty tags array', () => {
      const service: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: []
      };

      expect(service.tags).toEqual([]);
      expect(service.tags).toHaveLength(0);
    });

    it('should support all properties together', () => {
      const fullService: ControllerServiceType = {
        id: 'full-service-id',
        type: 'FullService',
        fullType: 'org.apache.nifi.services.FullService',
        version: '2.3.0',
        tags: ['tag1', 'tag2'],
        description: 'A full service with all properties',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-services-api-nar',
          version: '2.3.0'
        }
      };

      expect(fullService.id).toBe('full-service-id');
      expect(fullService.type).toBe('FullService');
      expect(fullService.fullType).toBe('org.apache.nifi.services.FullService');
      expect(fullService.version).toBe('2.3.0');
      expect(fullService.tags).toEqual(['tag1', 'tag2']);
      expect(fullService.description).toBe('A full service with all properties');
      expect(fullService.restricted).toBe(true);
      expect(fullService.bundle).toBeDefined();
      expect(fullService.bundle?.group).toBe('org.apache.nifi');
      expect(fullService.bundle?.artifact).toBe('nifi-standard-services-api-nar');
      expect(fullService.bundle?.version).toBe('2.3.0');
    });

    it('should handle minimal service definition', () => {
      const minimalService: ControllerServiceType = {
        id: 'minimal-id',
        type: 'MinimalService',
        version: '1.0.0',
        tags: []
      };

      expect(minimalService.id).toBe('minimal-id');
      expect(minimalService.type).toBe('MinimalService');
      expect(minimalService.version).toBe('1.0.0');
      expect(minimalService.tags).toEqual([]);
      expect(minimalService.fullType).toBeUndefined();
      expect(minimalService.description).toBeUndefined();
      expect(minimalService.restricted).toBeUndefined();
      expect(minimalService.bundle).toBeUndefined();
    });

    it('should support different version formats', () => {
      const service1: ControllerServiceType = {
        id: 'test-1',
        type: 'Service1',
        version: '1.0.0',
        tags: []
      };

      const service2: ControllerServiceType = {
        id: 'test-2',
        type: 'Service2',
        version: '2.3.0-SNAPSHOT',
        tags: []
      };

      const service3: ControllerServiceType = {
        id: 'test-3',
        type: 'Service3',
        version: '3',
        tags: []
      };

      expect(service1.version).toBe('1.0.0');
      expect(service2.version).toBe('2.3.0-SNAPSHOT');
      expect(service3.version).toBe('3');
    });

    it('should support complex fullType patterns', () => {
      const services: ControllerServiceType[] = [
        {
          id: 'azure-service',
          type: 'AzureService',
          fullType: 'org.apache.nifi.services.azure.storage.ADLSCredentialsControllerService',
          version: '2.3.0',
          tags: ['azure', 'cloud']
        },
        {
          id: 'db-service',
          type: 'DBCPConnectionPool',
          fullType: 'org.apache.nifi.dbcp.DBCPConnectionPool',
          version: '2.3.0',
          tags: ['database']
        },
        {
          id: 'ssl-service',
          type: 'StandardSSLContextService',
          fullType: 'org.apache.nifi.ssl.StandardSSLContextService',
          version: '2.3.0',
          tags: ['security', 'ssl']
        }
      ];

      services.forEach(service => {
        expect(service.fullType).toBeDefined();
        expect(service.fullType).toContain('org.apache.nifi');
      });
    });

    it('should handle array manipulation on tags', () => {
      const service: ControllerServiceType = {
        id: 'test-id',
        type: 'TestService',
        version: '1.0.0',
        tags: ['initial']
      };

      service.tags.push('added');
      expect(service.tags).toContain('added');

      const filtered = service.tags.filter(tag => tag !== 'initial');
      expect(filtered).toEqual(['added']);

      const mapped = service.tags.map(tag => tag.toUpperCase());
      expect(mapped).toEqual(['INITIAL', 'ADDED']);
    });

    it('should support bundle with different artifact types', () => {
      const narBundle: ControllerServiceType = {
        id: 'nar-service',
        type: 'NARService',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-standard-services-api-nar',
          version: '2.3.0'
        }
      };

      const customBundle: ControllerServiceType = {
        id: 'custom-service',
        type: 'CustomService',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'com.example',
          artifact: 'custom-controller-services',
          version: '1.0.0-beta'
        }
      };

      expect(narBundle.bundle?.artifact).toContain('nar');
      expect(customBundle.bundle?.group).toBe('com.example');
    });

    it('should allow undefined optional properties', () => {
      const service: ControllerServiceType = {
        id: 'test',
        type: 'Test',
        version: '1.0',
        tags: [],
        fullType: undefined,
        description: undefined,
        restricted: undefined,
        bundle: undefined
      };

      expect(service.fullType).toBeUndefined();
      expect(service.description).toBeUndefined();
      expect(service.restricted).toBeUndefined();
      expect(service.bundle).toBeUndefined();
    });

    it('should support services array operations', () => {
      const services: ControllerServiceType[] = [
        {
          id: 'service-1',
          type: 'Type1',
          version: '1.0.0',
          tags: ['tag1'],
          restricted: false
        },
        {
          id: 'service-2',
          type: 'Type2',
          version: '2.0.0',
          tags: ['tag2'],
          restricted: true
        },
        {
          id: 'service-3',
          type: 'Type3',
          version: '3.0.0',
          tags: ['tag3'],
          restricted: false
        }
      ];

      const restrictedServices = services.filter(s => s.restricted === true);
      expect(restrictedServices).toHaveLength(1);
      expect(restrictedServices[0].id).toBe('service-2');

      const serviceIds = services.map(s => s.id);
      expect(serviceIds).toEqual(['service-1', 'service-2', 'service-3']);

      const foundService = services.find(s => s.type === 'Type2');
      expect(foundService?.id).toBe('service-2');
    });

    it('should support complex nested bundle structure', () => {
      const service: ControllerServiceType = {
        id: 'complex-service',
        type: 'ComplexService',
        fullType: 'org.apache.nifi.services.ComplexService',
        version: '2.3.0',
        tags: ['complex', 'test'],
        description: 'A complex service with nested bundle',
        restricted: true,
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-complex-services-nar',
          version: '2.3.0'
        }
      };

      expect(service.bundle).toBeDefined();
      expect(Object.keys(service.bundle!)).toEqual(['group', 'artifact', 'version']);
      expect(service.bundle!.group).toBeTruthy();
      expect(service.bundle!.artifact).toBeTruthy();
      expect(service.bundle!.version).toBeTruthy();
    });

    it('should support spread operator for creating variations', () => {
      const baseService: ControllerServiceType = {
        id: 'base',
        type: 'BaseService',
        version: '1.0.0',
        tags: []
      };

      const extendedService: ControllerServiceType = {
        ...baseService,
        id: 'extended',
        description: 'Extended service',
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };

      expect(extendedService.id).toBe('extended');
      expect(extendedService.type).toBe('BaseService');
      expect(extendedService.description).toBe('Extended service');
      expect(baseService.description).toBeUndefined();
    });

    it('should handle special characters in properties', () => {
      const service: ControllerServiceType = {
        id: 'service-with-special-chars-2024',
        type: 'Special/Service:Type',
        fullType: 'org.apache.nifi.services.SpecialService$Inner',
        version: '2.3.0-RC1',
        tags: ['special-tag', 'tag:with:colon', 'tag/with/slash'],
        description: 'Service with "quotes" and \'apostrophes\' and $pecial ch@rs'
      };

      expect(service.id).toContain('-');
      expect(service.type).toContain('/');
      expect(service.fullType).toContain('$');
      expect(service.version).toContain('-');
      expect(service.tags[1]).toContain(':');
      expect(service.description).toContain('"');
    });

    it('should support empty and non-empty descriptions', () => {
      const serviceWithDescription: ControllerServiceType = {
        id: 'with-desc',
        type: 'Service1',
        version: '1.0.0',
        tags: [],
        description: 'This is a detailed description of the service functionality'
      };

      const serviceWithEmptyDescription: ControllerServiceType = {
        id: 'empty-desc',
        type: 'Service2',
        version: '1.0.0',
        tags: [],
        description: ''
      };

      const serviceWithoutDescription: ControllerServiceType = {
        id: 'no-desc',
        type: 'Service3',
        version: '1.0.0',
        tags: []
      };

      expect(serviceWithDescription.description?.length).toBeGreaterThan(0);
      expect(serviceWithEmptyDescription.description).toBe('');
      expect(serviceWithoutDescription.description).toBeUndefined();
    });

    it('should support multiple tags with same prefix', () => {
      const service: ControllerServiceType = {
        id: 'multi-tag',
        type: 'MultiTagService',
        version: '1.0.0',
        tags: ['nifi', 'nifi-standard', 'nifi-core', 'database', 'database-connection']
      };

      const nifiTags = service.tags.filter(tag => tag.startsWith('nifi'));
      expect(nifiTags).toHaveLength(3);

      const dbTags = service.tags.filter(tag => tag.startsWith('database'));
      expect(dbTags).toHaveLength(2);
    });

    it('should support object destructuring', () => {
      const service: ControllerServiceType = {
        id: 'destructure-test',
        type: 'DestructureService',
        version: '1.0.0',
        tags: ['tag1', 'tag2'],
        description: 'Test service',
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-test-nar',
          version: '2.3.0'
        }
      };

      const { id, type, version, tags, description, bundle } = service;
      expect(id).toBe('destructure-test');
      expect(type).toBe('DestructureService');
      expect(version).toBe('1.0.0');
      expect(tags).toHaveLength(2);
      expect(description).toBe('Test service');
      expect(bundle?.group).toBe('org.apache.nifi');
    });

    it('should support partial updates', () => {
      const originalService: ControllerServiceType = {
        id: 'original',
        type: 'OriginalType',
        version: '1.0.0',
        tags: ['original']
      };

      const updatedService: ControllerServiceType = {
        ...originalService,
        description: 'Added description',
        restricted: true
      };

      expect(updatedService.id).toBe(originalService.id);
      expect(updatedService.description).toBe('Added description');
      expect(updatedService.restricted).toBe(true);
      expect(originalService.description).toBeUndefined();
    });

    it('should handle deeply nested type checks', () => {
      const service: ControllerServiceType = {
        id: 'nested-type',
        type: 'NestedService',
        version: '1.0.0',
        tags: [],
        bundle: {
          group: 'org.apache.nifi',
          artifact: 'nifi-nested-services-nar',
          version: '2.3.0'
        }
      };

      expect(service.bundle?.group).toBe('org.apache.nifi');
      expect(service.bundle?.artifact).toBe('nifi-nested-services-nar');
      expect(service.bundle?.version).toBe('2.3.0');
      
      // Type check ensures bundle is not undefined before accessing
      if (service.bundle) {
        const { group, artifact, version } = service.bundle;
        expect(group).toBeTruthy();
        expect(artifact).toBeTruthy();
        expect(version).toBeTruthy();
      }
    });

    it('should support comparison operations', () => {
      const service1: ControllerServiceType = {
        id: 'service-1',
        type: 'Type1',
        version: '1.0.0',
        tags: []
      };

      const service2: ControllerServiceType = {
        id: 'service-2',
        type: 'Type1',
        version: '1.0.0',
        tags: []
      };

      expect(service1.type).toBe(service2.type);
      expect(service1.version).toBe(service2.version);
      expect(service1.id).not.toBe(service2.id);
    });

    it('should handle JSON serialization and deserialization', () => {
      const original: ControllerServiceType = {
        id: 'json-test',
        type: 'JSONService',
        fullType: 'org.apache.nifi.JSONService',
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
      const parsed: ControllerServiceType = JSON.parse(json);

      expect(parsed).toEqual(original);
      expect(parsed.id).toBe(original.id);
      expect(parsed.tags).toEqual(original.tags);
      expect(parsed.bundle).toEqual(original.bundle);
    });

    it('should support readonly-like usage patterns', () => {
      const service: Readonly<ControllerServiceType> = {
        id: 'readonly-test',
        type: 'ReadonlyService',
        version: '1.0.0',
        tags: Object.freeze(['tag1', 'tag2'])
      };

      expect(service.id).toBe('readonly-test');
      expect(service.tags).toHaveLength(2);
      expect(Object.isFrozen(service.tags)).toBe(true);
    });

    it('should support conditional property assignment', () => {
      const hasDescription = true;
      const isRestricted = false;

      const service: ControllerServiceType = {
        id: 'conditional',
        type: 'ConditionalService',
        version: '1.0.0',
        tags: [],
        ...(hasDescription && { description: 'Conditional description' }),
        ...(isRestricted && { restricted: true })
      };

      expect(service.description).toBe('Conditional description');
      expect(service.restricted).toBeUndefined();
    });

    it('should support Map and Set operations with service IDs', () => {
      const services: ControllerServiceType[] = [
        { id: 'id-1', type: 'Type1', version: '1.0.0', tags: [] },
        { id: 'id-2', type: 'Type2', version: '1.0.0', tags: [] },
        { id: 'id-3', type: 'Type3', version: '1.0.0', tags: [] }
      ];

      const serviceMap = new Map<string, ControllerServiceType>();
      services.forEach(service => {
        serviceMap.set(service.id, service);
      });

      expect(serviceMap.size).toBe(3);
      expect(serviceMap.get('id-2')?.type).toBe('Type2');

      const idSet = new Set(services.map(s => s.id));
      expect(idSet.size).toBe(3);
      expect(idSet.has('id-1')).toBe(true);
    });

    it('should support filtering and sorting', () => {
      const services: ControllerServiceType[] = [
        { id: 'c', type: 'TypeC', version: '3.0.0', tags: [], restricted: true },
        { id: 'a', type: 'TypeA', version: '1.0.0', tags: [], restricted: false },
        { id: 'b', type: 'TypeB', version: '2.0.0', tags: [] }
      ];

      const sortedById = [...services].sort((a, b) => a.id.localeCompare(b.id));
      expect(sortedById.map(s => s.id)).toEqual(['a', 'b', 'c']);

      const restrictedOnly = services.filter(s => s.restricted === true);
      expect(restrictedOnly).toHaveLength(1);
      expect(restrictedOnly[0].id).toBe('c');

      const withRestricted = services.filter(s => s.restricted !== undefined);
      expect(withRestricted).toHaveLength(2);
    });

    it('should validate type compatibility with Partial', () => {
      const partialService: Partial<ControllerServiceType> = {
        id: 'partial-id',
        type: 'PartialType'
      };

      expect(partialService.id).toBe('partial-id');
      expect(partialService.version).toBeUndefined();
      expect(partialService.tags).toBeUndefined();
    });

    it('should validate type compatibility with Pick', () => {
      type ServiceIdentifier = Pick<ControllerServiceType, 'id' | 'type'>;
      
      const identifier: ServiceIdentifier = {
        id: 'pick-id',
        type: 'PickType'
      };

      expect(identifier.id).toBe('pick-id');
      expect(identifier.type).toBe('PickType');
    });

    it('should validate type compatibility with Omit', () => {
      type ServiceWithoutBundle = Omit<ControllerServiceType, 'bundle'>;
      
      const service: ServiceWithoutBundle = {
        id: 'omit-id',
        type: 'OmitType',
        version: '1.0.0',
        tags: [],
        description: 'Service without bundle'
      };

      expect(service.id).toBe('omit-id');
      expect(service.description).toBe('Service without bundle');
    });
  });
});


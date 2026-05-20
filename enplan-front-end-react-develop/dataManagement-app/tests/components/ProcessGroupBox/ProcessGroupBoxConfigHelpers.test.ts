import { extractProcessorProperties, createInitialValuesFromProcessorConfig, loadProcessorConfiguration } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigHelpers';

jest.mock('../../../src/components/ProcessGroupBox/processorConfigUtils', () => ({
  mapSchedulingStrategyFromAPI: (s: string) => `Mapped-${s}`,
  mapExecutionNodeFromAPI: (e: string) => `Exec-${e}`,
  mapBulletinLevelFromAPI: (b: string) => `Bulletin-${b}`,
}));

const mockGetProcessor = jest.fn();
const mockGetProcessorHistory = jest.fn();

jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    getProcessor: (...args: any[]) => mockGetProcessor(...args),
    getProcessorHistory: (...args: any[]) => mockGetProcessorHistory(...args),
  }
}));

describe('ProcessGroupBoxConfigHelpers', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('extractProcessorProperties', () => {
    it('returns empty object when config undefined', () => {
      const result = extractProcessorProperties(undefined as any);
      expect(result).toEqual({});
    });

    it('converts values to strings and handles null/undefined', () => {
      const config = {
        properties: {
          a: 1,
          b: 'str',
          c: null,
          d: undefined,
          e: { nested: true }
        }
      } as any;
      const result = extractProcessorProperties(config);
      expect(result.a).toBe('1');
      expect(result.b).toBe('str');
      expect(result.c).toBe('');
      expect(result.d).toBe('');
      expect(result.e).toBe('[object Object]');
    });
    it('returns empty object when config has no properties', () => {
      const config = {};
      const result = extractProcessorProperties(config);
      expect(result).toEqual({});
    });

    it('handles properties with boolean and array values', () => {
      const config = {
        properties: {
          bool: true,
          arr: [1, 2, 3]
        }
      };
      const result = extractProcessorProperties(config);
      expect(result.bool).toBe('true');
      expect(result.arr).toBe('1,2,3');
    });
  });

  describe('createInitialValuesFromProcessorConfig', () => {
    it('maps fields and defaults correctly', () => {
      const component: any = {
        name: 'CompName',
        config: {
          comments: 'some comments',
          schedulingStrategy: 'TIMER',
          concurrentlySchedulableTaskCount: 5,
          schedulingPeriod: '10 sec',
          executionNode: 'ALL',
          bulletinLevel: 'INFO',
          autoTerminatedRelationships: ['success','failure'],
          retriedRelationships: ['other']
        }
      };

      const extractedProperties = { p1: 'v1' };
      const iv = createInitialValuesFromProcessorConfig(component, 'fallback', extractedProperties);

      expect(iv.configName).toBe('CompName');
      expect(iv.comments).toBe('some comments');
      expect(iv.schedulingStrategy).toBe('Mapped-TIMER');
      expect(iv.concurrentTasks).toBe('5');
      expect(iv.runSchedule).toBe('10 sec');
      expect(iv.execution).toBe('Exec-ALL');
      expect(iv.successTerminate).toBe(true);
      expect(iv.successRetry).toBe(false);
      expect(iv.bulletinLevel).toBe('Bulletin-INFO');
      expect(iv.properties).toEqual(extractedProperties);
    });

    it('uses defaults when config missing', () => {
      const component: any = { name: undefined, config: undefined };
      const extractedProperties = {};
      const iv = createInitialValuesFromProcessorConfig(component, 'fallback-name', extractedProperties);
      expect(iv.configName).toBe('fallback-name');
      expect(iv.schedulingStrategy).toBe('Timer driven');
      expect(iv.concurrentTasks).toBe('1');
      expect(iv.runSchedule).toBe('0 Sec');
      expect(iv.execution).toBe('All nodes');
      expect(iv.successTerminate).toBe(false);
      expect(iv.successRetry).toBe(false);
      expect(iv.bulletinLevel).toBe('WARN');
    });
    it('handles missing relationships and relationship arrays', () => {
      const component: any = {
        name: 'Test',
        config: {
          autoTerminatedRelationships: undefined,
          retriedRelationships: undefined
        },
        relationships: [
          { name: 'rel1' },
          { name: 'rel2' }
        ]
      };
      const extractedProperties = {};
      const iv = createInitialValuesFromProcessorConfig(component, 'fallback', extractedProperties);
      expect(iv.relationshipsTerminate).toEqual({ rel1: false, rel2: false });
      expect(iv.relationshipsRetry).toEqual({ rel1: false, rel2: false });
    });

    it('handles missing relationships array on component', () => {
      const component: any = {
        name: 'Test',
        config: {}
      };
      const extractedProperties = {};
      const iv = createInitialValuesFromProcessorConfig(component, 'fallback', extractedProperties);
      expect(iv.relationshipsTerminate).toEqual({});
      expect(iv.relationshipsRetry).toEqual({});
    });

    it('handles undefined component', () => {
      const iv = createInitialValuesFromProcessorConfig(undefined as any, 'fallback', {});
      expect(iv.configName).toBe('fallback');
      expect(iv.schedulingStrategy).toBe('Timer driven');
      expect(iv.concurrentTasks).toBe('1');
      expect(iv.runSchedule).toBe('0 Sec');
      expect(iv.execution).toBe('All nodes');
      expect(iv.successTerminate).toBe(false);
      expect(iv.successRetry).toBe(false);
      expect(iv.bulletinLevel).toBe('WARN');
      expect(iv.relationshipsTerminate).toEqual({});
      expect(iv.relationshipsRetry).toEqual({});
    });
  });

  describe('loadProcessorConfiguration', () => {
    it('calls nifiApiService with trimmed id and returns data', async () => {
      mockGetProcessor.mockResolvedValue({ id: '  id1  ' });
      mockGetProcessorHistory.mockResolvedValue({ history: [] });

      const res = await loadProcessorConfiguration('  id1  ');
      expect(mockGetProcessor).toHaveBeenCalledWith('id1');
      expect(mockGetProcessorHistory).toHaveBeenCalledWith('id1');
      expect(res.processorDetails).toEqual({ id: '  id1  ' });
      expect(res.processorHistory).toEqual({ history: [] });
    });
  });
});

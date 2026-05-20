import { nifiApiService } from '../../../src/api/nifi/nifiApiService';
import {
    createInitialValuesFromProcessorConfig,
    extractProcessorProperties,
    loadProcessorConfiguration,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigHelpers';
import {
    createValuesChangedContext,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxContextHelpers';
import { ConfigurationHandlers } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxConfiguration';
import { ProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';

jest.mock('../../../src/api/nifi/nifiApiService');

describe('ProcessGroupBoxContextHelpers', () => {
  describe('createValuesChangedContext', () => {
    it('should create values changed context from state and configuration', () => {
      const state: Partial<ProcessGroupBoxState> = {
        initialValues: {
          configName: 'initial-name',
          parameterContext: 'initial-param',
        },
        schedulingStrategy: 'TIMER_DRIVEN',
        concurrentTasks: '1',
        runSchedule: '0 sec',
        execution: 'all-nodes',
        successTerminate: false,
        successRetry: false,
        properties: { prop1: 'value1' },
      };
      const configuration: Partial<ConfigurationHandlers> = {
        comments: 'test comment',
        parameterContext: 'param-context',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '0 Sec',
        defaultBackPressureObjectThreshold: '10000',
      };

      const result = createValuesChangedContext(
        state as ProcessGroupBoxState,
        true,
        'config-name',
        'component-name',
        configuration as ConfigurationHandlers
      );

      expect(result).toEqual({
        initialValues: state.initialValues,
        isProcessor: true,
        configName: 'config-name',
        name: 'component-name',
        schedulingStrategy: 'TIMER_DRIVEN',
        concurrentTasks: '1',
        runSchedule: '0 sec',
        execution: 'all-nodes',
        successTerminate: false,
        successRetry: false,
        properties: { prop1: 'value1' },
        comments: 'test comment',
        parameterContext: 'param-context',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '0 Sec',
        defaultBackPressureObjectThreshold: '10000',
      });
    });
  });

  describe('ProcessGroupBoxConfigHelpers', () => {
    afterEach(() => {
      jest.resetAllMocks();
    });

    it('extractProcessorProperties should convert values to strings and handle null/undefined', () => {
      const props = {
        a: 'alpha',
        b: 123,
        c: null,
        d: undefined,
      } as any;

      const result = extractProcessorProperties({ properties: props } as any);

      expect(result).toEqual({
        a: 'alpha',
        b: '123',
        c: '',
        d: '',
      });
    });

    it('extractProcessorProperties should return empty object when no properties', () => {
      const result = extractProcessorProperties(undefined as any);
      expect(result).toEqual({});
    });

    it('createInitialValuesFromProcessorConfig should map api values and defaults', () => {
      const component = {
        name: 'comp-name',
        config: {
          comments: 'my comments',
          schedulingStrategy: 'EVENT_DRIVEN',
          concurrentlySchedulableTaskCount: 5,
          schedulingPeriod: '10 sec',
          executionNode: 'PRIMARY',
          bulletinLevel: 'DEBUG',
          autoTerminatedRelationships: ['success'],
          retriedRelationships: ['success'],
          properties: { p1: 'v1' },
        },
      } as any;

      const extracted = { p1: 'v1' };

      const initial = createInitialValuesFromProcessorConfig(component, 'fallback', extracted);

      expect(initial.configName).toBe('comp-name');
      expect(initial.comments).toBe('my comments');
      expect(initial.schedulingStrategy).toBe('Event driven');
      expect(initial.concurrentTasks).toBe('5');
      expect(initial.runSchedule).toBe('10 sec');
      expect(initial.execution).toBe('Primary node only');
      expect(initial.successTerminate).toBe(true);
      expect(initial.successRetry).toBe(true);
      expect(initial.bulletinLevel).toBe('DEBUG');
      expect(initial.properties.p1).toBe('v1');
    });

    it('createInitialValuesFromProcessorConfig should use defaults when fields missing', () => {
      const component = { name: undefined, config: undefined } as any;
      const extracted: Record<string, string> = {};

      const initial = createInitialValuesFromProcessorConfig(component, 'fallback-name', extracted);

      expect(initial.configName).toBe('fallback-name');
      expect(initial.schedulingStrategy).toBe('Timer driven');
      expect(initial.concurrentTasks).toBe('1');
      expect(initial.runSchedule).toBe('0 Sec');
      expect(initial.execution).toBe('All nodes');
      expect(initial.successTerminate).toBe(false);
      expect(initial.successRetry).toBe(false);
      expect(initial.bulletinLevel).toBe('WARN');
    });

    it('loadProcessorConfiguration should trim id and return api results', async () => {
      (nifiApiService.getProcessor as jest.Mock).mockResolvedValue({ id: 'proc-1' });
      (nifiApiService.getProcessorHistory as jest.Mock).mockResolvedValue({ history: [] });

      const res = await loadProcessorConfiguration('  proc-1  ');

      expect(nifiApiService.getProcessor).toHaveBeenCalledWith('proc-1');
      expect(nifiApiService.getProcessorHistory).toHaveBeenCalledWith('proc-1');
      expect(res.processorDetails).toEqual({ id: 'proc-1' });
      expect(res.processorHistory).toEqual({ history: [] });
    });
  });
});


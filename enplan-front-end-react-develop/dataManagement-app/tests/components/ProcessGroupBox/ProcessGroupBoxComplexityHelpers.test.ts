import {
  checkProcessorValuesChanged,
  checkProcessGroupValuesChanged,
  checkProcessorSpecificValuesChanged,
  checkPropertiesChanged,
  ProcessorValuesContext,
  ProcessGroupValuesContext,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxComplexityHelpers';

describe('ProcessGroupBoxComplexityHelpers', () => {
  describe('checkProcessorValuesChanged', () => {
    it('should return false when all values match defaults', () => {
      const context: ProcessorValuesContext = {
        configName: 'test-name',
        name: 'test-name',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '1',
        runSchedule: '0 Sec',
        execution: 'All nodes',
        successTerminate: true,
        successRetry: true,
        properties: {},
        comments: '',
      };

      expect(checkProcessorValuesChanged(context)).toBe(false);
    });

    it('should return true when configName differs from name', () => {
      const context: ProcessorValuesContext = {
        configName: 'changed-name',
        name: 'test-name',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '1',
        runSchedule: '0 Sec',
        execution: 'All nodes',
        successTerminate: true,
        successRetry: true,
        properties: {},
        comments: '',
      };

      expect(checkProcessorValuesChanged(context)).toBe(true);
    });

    it('should return true when schedulingStrategy differs', () => {
      const context: ProcessorValuesContext = {
        configName: 'test-name',
        name: 'test-name',
        schedulingStrategy: 'CRON_DRIVEN',
        concurrentTasks: '1',
        runSchedule: '0 Sec',
        execution: 'All nodes',
        successTerminate: true,
        successRetry: true,
        properties: {},
        comments: '',
      };

      expect(checkProcessorValuesChanged(context)).toBe(true);
    });

    it('should return true when properties exist', () => {
      const context: ProcessorValuesContext = {
        configName: 'test-name',
        name: 'test-name',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '1',
        runSchedule: '0 Sec',
        execution: 'All nodes',
        successTerminate: true,
        successRetry: true,
        properties: { prop1: 'value1' },
        comments: '',
      };

      expect(checkProcessorValuesChanged(context)).toBe(true);
    });

    it('should return true when comments exist', () => {
      const context: ProcessorValuesContext = {
        configName: 'test-name',
        name: 'test-name',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '1',
        runSchedule: '0 Sec',
        execution: 'All nodes',
        successTerminate: true,
        successRetry: true,
        properties: {},
        comments: 'test comment',
      };

      expect(checkProcessorValuesChanged(context)).toBe(true);
    });

    // Additional edge/branch coverage
    it('checkProcessorValuesChanged: covers all branches', () => {
      // properties and comments
      expect(
        checkProcessorValuesChanged({
          configName: 'a', name: 'a', schedulingStrategy: 'Timer driven', concurrentTasks: '1', runSchedule: '0 Sec', execution: 'All nodes', successTerminate: true, successRetry: true, properties: { foo: 'bar' }, comments: ''
        })
      ).toBe(true);
      expect(
        checkProcessorValuesChanged({
          configName: 'a', name: 'a', schedulingStrategy: 'Timer driven', concurrentTasks: '1', runSchedule: '0 Sec', execution: 'All nodes', successTerminate: true, successRetry: true, properties: {}, comments: 'x'
        })
      ).toBe(true);
    });
  });

  describe('checkProcessGroupValuesChanged', () => {
    it('should return false when all values match initial values', () => {
      const context: ProcessGroupValuesContext = {
        configName: 'test-name',
        parameterContext: 'param',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '0 Sec',
        defaultBackPressureObjectThreshold: '10000',
        comments: '',
        initialValues: {
          configName: 'test-name',
          parameterContext: 'param',
          applyRecursively: false,
          executionEngine: 'Inherited',
          flowFileConcurrency: 'Single Batch Per Node',
          defaultFlowFileExpiration: '0 Sec',
          defaultBackPressureObjectThreshold: '10000',
          comments: '',
        },
      };

      expect(checkProcessGroupValuesChanged(context)).toBe(false);
    });

    it('should return true when configName differs', () => {
      const context: ProcessGroupValuesContext = {
        configName: 'changed-name',
        parameterContext: 'param',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '0 Sec',
        defaultBackPressureObjectThreshold: '10000',
        comments: '',
        initialValues: {
          configName: 'test-name',
          parameterContext: 'param',
          applyRecursively: false,
          executionEngine: 'Inherited',
          flowFileConcurrency: 'Single Batch Per Node',
          defaultFlowFileExpiration: '0 Sec',
          defaultBackPressureObjectThreshold: '10000',
          comments: '',
        },
      };

      expect(checkProcessGroupValuesChanged(context)).toBe(true);
    });

    it('should return true when parameterContext differs', () => {
      const context: ProcessGroupValuesContext = {
        configName: 'test-name',
        parameterContext: 'changed-param',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '0 Sec',
        defaultBackPressureObjectThreshold: '10000',
        comments: '',
        initialValues: {
          configName: 'test-name',
          parameterContext: 'param',
          applyRecursively: false,
          executionEngine: 'Inherited',
          flowFileConcurrency: 'Single Batch Per Node',
          defaultFlowFileExpiration: '0 Sec',
          defaultBackPressureObjectThreshold: '10000',
          comments: '',
        },
      };

      expect(checkProcessGroupValuesChanged(context)).toBe(true);
    });

    // Additional edge/branch coverage
    it('checkProcessGroupValuesChanged: covers all branches', () => {
      const initial = {
        configName: 'a', parameterContext: 'b', applyRecursively: false, executionEngine: 'x', flowFileConcurrency: 'y', defaultFlowFileExpiration: 'z', defaultBackPressureObjectThreshold: '1', comments: ''
      };
      // configName
      expect(
        checkProcessGroupValuesChanged({ ...initial, configName: 'diff', initialValues: initial })
      ).toBe(true);
      // parameterContext
      expect(
        checkProcessGroupValuesChanged({ ...initial, parameterContext: 'diff', initialValues: initial })
      ).toBe(true);
      // applyRecursively
      expect(
        checkProcessGroupValuesChanged({ ...initial, applyRecursively: true, initialValues: initial })
      ).toBe(true);
      // executionEngine
      expect(
        checkProcessGroupValuesChanged({ ...initial, executionEngine: 'diff', initialValues: initial })
      ).toBe(true);
      // flowFileConcurrency
      expect(
        checkProcessGroupValuesChanged({ ...initial, flowFileConcurrency: 'diff', initialValues: initial })
      ).toBe(true);
      // defaultFlowFileExpiration
      expect(
        checkProcessGroupValuesChanged({ ...initial, defaultFlowFileExpiration: 'diff', initialValues: initial })
      ).toBe(true);
      // defaultBackPressureObjectThreshold
      expect(
        checkProcessGroupValuesChanged({ ...initial, defaultBackPressureObjectThreshold: 'diff', initialValues: initial })
      ).toBe(true);
      // comments
      expect(
        checkProcessGroupValuesChanged({ ...initial, comments: 'diff', initialValues: initial })
      ).toBe(true);
    });
  });

  describe('checkProcessorSpecificValuesChanged', () => {
    it('should return false when all values match initial values', () => {
      const initialValues = {
        schedulingStrategy: 'TIMER_DRIVEN',
        concurrentTasks: '1',
        runSchedule: '0 sec',
        execution: 'all-nodes',
        successTerminate: false,
        successRetry: false,
      };

      expect(checkProcessorSpecificValuesChanged(
        'TIMER_DRIVEN',
        '1',
        '0 sec',
        'all-nodes',
        false,
        false,
        initialValues
      )).toBe(false);
    });

    it('should return true when schedulingStrategy differs', () => {
      const initialValues = {
        schedulingStrategy: 'TIMER_DRIVEN',
      };

      expect(checkProcessorSpecificValuesChanged(
        'CRON_DRIVEN',
        '1',
        '0 sec',
        'all-nodes',
        false,
        false,
        initialValues
      )).toBe(true);
    });

    it('should return true when concurrentTasks differs', () => {
      const initialValues = {
        concurrentTasks: '1',
      };

      expect(checkProcessorSpecificValuesChanged(
        'TIMER_DRIVEN',
        '2',
        '0 sec',
        'all-nodes',
        false,
        false,
        initialValues
      )).toBe(true);
    });

    it('checkProcessorSpecificValuesChanged: covers all branches', () => {
      const config = {
        schedulingStrategy: 'A',
        concurrentTasks: 'B',
        runSchedule: 'C',
        execution: 'D',
        successTerminate: true,
        successRetry: false,
        relationshipsTerminate: { foo: true },
        relationshipsRetry: { foo: false },
        bulletinLevel: 'WARN',
      };
      const initial = {
        schedulingStrategy: 'A',
        concurrentTasks: 'B',
        runSchedule: 'C',
        execution: 'D',
        successTerminate: true,
        successRetry: false,
        relationshipsTerminate: { foo: true },
        relationshipsRetry: { foo: false },
        bulletinLevel: 'WARN',
      };
      // No change
      expect(checkProcessorSpecificValuesChanged(config, initial)).toBe(false);
      // Change basic field
      expect(checkProcessorSpecificValuesChanged({ ...config, schedulingStrategy: 'X' }, initial)).toBe(true);
      // Change relationshipsTerminate
      expect(checkProcessorSpecificValuesChanged({ ...config, relationshipsTerminate: { foo: false } }, initial)).toBe(true);
      // Change relationshipsRetry
      expect(checkProcessorSpecificValuesChanged({ ...config, relationshipsRetry: { foo: true } }, initial)).toBe(true);
      // Change bulletinLevel
      expect(checkProcessorSpecificValuesChanged({ ...config, bulletinLevel: 'ERROR' }, initial)).toBe(true);
    });
  });

  describe('checkPropertiesChanged', () => {
    it('should return false when properties match initial properties', () => {
      const properties = { prop1: 'value1' };
      const initialProperties = { prop1: 'value1' };

      expect(checkPropertiesChanged(properties, initialProperties)).toBe(false);
    });

    it('should return true when properties differ', () => {
      const properties = { prop1: 'value1', prop2: 'value2' };
      const initialProperties = { prop1: 'value1' };

      expect(checkPropertiesChanged(properties, initialProperties)).toBe(true);
    });

    it('should return true when no initial properties and properties exist', () => {
      const properties = { prop1: 'value1' };

      expect(checkPropertiesChanged(properties)).toBe(true);
    });

    it('should return false when no initial properties and no properties', () => {
      const properties = {};

      expect(checkPropertiesChanged(properties)).toBe(false);
    });

    // Additional edge/branch coverage
    it('checkPropertiesChanged: covers all branches', () => {
      expect(
        checkPropertiesChanged({ foo: 'bar' }, { foo: 'baz' })
      ).toBe(true);
      expect(
        checkPropertiesChanged({ foo: 'bar' }, { foo: 'bar', extra: 'x' })
      ).toBe(true);
      expect(
        checkPropertiesChanged({}, {})
      ).toBe(false);
    });
  });
});


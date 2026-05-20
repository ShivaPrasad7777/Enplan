import {
  ProcessGroupBoxProps,
  PropertyData,
  PropertyDescriptor,
  GridRowData,
  SensitiveValue,
  SchedulingStrategy,
  ExecutionEngine,
  FlowFileConcurrency,
  BulletinLevel,
  ProcessorStatus,
  ProcessorConfig,
  RelationshipConfig,
  __types_runtime_marker,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxTypes';

describe('ProcessGroupBoxTypes', () => {
  describe('ProcessGroupBoxProps', () => {
    it('should accept valid minimal ProcessGroupBoxProps', () => {
      const validProps: ProcessGroupBoxProps = {
        id: 'test-id',
        name: 'Test Name',
        position: { x: 100, y: 200 },
        runningCount: 1,
        stoppedCount: 2,
        invalidCount: 0,
        disabledCount: 0,
        activeRemotePortCount: 0,
        inactiveRemotePortCount: 0,
        queued: '0 (0 bytes)',
        input: '100 (10 KB)',
        read: '50 KB',
        written: '25 KB',
        output: '75 (7.5 KB)',
        upToDateCount: 5,
        locallyModifiedCount: 2,
        staleCount: 1,
        locallyModifiedAndStaleCount: 0,
        syncFailureCount: 0,
        onMouseDown: jest.fn(),
        isDragging: false,
      };

      expect(validProps.id).toBe('test-id');
      expect(validProps.name).toBe('Test Name');
      expect(validProps.position).toEqual({ x: 100, y: 200 });
      expect(validProps.runningCount).toBe(1);
      expect(validProps.isDragging).toBe(false);
    });

    it('should accept valid ProcessGroupBoxProps with all optional fields', () => {
      const onDoubleClick = jest.fn();
      const onClick = jest.fn();
      const onDelete = jest.fn();
      const onCopy = jest.fn();
      const setCopyResponse = jest.fn();
      const onConfigure = jest.fn();
      const onConnectionStart = jest.fn();
      const onConnectionEnd = jest.fn();
      const onMouseEnterForConnection = jest.fn();
      const onMouseLeaveForConnection = jest.fn();
      const onConfigurationSliderStateChange = jest.fn();

      const fullProps: ProcessGroupBoxProps = {
        id: 'processor-id',
        name: 'Test Processor',
        position: { x: 50, y: 75 },
        runningCount: 3,
        stoppedCount: 1,
        invalidCount: 1,
        disabledCount: 0,
        activeRemotePortCount: 2,
        inactiveRemotePortCount: 1,
        queued: '10 (1.5 KB)',
        input: '50 (5 KB)',
        read: '100 KB',
        written: '75 KB',
        output: '40 (4 KB)',
        upToDateCount: 10,
        locallyModifiedCount: 5,
        staleCount: 2,
        locallyModifiedAndStaleCount: 1,
        syncFailureCount: 0,
        onMouseDown: jest.fn(),
        onDoubleClick,
        onClick,
        isDragging: true,
        isSelected: true,
        onDelete,
        onCopy,
        setCopyResponse,
        onConfigure,
        parentGroupId: 'parent-123',
        triggerConfigure: 1,
        isProcessor: true,
        processorType: 'org.apache.nifi.processors.standard.GetFile',
        bundleGroup: 'org.apache.nifi',
        bundleArtifact: 'nifi-standard-processors',
        bundleVersion: '1.15.0',
        taskTime: '5 / 00:02:30.000',
        onConnectionStart,
        onConnectionEnd,
        isHighlighted: true,
        onMouseEnterForConnection,
        onMouseLeaveForConnection,
        onConfigurationSliderStateChange,
      };

      expect(fullProps.isProcessor).toBe(true);
      expect(fullProps.processorType).toBe('org.apache.nifi.processors.standard.GetFile');
      expect(fullProps.bundleGroup).toBe('org.apache.nifi');
      expect(fullProps.isHighlighted).toBe(true);
      expect(fullProps.isSelected).toBe(true);
    });

    it('should handle processor-specific props', () => {
      const processorProps: ProcessGroupBoxProps = {
        id: 'proc-1',
        name: 'Processor 1',
        position: { x: 0, y: 0 },
        runningCount: 0,
        stoppedCount: 1,
        invalidCount: 0,
        disabledCount: 0,
        activeRemotePortCount: 0,
        inactiveRemotePortCount: 0,
        queued: '0',
        input: '0',
        read: '0',
        written: '0',
        output: '0',
        upToDateCount: 0,
        locallyModifiedCount: 0,
        staleCount: 0,
        locallyModifiedAndStaleCount: 0,
        syncFailureCount: 0,
        onMouseDown: jest.fn(),
        isDragging: false,
        isProcessor: true,
        processorType: 'TestProcessor',
        bundleGroup: 'test.group',
        bundleArtifact: 'test-artifact',
        bundleVersion: '1.0.0',
        taskTime: '10 / 00:05:00.000',
      };

      expect(processorProps.isProcessor).toBe(true);
      expect(processorProps.taskTime).toBe('10 / 00:05:00.000');
    });

    it('should handle connection-related props', () => {
      const onConnectionStart = jest.fn();
      const onConnectionEnd = jest.fn();
      const onMouseEnter = jest.fn();
      const onMouseLeave = jest.fn();

      const connectionProps: ProcessGroupBoxProps = {
        id: 'test-id',
        name: 'Test',
        position: { x: 0, y: 0 },
        runningCount: 0,
        stoppedCount: 0,
        invalidCount: 0,
        disabledCount: 0,
        activeRemotePortCount: 0,
        inactiveRemotePortCount: 0,
        queued: '0',
        input: '0',
        read: '0',
        written: '0',
        output: '0',
        upToDateCount: 0,
        locallyModifiedCount: 0,
        staleCount: 0,
        locallyModifiedAndStaleCount: 0,
        syncFailureCount: 0,
        onMouseDown: jest.fn(),
        isDragging: false,
        onConnectionStart,
        onConnectionEnd,
        isHighlighted: true,
        onMouseEnterForConnection: onMouseEnter,
        onMouseLeaveForConnection: onMouseLeave,
      };

      expect(connectionProps.isHighlighted).toBe(true);
      expect(connectionProps.onConnectionStart).toBe(onConnectionStart);
      expect(connectionProps.onConnectionEnd).toBe(onConnectionEnd);
    });
  });

  describe('PropertyData', () => {
    it('should accept valid PropertyData', () => {
      const property: PropertyData = {
        name: 'property-name',
        value: 'property-value',
      };

      expect(property.name).toBe('property-name');
      expect(property.value).toBe('property-value');
    });

    it('should handle empty values', () => {
      const emptyProperty: PropertyData = {
        name: 'empty-prop',
        value: '',
      };

      expect(emptyProperty.value).toBe('');
    });

    it('should handle special characters in values', () => {
      const specialProperty: PropertyData = {
        name: 'special.prop-name_123',
        value: 'value with spaces and $pecial ch@rs!',
      };

      expect(specialProperty.name).toBe('special.prop-name_123');
      expect(specialProperty.value).toBe('value with spaces and $pecial ch@rs!');
    });
  });

  describe('PropertyDescriptor', () => {
    it('should accept valid PropertyDescriptor with all fields', () => {
      const descriptor: PropertyDescriptor = {
        allowableValues: [
          { value: 'option1', displayName: 'Option 1' },
          { value: 'option2', displayName: 'Option 2' },
        ],
        required: true,
        sensitive: false,
        description: 'This is a test property',
        defaultValue: 'option1',
      };

      expect(descriptor.required).toBe(true);
      expect(descriptor.sensitive).toBe(false);
      expect(descriptor.allowableValues).toHaveLength(2);
      expect(descriptor.defaultValue).toBe('option1');
    });

    it('should accept PropertyDescriptor with minimal fields', () => {
      const minimalDescriptor: PropertyDescriptor = {};

      expect(minimalDescriptor.required).toBeUndefined();
      expect(minimalDescriptor.sensitive).toBeUndefined();
    });

    it('should handle sensitive properties', () => {
      const sensitiveDescriptor: PropertyDescriptor = {
        required: true,
        sensitive: true,
        description: 'Sensitive password field',
      };

      expect(sensitiveDescriptor.sensitive).toBe(true);
    });

    it('should handle properties without allowable values', () => {
      const freeTextDescriptor: PropertyDescriptor = {
        required: false,
        description: 'Free text input',
        defaultValue: 'default text',
      };

      expect(freeTextDescriptor.allowableValues).toBeUndefined();
      expect(freeTextDescriptor.defaultValue).toBe('default text');
    });
  });

  describe('GridRowData', () => {
    it('should accept valid GridRowData', () => {
      const row: GridRowData = {
        id: 1,
        property: 'Test Property',
        value: 'Test Value',
        propertyName: 'test.property.name',
      };

      expect(row.id).toBe(1);
      expect(row.property).toBe('Test Property');
      expect(row.value).toBe('Test Value');
      expect(row.propertyName).toBe('test.property.name');
    });

    it('should handle multiple rows with different IDs', () => {
      const rows: GridRowData[] = [
        { id: 1, property: 'Prop 1', value: 'Val 1', propertyName: 'prop1' },
        { id: 2, property: 'Prop 2', value: 'Val 2', propertyName: 'prop2' },
        { id: 3, property: 'Prop 3', value: 'Val 3', propertyName: 'prop3' },
      ];

      expect(rows).toHaveLength(3);
      expect(rows[0].id).toBe(1);
      expect(rows[2].id).toBe(3);
    });
  });

  describe('SensitiveValue', () => {
    it('should accept "Yes" as valid SensitiveValue', () => {
      const sensitive: SensitiveValue = 'Yes';
      expect(sensitive).toBe('Yes');
    });

    it('should accept "No" as valid SensitiveValue', () => {
      const notSensitive: SensitiveValue = 'No';
      expect(notSensitive).toBe('No');
    });

    it('should use SensitiveValue in conditional logic', () => {
      const checkSensitive = (value: SensitiveValue): boolean => {
        return value === 'Yes';
      };

      expect(checkSensitive('Yes')).toBe(true);
      expect(checkSensitive('No')).toBe(false);
    });
  });

  describe('SchedulingStrategy', () => {
    it('should accept "Timer driven" as valid SchedulingStrategy', () => {
      const strategy: SchedulingStrategy = 'Timer driven';
      expect(strategy).toBe('Timer driven');
    });

    it('should accept "CRON driven" as valid SchedulingStrategy', () => {
      const strategy: SchedulingStrategy = 'CRON driven';
      expect(strategy).toBe('CRON driven');
    });

    it('should accept "Event driven" as valid SchedulingStrategy', () => {
      const strategy: SchedulingStrategy = 'Event driven';
      expect(strategy).toBe('Event driven');
    });

    it('should use SchedulingStrategy in switch statement', () => {
      const getDescription = (strategy: SchedulingStrategy): string => {
        switch (strategy) {
          case 'Timer driven':
            return 'Runs on a timer';
          case 'CRON driven':
            return 'Runs on CRON schedule';
          case 'Event driven':
            return 'Runs on events';
        }
      };

      expect(getDescription('Timer driven')).toBe('Runs on a timer');
      expect(getDescription('CRON driven')).toBe('Runs on CRON schedule');
      expect(getDescription('Event driven')).toBe('Runs on events');
    });
  });

  describe('ExecutionEngine', () => {
    it('should accept all valid ExecutionEngine values', () => {
      const inherited: ExecutionEngine = 'Inherited';
      const standard: ExecutionEngine = 'Standard';
      const stateless: ExecutionEngine = 'Stateless';

      expect(inherited).toBe('Inherited');
      expect(standard).toBe('Standard');
      expect(stateless).toBe('Stateless');
    });
  });

  describe('FlowFileConcurrency', () => {
    it('should accept all valid FlowFileConcurrency values', () => {
      const singleBatch: FlowFileConcurrency = 'Single Batch Per Node';
      const unbounded: FlowFileConcurrency = 'Unbounded';

      expect(singleBatch).toBe('Single Batch Per Node');
      expect(unbounded).toBe('Unbounded');
    });
  });

  describe('BulletinLevel', () => {
    it('should accept all valid BulletinLevel values', () => {
      const debug: BulletinLevel = 'DEBUG';
      const info: BulletinLevel = 'INFO';
      const warn: BulletinLevel = 'WARN';
      const error: BulletinLevel = 'ERROR';

      expect(debug).toBe('DEBUG');
      expect(info).toBe('INFO');
      expect(warn).toBe('WARN');
      expect(error).toBe('ERROR');
    });

    it('should order BulletinLevel by severity', () => {
      const levels: BulletinLevel[] = ['DEBUG', 'INFO', 'WARN', 'ERROR'];
      const getSeverity = (level: BulletinLevel): number => {
        const severityMap = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
        return severityMap[level];
      };

      expect(getSeverity('DEBUG')).toBeLessThan(getSeverity('INFO'));
      expect(getSeverity('WARN')).toBeLessThan(getSeverity('ERROR'));
    });
  });

  describe('ProcessorStatus', () => {
    it('should accept all valid ProcessorStatus values', () => {
      const running: ProcessorStatus = 'Running';
      const stopped: ProcessorStatus = 'Stopped';
      const disabled: ProcessorStatus = 'Disabled';
      const invalid: ProcessorStatus = 'Invalid';

      expect(running).toBe('Running');
      expect(stopped).toBe('Stopped');
      expect(disabled).toBe('Disabled');
      expect(invalid).toBe('Invalid');
    });

    it('should use ProcessorStatus in status checks', () => {
      const isActive = (status: ProcessorStatus): boolean => {
        return status === 'Running';
      };

      expect(isActive('Running')).toBe(true);
      expect(isActive('Stopped')).toBe(false);
      expect(isActive('Disabled')).toBe(false);
    });
  });

  describe('ProcessorConfig', () => {
    it('should accept valid ProcessorConfig with all fields', () => {
      const config: ProcessorConfig = {
        name: 'Test Processor',
        parameterContext: 'default-context',
        applyRecursively: true,
        executionEngine: 'Standard',
        flowFileConcurrency: 'Unbounded',
        defaultFlowFileExpiration: '0 sec',
        defaultBackPressureObjectThreshold: '10000',
        comments: 'Test processor configuration',
        penaltyDuration: '30 sec',
        yieldDuration: '1 sec',
        bulletinLevel: 'WARN',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '1',
        runSchedule: '0 sec',
        execution: 'All nodes',
      };

      expect(config.name).toBe('Test Processor');
      expect(config.applyRecursively).toBe(true);
      expect(config.executionEngine).toBe('Standard');
      expect(config.flowFileConcurrency).toBe('Unbounded');
      expect(config.bulletinLevel).toBe('WARN');
      expect(config.schedulingStrategy).toBe('Timer driven');
    });

    it('should handle different scheduling strategies in config', () => {
      const timerConfig: ProcessorConfig = {
        name: 'Timer Processor',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '1 min',
        defaultBackPressureObjectThreshold: '5000',
        comments: '',
        penaltyDuration: '1 min',
        yieldDuration: '1 sec',
        bulletinLevel: 'INFO',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '5',
        runSchedule: '10 sec',
        execution: 'Primary node',
      };

      expect(timerConfig.schedulingStrategy).toBe('Timer driven');
      expect(timerConfig.concurrentTasks).toBe('5');
      expect(timerConfig.runSchedule).toBe('10 sec');
    });

    it('should handle CRON driven scheduling', () => {
      const cronConfig: ProcessorConfig = {
        name: 'CRON Processor',
        parameterContext: 'cron-context',
        applyRecursively: true,
        executionEngine: 'Stateless',
        flowFileConcurrency: 'Unbounded',
        defaultFlowFileExpiration: '5 min',
        defaultBackPressureObjectThreshold: '20000',
        comments: 'CRON scheduled processor',
        penaltyDuration: '2 min',
        yieldDuration: '5 sec',
        bulletinLevel: 'ERROR',
        schedulingStrategy: 'CRON driven',
        concurrentTasks: '1',
        runSchedule: '0 0 * * * ?',
        execution: 'All nodes',
      };

      expect(cronConfig.schedulingStrategy).toBe('CRON driven');
      expect(cronConfig.runSchedule).toBe('0 0 * * * ?');
    });

    it('should handle event driven scheduling', () => {
      const eventConfig: ProcessorConfig = {
        name: 'Event Processor',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: 'Standard',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '',
        defaultBackPressureObjectThreshold: '1000',
        comments: 'Event driven processor',
        penaltyDuration: '30 sec',
        yieldDuration: '1 sec',
        bulletinLevel: 'DEBUG',
        schedulingStrategy: 'Event driven',
        concurrentTasks: '10',
        runSchedule: '',
        execution: 'Primary node',
      };

      expect(eventConfig.schedulingStrategy).toBe('Event driven');
      expect(eventConfig.concurrentTasks).toBe('10');
    });
  });

  describe('RelationshipConfig', () => {
    it('should accept valid RelationshipConfig with all booleans', () => {
      const relationships: RelationshipConfig = {
        successTerminate: true,
        successRetry: false,
        failureTerminate: false,
        failureRetry: true,
        retryTerminate: false,
        retryRetry: true,
      };

      expect(relationships.successTerminate).toBe(true);
      expect(relationships.successRetry).toBe(false);
      expect(relationships.failureRetry).toBe(true);
      expect(relationships.retryRetry).toBe(true);
    });

    it('should handle all false configuration', () => {
      const allFalse: RelationshipConfig = {
        successTerminate: false,
        successRetry: false,
        failureTerminate: false,
        failureRetry: false,
        retryTerminate: false,
        retryRetry: false,
      };

      const hasAnyTrue = Object.values(allFalse).some(v => v === true);
      expect(hasAnyTrue).toBe(false);
    });

    it('should handle all true configuration', () => {
      const allTrue: RelationshipConfig = {
        successTerminate: true,
        successRetry: true,
        failureTerminate: true,
        failureRetry: true,
        retryTerminate: true,
        retryRetry: true,
      };

      const hasAnyFalse = Object.values(allTrue).some(v => v === false);
      expect(hasAnyFalse).toBe(false);
    });

    it('should handle success-only relationships', () => {
      const successOnly: RelationshipConfig = {
        successTerminate: true,
        successRetry: true,
        failureTerminate: false,
        failureRetry: false,
        retryTerminate: false,
        retryRetry: false,
      };

      expect(successOnly.successTerminate).toBe(true);
      expect(successOnly.successRetry).toBe(true);
      expect(successOnly.failureTerminate).toBe(false);
    });

    it('should handle failure-only relationships', () => {
      const failureOnly: RelationshipConfig = {
        successTerminate: false,
        successRetry: false,
        failureTerminate: true,
        failureRetry: true,
        retryTerminate: false,
        retryRetry: false,
      };

      expect(failureOnly.failureTerminate).toBe(true);
      expect(failureOnly.failureRetry).toBe(true);
      expect(failureOnly.successTerminate).toBe(false);
    });
  });

  describe('Type Integration Tests', () => {
    it('should work together in a realistic scenario', () => {
      const processorConfig: ProcessorConfig = {
        name: 'IntegrationProcessor',
        parameterContext: 'integration-context',
        applyRecursively: true,
        executionEngine: 'Standard',
        flowFileConcurrency: 'Unbounded',
        defaultFlowFileExpiration: '1 hour',
        defaultBackPressureObjectThreshold: '50000',
        comments: 'Integration test processor',
        penaltyDuration: '1 min',
        yieldDuration: '10 sec',
        bulletinLevel: 'WARN',
        schedulingStrategy: 'Timer driven',
        concurrentTasks: '3',
        runSchedule: '5 sec',
        execution: 'All nodes',
      };

      const relationships: RelationshipConfig = {
        successTerminate: false,
        successRetry: false,
        failureTerminate: true,
        failureRetry: false,
        retryTerminate: false,
        retryRetry: true,
      };

      const properties: PropertyData[] = [
        { name: 'Input Directory', value: '/data/input' },
        { name: 'Output Directory', value: '/data/output' },
      ];

      const gridRows: GridRowData[] = properties.map((prop, index) => ({
        id: index + 1,
        property: prop.name,
        value: prop.value,
        propertyName: prop.name.toLowerCase().replace(/ /g, '.'),
      }));

      expect(processorConfig.schedulingStrategy).toBe('Timer driven');
      expect(relationships.failureTerminate).toBe(true);
      expect(properties).toHaveLength(2);
      expect(gridRows).toHaveLength(2);
      expect(gridRows[0].propertyName).toBe('input.directory');
    });
  });

  describe('Type Coverage - Edge Cases', () => {
    it('should handle empty strings in ProcessorConfig', () => {
      const config: ProcessorConfig = {
        name: '',
        parameterContext: '',
        applyRecursively: false,
        executionEngine: 'Inherited',
        flowFileConcurrency: 'Single Batch Per Node',
        defaultFlowFileExpiration: '',
        defaultBackPressureObjectThreshold: '',
        comments: '',
        penaltyDuration: '',
        yieldDuration: '',
        bulletinLevel: 'INFO',
        schedulingStrategy: 'Event driven',
        concurrentTasks: '',
        runSchedule: '',
        execution: '',
      };

      expect(config.name).toBe('');
      expect(config.comments).toBe('');
    });

    it('should handle zero and negative numbers in position', () => {
      const props: ProcessGroupBoxProps = {
        id: 'test',
        name: 'Test',
        position: { x: -100, y: 0 },
        runningCount: 0,
        stoppedCount: 0,
        invalidCount: 0,
        disabledCount: 0,
        activeRemotePortCount: 0,
        inactiveRemotePortCount: 0,
        queued: '0',
        input: '0',
        read: '0',
        written: '0',
        output: '0',
        upToDateCount: 0,
        locallyModifiedCount: 0,
        staleCount: 0,
        locallyModifiedAndStaleCount: 0,
        syncFailureCount: 0,
        onMouseDown: jest.fn(),
        isDragging: false,
      };

      expect(props.position.x).toBe(-100);
      expect(props.position.y).toBe(0);
    });

    it('should handle large numbers in counts', () => {
      const props: ProcessGroupBoxProps = {
        id: 'large-test',
        name: 'Large Numbers Test',
        position: { x: 0, y: 0 },
        runningCount: 999999,
        stoppedCount: 888888,
        invalidCount: 777777,
        disabledCount: 666666,
        activeRemotePortCount: 555555,
        inactiveRemotePortCount: 444444,
        queued: '1000000 (1 GB)',
        input: '5000000 (5 GB)',
        read: '10 GB',
        written: '8 GB',
        output: '3000000 (3 GB)',
        upToDateCount: 100000,
        locallyModifiedCount: 50000,
        staleCount: 25000,
        locallyModifiedAndStaleCount: 10000,
        syncFailureCount: 5000,
        onMouseDown: jest.fn(),
        isDragging: false,
      };

      expect(props.runningCount).toBe(999999);
      expect(props.upToDateCount).toBe(100000);
    });
    it('should load the types file at runtime', () => {
      expect(__types_runtime_marker).toBe(true);
    });
  });
});

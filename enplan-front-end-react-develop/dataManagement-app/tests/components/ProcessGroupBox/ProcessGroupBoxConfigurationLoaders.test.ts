// Mock dependent modules before importing
const mockLoadAndApplyProcessorConfig = jest.fn();
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxProcessorConfigLoader', () => ({
  loadAndApplyProcessorConfig: mockLoadAndApplyProcessorConfig,
}));

const mockGetProcessGroup = jest.fn();
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    getProcessGroup: mockGetProcessGroup,
  },
}));

const mockLogError = jest.fn();
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxErrorUtils', () => ({
  logProcessGroupConfigError: mockLogError,
}));

const mockGetDefaultConfigValues = jest.fn();
jest.mock('../../../src/components/ProcessGroupBox/processGroupConfigUtils', () => ({
  getDefaultConfigValues: mockGetDefaultConfigValues,
}));

import { loadProcessorConfig, loadProcessGroupConfig } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigurationLoaders';

describe('ProcessGroupBoxConfigurationLoaders', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loadProcessorConfig', () => {
    it('should delegate to loadAndApplyProcessorConfig with correct parameters', async () => {
      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessorConfig('processor-123', 'TestProcessor', setters);

      expect(mockLoadAndApplyProcessorConfig).toHaveBeenCalledTimes(1);
      expect(mockLoadAndApplyProcessorConfig).toHaveBeenCalledWith(
        'processor-123',
        'TestProcessor',
        setters,
        'Load Configuration'
      );
    });

    it('should handle different processor IDs', async () => {
      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessorConfig('proc-abc-456', 'AnotherProcessor', setters);

      expect(mockLoadAndApplyProcessorConfig).toHaveBeenCalledWith(
        'proc-abc-456',
        'AnotherProcessor',
        setters,
        'Load Configuration'
      );
    });

    it('should pass through setters object unchanged', async () => {
      const customSetters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
        customMethod: jest.fn(),
      };

      await loadProcessorConfig('p-1', 'Name', customSetters);

      expect(mockLoadAndApplyProcessorConfig).toHaveBeenCalledWith(
        'p-1',
        'Name',
        customSetters,
        'Load Configuration'
      );
    });
  });

  describe('loadProcessGroupConfig', () => {
    it('should load component data when processGroup has component', async () => {
      const componentData = {
        id: 'pg-123',
        name: 'TestGroup',
        comments: 'Test comments',
      };
      mockGetProcessGroup.mockResolvedValue({ component: componentData });

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-123', 'TestGroup', setters);

      expect(mockGetProcessGroup).toHaveBeenCalledWith('pg-123');
      expect(setters.loadComponentData).toHaveBeenCalledWith(componentData);
      expect(setters.setInitialValues).not.toHaveBeenCalled();
      expect(mockLogError).not.toHaveBeenCalled();
    });

    it('should handle processGroup without component', async () => {
      mockGetProcessGroup.mockResolvedValue({});

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-456', 'EmptyGroup', setters);

      expect(mockGetProcessGroup).toHaveBeenCalledWith('pg-456');
      expect(setters.loadComponentData).not.toHaveBeenCalled();
      expect(setters.setInitialValues).not.toHaveBeenCalled();
    });

    it('should handle processGroup with null component', async () => {
      mockGetProcessGroup.mockResolvedValue({ component: null });

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-789', 'NullGroup', setters);

      expect(mockGetProcessGroup).toHaveBeenCalledWith('pg-789');
      expect(setters.loadComponentData).not.toHaveBeenCalled();
      expect(setters.setInitialValues).not.toHaveBeenCalled();
    });

    it('should handle null processGroup response', async () => {
      mockGetProcessGroup.mockResolvedValue(null);

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-null', 'NullResponse', setters);

      expect(mockGetProcessGroup).toHaveBeenCalledWith('pg-null');
      expect(setters.loadComponentData).not.toHaveBeenCalled();
      expect(setters.setInitialValues).not.toHaveBeenCalled();
    });

    it('should handle undefined processGroup response', async () => {
      mockGetProcessGroup.mockResolvedValue(undefined);

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-undef', 'UndefinedResponse', setters);

      expect(mockGetProcessGroup).toHaveBeenCalledWith('pg-undef');
      expect(setters.loadComponentData).not.toHaveBeenCalled();
      expect(setters.setInitialValues).not.toHaveBeenCalled();
    });

    it('should log error and set defaults when API call fails', async () => {
      const error = new Error('API connection failed');
      mockGetProcessGroup.mockRejectedValue(error);

      const defaultValues = { name: 'FailedGroup', defaulted: true };
      mockGetDefaultConfigValues.mockReturnValue(defaultValues);

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-error', 'FailedGroup', setters);

      expect(mockLogError).toHaveBeenCalledWith('Load Configuration', error);
      expect(mockGetDefaultConfigValues).toHaveBeenCalledWith('FailedGroup');
      expect(setters.setInitialValues).toHaveBeenCalledWith(defaultValues);
      expect(setters.loadComponentData).not.toHaveBeenCalled();
    });

    it('should handle network timeout error', async () => {
      const timeoutError = new Error('Network timeout');
      mockGetProcessGroup.mockRejectedValue(timeoutError);

      const defaultValues = { name: 'TimeoutGroup', defaulted: true };
      mockGetDefaultConfigValues.mockReturnValue(defaultValues);

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-timeout', 'TimeoutGroup', setters);

      expect(mockLogError).toHaveBeenCalledWith('Load Configuration', timeoutError);
      expect(setters.setInitialValues).toHaveBeenCalledWith(defaultValues);
    });

    it('should handle 404 error', async () => {
      const notFoundError = new Error('Process group not found');
      mockGetProcessGroup.mockRejectedValue(notFoundError);

      const defaultValues = { name: 'NotFoundGroup', defaulted: true };
      mockGetDefaultConfigValues.mockReturnValue(defaultValues);

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-404', 'NotFoundGroup', setters);

      expect(mockLogError).toHaveBeenCalledWith('Load Configuration', notFoundError);
      expect(mockGetDefaultConfigValues).toHaveBeenCalledWith('NotFoundGroup');
      expect(setters.setInitialValues).toHaveBeenCalledWith(defaultValues);
    });

    it('should log processGroupId in console.log', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      mockGetProcessGroup.mockResolvedValue({ component: { id: 'pg-log' } });

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-log-test', 'LogTest', setters);

      expect(consoleSpy).toHaveBeenCalledWith(
        'Loading process group configuration for:',
        'pg-log-test'
      );

      consoleSpy.mockRestore();
    });

    it('should handle complex component data', async () => {
      const complexComponent = {
        id: 'pg-complex',
        name: 'ComplexGroup',
        comments: 'Complex comments',
        position: { x: 100, y: 200 },
        flowfileConcurrency: 'UNBOUNDED',
        flowfileOutboundPolicy: 'STREAM_WHEN_AVAILABLE',
      };
      mockGetProcessGroup.mockResolvedValue({ component: complexComponent });

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('pg-complex', 'ComplexGroup', setters);

      expect(setters.loadComponentData).toHaveBeenCalledWith(complexComponent);
    });

    it('should handle empty string as processGroupId', async () => {
      const error = new Error('Invalid ID');
      mockGetProcessGroup.mockRejectedValue(error);

      const defaultValues = { name: 'EmptyId', defaulted: true };
      mockGetDefaultConfigValues.mockReturnValue(defaultValues);

      const setters = {
        setInitialValues: jest.fn(),
        loadComponentData: jest.fn(),
      };

      await loadProcessGroupConfig('', 'EmptyId', setters);

      expect(mockGetProcessGroup).toHaveBeenCalledWith('');
      expect(mockLogError).toHaveBeenCalledWith('Load Configuration', error);
      expect(setters.setInitialValues).toHaveBeenCalledWith(defaultValues);
    });
  });
});

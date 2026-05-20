import {
  handleConfigurationSliderChange,
  handleLoadConfiguration,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxEffectUtils';
import { ProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';
import { resetConfigState } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxStateUtils';
import { loadProcessorConfig, loadProcessGroupConfig } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigurationLoaders';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxStateUtils');
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigurationLoaders');

describe('ProcessGroupBoxEffectUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('handleConfigurationSliderChange', () => {
    it('should call onConfigurationSliderStateChange when provided', () => {
      const onConfigurationSliderStateChange = jest.fn();
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: true,
        setProperties: jest.fn(),
      };
      const configSetters = {};

      handleConfigurationSliderChange(
        onConfigurationSliderStateChange,
        mockState as ProcessGroupBoxState,
        'component-name',
        configSetters,
        false
      );

      expect(onConfigurationSliderStateChange).toHaveBeenCalledWith(true);
    });

    it('should reset processor state when slider closes and is processor', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: false,
        setSchedulingStrategy: jest.fn(),
        setConcurrentTasks: jest.fn(),
        setRunSchedule: jest.fn(),
        setExecution: jest.fn(),
        setBulletinLevel: jest.fn(),
        setSuccessTerminate: jest.fn(),
        setSuccessRetry: jest.fn(),
        setProperties: jest.fn(),
      };
      const configSetters = {};

      handleConfigurationSliderChange(
        undefined,
        mockState as ProcessGroupBoxState,
        'component-name',
        configSetters,
        true
      );

      expect(mockState.setSchedulingStrategy).toHaveBeenCalledWith('TIMER_DRIVEN');
      expect(mockState.setConcurrentTasks).toHaveBeenCalledWith('1');
      expect(mockState.setRunSchedule).toHaveBeenCalledWith('0 sec');
      expect(mockState.setExecution).toHaveBeenCalledWith('all-nodes');
      expect(mockState.setBulletinLevel).toHaveBeenCalledWith('WARN');
      expect(mockState.setSuccessTerminate).toHaveBeenCalledWith(false);
      expect(mockState.setSuccessRetry).toHaveBeenCalledWith(false);
      expect(mockState.setProperties).toHaveBeenCalledWith({});
    });

    it('should reset config state when slider closes and is not processor', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: false,
        setProperties: jest.fn(),
      };
      const configSetters = {
        setConfigTabValue: jest.fn(),
        setConfigName: jest.fn(),
      };

      handleConfigurationSliderChange(
        undefined,
        mockState as ProcessGroupBoxState,
        'component-name',
        configSetters,
        false
      );

      expect(resetConfigState).toHaveBeenCalledWith('component-name', configSetters);
      expect(mockState.setProperties).toHaveBeenCalledWith({});
    });

    it('should not reset when slider is open', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: true,
        setProperties: jest.fn(),
      };
      const configSetters = {};

      handleConfigurationSliderChange(
        undefined,
        mockState as ProcessGroupBoxState,
        'component-name',
        configSetters,
        false
      );

      expect(resetConfigState).not.toHaveBeenCalled();
      expect(mockState.setProperties).not.toHaveBeenCalled();
    });
  });

  describe('handleLoadConfiguration', () => {
    it('should load processor config when slider is open and is processor', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: true,
        setInitialValues: jest.fn(),
      };
      const processorConfigSetters = {
        setConfigName: jest.fn(),
      };
      const loadComponentData = jest.fn();

      handleLoadConfiguration(
        mockState as ProcessGroupBoxState,
        'processor-id',
        'processor-name',
        true,
        processorConfigSetters,
        loadComponentData
      );

      expect(loadProcessorConfig).toHaveBeenCalledWith(
        'processor-id',
        'processor-name',
        expect.objectContaining({
          setConfigName: processorConfigSetters.setConfigName,
          loadComponentData,
        })
      );
    });

    it('should load process group config when slider is open and is not processor', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: true,
        setInitialValues: jest.fn(),
      };
      const processorConfigSetters = {};
      const loadComponentData = jest.fn();

      handleLoadConfiguration(
        mockState as ProcessGroupBoxState,
        'group-id',
        'group-name',
        false,
        processorConfigSetters,
        loadComponentData
      );

      expect(loadProcessGroupConfig).toHaveBeenCalledWith(
        'group-id',
        'group-name',
        expect.objectContaining({
          setInitialValues: mockState.setInitialValues,
          loadComponentData,
        })
      );
    });

    it('should not load when slider is closed', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        showConfigurationSlider: false,
        setInitialValues: jest.fn(),
      };
      const processorConfigSetters = {};
      const loadComponentData = jest.fn();

      handleLoadConfiguration(
        mockState as ProcessGroupBoxState,
        'id',
        'name',
        true,
        processorConfigSetters,
        loadComponentData
      );

      expect(loadProcessorConfig).not.toHaveBeenCalled();
      expect(loadProcessGroupConfig).not.toHaveBeenCalled();
    });
  });
});


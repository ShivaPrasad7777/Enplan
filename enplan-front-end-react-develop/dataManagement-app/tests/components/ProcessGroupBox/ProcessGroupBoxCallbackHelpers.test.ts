import {
  createValueClickHandler,
  createEditClickHandler,
  createDeleteClickHandler,
  createLoadComponentDataHandler,
  createMenuClickHandler,
  createConfigTabChangeHandler,
  createVerificationHandler,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxCallbackHelpers';
import { ProcessGroupBoxState } from '../../../src/components/ProcessGroupBox/useProcessGroupBoxState';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxComponentDataUtils', () => ({
  loadComponentDataIntoState: jest.fn(),
}));

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxVerificationHandler', () => ({
  handleProcessorVerification: jest.fn().mockResolvedValue(undefined),
}));

describe('ProcessGroupBoxCallbackHelpers', () => {
  describe('createValueClickHandler', () => {
    it('should set value property and dropdown state', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        setSelectedValueProperty: jest.fn(),
        setValueDropdownText: jest.fn(),
        setValueSetEmptyString: jest.fn(),
        setValueDropdownAnchor: jest.fn(),
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
        currentTarget: document.createElement('div'),
      } as unknown as React.MouseEvent;

      const handler = createValueClickHandler(mockState as ProcessGroupBoxState);
      handler(mockEvent, 'property-name', 'property-value');

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(mockState.setSelectedValueProperty).toHaveBeenCalledWith({
        name: 'property-name',
        value: 'property-value',
      });
      expect(mockState.setValueDropdownText).toHaveBeenCalledWith('property-value');
      expect(mockState.setValueSetEmptyString).toHaveBeenCalledWith(false);
      expect(mockState.setValueDropdownAnchor).toHaveBeenCalled();
    });

    it('should handle empty value', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        setSelectedValueProperty: jest.fn(),
        setValueDropdownText: jest.fn(),
        setValueSetEmptyString: jest.fn(),
        setValueDropdownAnchor: jest.fn(),
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
        currentTarget: document.createElement('div'),
      } as unknown as React.MouseEvent;

      const handler = createValueClickHandler(mockState as ProcessGroupBoxState);
      handler(mockEvent, 'property-name', '');

      expect(mockState.setSelectedValueProperty).toHaveBeenCalledWith({
        name: 'property-name',
        value: '',
      });
      expect(mockState.setValueDropdownText).toHaveBeenCalledWith('');
    });
  });

  describe('createEditClickHandler', () => {
    it('should set edit parameter state', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        setSelectedProperty: jest.fn(),
        setParameterName: jest.fn(),
        setParameterValue: jest.fn(),
        setSetEmptyString: jest.fn(),
        setSensitiveValue: jest.fn(),
        setParameterDescription: jest.fn(),
        setShowEditParameterPanel: jest.fn(),
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;

      const handler = createEditClickHandler(mockState as ProcessGroupBoxState);
      handler(mockEvent, 'property-name', 'property-value');

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(mockState.setSelectedProperty).toHaveBeenCalledWith({
        name: 'property-name',
        value: 'property-value',
      });
      expect(mockState.setParameterName).toHaveBeenCalledWith('property-name');
      expect(mockState.setParameterValue).toHaveBeenCalledWith('property-value');
      expect(mockState.setSetEmptyString).toHaveBeenCalledWith(false);
      expect(mockState.setSensitiveValue).toHaveBeenCalledWith('No');
      expect(mockState.setParameterDescription).toHaveBeenCalledWith('');
      expect(mockState.setShowEditParameterPanel).toHaveBeenCalledWith(true);
    });
  });

  describe('createDeleteClickHandler', () => {
    it('should delete property from state', () => {
      const mockState: Partial<ProcessGroupBoxState> = {
        setProperties: jest.fn(),
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;

      const handler = createDeleteClickHandler(mockState as ProcessGroupBoxState);
      handler(mockEvent, 'property-name');

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(mockState.setProperties).toHaveBeenCalledWith(expect.any(Function));
    });

    it('should remove property from properties object', () => {
      const setProperties = jest.fn();
      const mockState: Partial<ProcessGroupBoxState> = {
        setProperties,
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
      } as unknown as React.MouseEvent;

      const handler = createDeleteClickHandler(mockState as ProcessGroupBoxState);
      handler(mockEvent, 'property-to-delete');

      const updateFn = setProperties.mock.calls[0][0];
      const result = updateFn({ 'property-to-delete': 'value', 'other-property': 'other-value' });

      expect(result).toEqual({ 'other-property': 'other-value' });
      expect(result).not.toHaveProperty('property-to-delete');
    });
  });

  describe('createLoadComponentDataHandler', () => {
    it('should load component data into state', () => {
      const { loadComponentDataIntoState } = require('../../../src/components/ProcessGroupBox/ProcessGroupBoxComponentDataUtils');
      const mockState: Partial<ProcessGroupBoxState> = {
        setInitialValues: jest.fn(),
      };
      const configSetters = {
        setConfigName: jest.fn(),
      };
      const component = { id: 'component-id' };

      const handler = createLoadComponentDataHandler('component-name', configSetters, mockState as ProcessGroupBoxState);
      handler(component);

      expect(loadComponentDataIntoState).toHaveBeenCalledWith(
        component,
        'component-name',
        expect.objectContaining({
          setConfigName: configSetters.setConfigName,
          setInitialValues: mockState.setInitialValues,
        })
      );
    });
  });

  describe('createMenuClickHandler', () => {
    it('should call onClick and set anchor element', () => {
      const onClick = jest.fn();
      const setAnchorEl = jest.fn();
      const mockEvent = {
        stopPropagation: jest.fn(),
        currentTarget: document.createElement('div'),
      } as unknown as React.MouseEvent<HTMLDivElement>;

      const handler = createMenuClickHandler(onClick, 'box-id', 'Box Name', setAnchorEl);
      handler(mockEvent);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(onClick).toHaveBeenCalledWith('box-id', 'Box Name');
      expect(setAnchorEl).toHaveBeenCalledWith(mockEvent.currentTarget);
    });

    it('should set anchor element even when onClick is undefined', () => {
      const setAnchorEl = jest.fn();
      const mockEvent = {
        stopPropagation: jest.fn(),
        currentTarget: document.createElement('div'),
      } as unknown as React.MouseEvent<HTMLDivElement>;

      const handler = createMenuClickHandler(undefined, 'box-id', 'Box Name', setAnchorEl);
      handler(mockEvent);

      expect(setAnchorEl).toHaveBeenCalledWith(mockEvent.currentTarget);
    });
  });

  describe('createConfigTabChangeHandler', () => {
    it('should update config tab value', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockState: Partial<ProcessGroupBoxState> = {
        configTabValue: 0,
        setConfigTabValue: jest.fn(),
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
      } as unknown as React.SyntheticEvent;

      const handler = createConfigTabChangeHandler(mockState as ProcessGroupBoxState);
      handler(mockEvent, 1);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('[ProcessGroupBox] Tab change requested:', 1, 'current value:', 0);
      expect(mockState.setConfigTabValue).toHaveBeenCalledWith(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('[ProcessGroupBox] Tab value set to:', 1);

      consoleLogSpy.mockRestore();
    });
  });

  describe('createVerificationHandler', () => {
    it('should warn when not a processor', async () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const mockState: Partial<ProcessGroupBoxState> = {
        properties: {},
        setIsVerifying: jest.fn(),
        setVerificationResult: jest.fn(),
      };

      const handler = createVerificationHandler(false, 'id', mockState as ProcessGroupBoxState);
      await handler();

      expect(consoleWarnSpy).toHaveBeenCalledWith('[Verification] Verification is only available for processors');

      consoleWarnSpy.mockRestore();
    });

    it('should call verification handler for processor', async () => {
      const { handleProcessorVerification } = require('../../../src/components/ProcessGroupBox/ProcessGroupBoxVerificationHandler');
      const mockState: Partial<ProcessGroupBoxState> = {
        properties: { prop1: 'value1' },
        setIsVerifying: jest.fn(),
        setVerificationResult: jest.fn(),
      };

      const handler = createVerificationHandler(true, 'processor-id', mockState as ProcessGroupBoxState);
      await handler();

      expect(handleProcessorVerification).toHaveBeenCalledWith({
        processorId: 'processor-id',
        properties: { prop1: 'value1' },
        setIsVerifying: mockState.setIsVerifying,
        setVerificationResult: mockState.setVerificationResult,
      });
    });
  });
});


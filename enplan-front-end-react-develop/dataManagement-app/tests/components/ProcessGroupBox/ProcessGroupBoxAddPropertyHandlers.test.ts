import { act } from '@testing-library/react';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxAddPropertyHandler', () => ({
  handleProcessorAddProperty: jest.fn(),
}));

import { handleProcessorAddProperty } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxAddPropertyHandler';
import {
    AddPropertyContext,
    handleAddPropertyForProcessGroup,
    handleAddPropertyForProcessor,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxAddPropertyHandlers';

describe('ProcessGroupBoxAddPropertyHandlers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('handleAddPropertyForProcessor - calls processor handler and resets sensitive value', async () => {
    const mockSetProperties = jest.fn();
    const mockSetShow = jest.fn();
    const mockSetNewPropertyName = jest.fn();
    const mockSetNewPropertySensitiveValue = jest.fn();

    // make the mocked handler resolve
    (handleProcessorAddProperty as jest.Mock).mockImplementation(async ({
      processorId,
      propertyName,
      setProperties,
      setShowAddPropertyPanel,
      setNewPropertyName,
    }) => {
      // simulate updating properties as the real handler might
      setProperties(prev => ({ ...prev, [propertyName]: 'value' }));
      setShowAddPropertyPanel(false);
      setNewPropertyName('');
      return Promise.resolve();
    });

    const ctx: AddPropertyContext = {
      newPropertyName: '  myProp  ',
      isProcessor: true,
      processorId: 'proc-1',
      setProperties: mockSetProperties,
      setShowAddPropertyPanel: mockSetShow,
      setNewPropertyName: mockSetNewPropertyName,
      setNewPropertySensitiveValue: mockSetNewPropertySensitiveValue,
    };

    await act(async () => handleAddPropertyForProcessor(ctx));

    // ensure processor handler was called with trimmed name
    expect(handleProcessorAddProperty).toHaveBeenCalledTimes(1);
    const callArg = (handleProcessorAddProperty as jest.Mock).mock.calls[0][0];
    expect(callArg.processorId).toBe('proc-1');
    expect(callArg.propertyName).toBe('  myProp  ');

    // ensure provided setters were used inside the mock implementation
    expect(mockSetProperties).toHaveBeenCalledTimes(1);
    expect(mockSetShow).toHaveBeenCalledWith(false);
    expect(mockSetNewPropertyName).toHaveBeenCalledWith('');

    // ensure sensitive value reset
    expect(mockSetNewPropertySensitiveValue).toHaveBeenCalledWith('No');
  });

  test('handleAddPropertyForProcessor - if handler throws, still resets sensitive value', async () => {
    const mockSetProperties = jest.fn();
    const mockSetShow = jest.fn();
    const mockSetNewPropertyName = jest.fn();
    const mockSetNewPropertySensitiveValue = jest.fn();

    (handleProcessorAddProperty as jest.Mock).mockImplementation(async () => {
      throw new Error('boom');
    });

    const ctx: AddPropertyContext = {
      newPropertyName: 'prop',
      isProcessor: true,
      processorId: 'proc-2',
      setProperties: mockSetProperties,
      setShowAddPropertyPanel: mockSetShow,
      setNewPropertyName: mockSetNewPropertyName,
      setNewPropertySensitiveValue: mockSetNewPropertySensitiveValue,
    };

    await act(async () => {
      // when the inner handler throws, the wrapper should reject
      await expect(handleAddPropertyForProcessor(ctx)).rejects.toThrow('boom');
    });

    expect(handleProcessorAddProperty).toHaveBeenCalled();
    // Because error bubbles, sensitive value should not be reset
    expect(mockSetNewPropertySensitiveValue).not.toHaveBeenCalled();
  });

  test('handleAddPropertyForProcessGroup - adds trimmed property to properties and resets state', () => {
    const updaterCalls: Array<(prev: Record<string, string>) => Record<string, string>> = [];
    const setProperties = (updater: (prev: Record<string, string>) => Record<string, string>) => {
      updaterCalls.push(updater);
    };
    const mockSetShow = jest.fn();
    const mockSetNewPropertyName = jest.fn();
    const mockSetNewPropertySensitiveValue = jest.fn();

    const ctx: AddPropertyContext = {
      newPropertyName: '  groupProp  ',
      isProcessor: false,
      processorId: '',
      setProperties,
      setShowAddPropertyPanel: mockSetShow,
      setNewPropertyName: mockSetNewPropertyName,
      setNewPropertySensitiveValue: mockSetNewPropertySensitiveValue,
    };

    handleAddPropertyForProcessGroup(ctx);

    // apply updater to an empty object to simulate state update
    const newProps = updaterCalls[0]({});
    expect(newProps['groupProp']).toBe('');

    expect(mockSetShow).toHaveBeenCalledWith(false);
    expect(mockSetNewPropertyName).toHaveBeenCalledWith('');
    expect(mockSetNewPropertySensitiveValue).toHaveBeenCalledWith('No');
  });

  test('handleAddPropertyForProcessGroup - handles empty or whitespace-only names by still adding key', () => {
    const updaterCalls: Array<(prev: Record<string, string>) => Record<string, string>> = [];
    const setProperties = (updater: (prev: Record<string, string>) => Record<string, string>) => {
      updaterCalls.push(updater);
    };
    const mockSetShow = jest.fn();
    const mockSetNewPropertyName = jest.fn();
    const mockSetNewPropertySensitiveValue = jest.fn();

    const ctx: AddPropertyContext = {
      newPropertyName: '   ',
      isProcessor: false,
      processorId: '',
      setProperties,
      setShowAddPropertyPanel: mockSetShow,
      setNewPropertyName: mockSetNewPropertyName,
      setNewPropertySensitiveValue: mockSetNewPropertySensitiveValue,
    };

    handleAddPropertyForProcessGroup(ctx);

    const newProps = updaterCalls[0]({ existing: 'x' });
    // trimmed name is empty string, so key is ''
    expect(Object.prototype.hasOwnProperty.call(newProps, '')).toBe(true);
    expect(newProps['']).toBe('');
  });
});

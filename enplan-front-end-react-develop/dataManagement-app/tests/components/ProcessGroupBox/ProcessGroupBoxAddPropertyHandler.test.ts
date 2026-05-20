import { jest } from '@jest/globals';

// Mock the nifiApiService used by the handler
jest.mock('../../../src/api/nifi/nifiApiService', () => ({
  nifiApiService: {
    getProcessorPropertyDescriptors: jest.fn(),
  },
}));

import { nifiApiService } from '../../../src/api/nifi/nifiApiService';
import { handleProcessorAddProperty } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxAddPropertyHandler';

describe('handleProcessorAddProperty', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  it('calls API, updates properties, closes panel and resets name on success', async () => {
    const mockResponse = { descriptors: { foo: { name: 'foo' } } };
    (nifiApiService.getProcessorPropertyDescriptors as jest.Mock).mockResolvedValue(mockResponse);

    const setProperties = jest.fn();
    const setShowAddPropertyPanel = jest.fn();
    const setNewPropertyName = jest.fn();

    const context = {
      processorId: '  proc-123  ',
      propertyName: '  newProp  ',
      setProperties,
      setShowAddPropertyPanel,
      setNewPropertyName,
    } as any;

    await handleProcessorAddProperty(context);

    // API called with trimmed values and sensitive=false
    expect(nifiApiService.getProcessorPropertyDescriptors).toHaveBeenCalledWith('proc-123', 'newProp', false);

    // setProperties should be called with an updater function that adds the trimmed property
    expect(setProperties).toHaveBeenCalledTimes(1);
    const updater = setProperties.mock.calls[0][0];
    const updated = updater({ existing: 'value' });
    expect(updated).toEqual({ existing: 'value', newProp: '' });

    expect(setShowAddPropertyPanel).toHaveBeenCalledWith(false);
    expect(setNewPropertyName).toHaveBeenCalledWith('');
  });

  it('rethrows API errors and does not mutate state on failure', async () => {
    (nifiApiService.getProcessorPropertyDescriptors as jest.Mock).mockRejectedValue(new Error('boom'));

    const setProperties = jest.fn();
    const setShowAddPropertyPanel = jest.fn();
    const setNewPropertyName = jest.fn();

    const context = {
      processorId: 'p1',
      propertyName: 'p2',
      setProperties,
      setShowAddPropertyPanel,
      setNewPropertyName,
    } as any;

    await expect(handleProcessorAddProperty(context)).rejects.toThrow('boom');

    expect(setProperties).not.toHaveBeenCalled();
    expect(setShowAddPropertyPanel).not.toHaveBeenCalled();
    expect(setNewPropertyName).not.toHaveBeenCalled();
  });
});

import {
  createCopyProcessorHandler,
} from '../../src/pages/layoutProcessorCopyHelpers';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';
import { fetchFlowProcessGroups } from '../../src/store/Actions/nifiActions';
import { mapProcessorsForDisplay } from '../../src/utils/processorMapper';

jest.mock('../../src/api/nifi/nifiApiService');
jest.mock('../../src/store/Actions/nifiActions');
jest.mock('../../src/utils/processorMapper');

describe('layoutProcessorCopyHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createCopyProcessorHandler', () => {
    it('should copy processor and refresh list when inside process group', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setCopyResponse = jest.fn();
      const setProcessorsWithReposition = jest.fn();
      const dispatch = jest.fn().mockResolvedValue({
        payload: {
          processGroupFlow: {
            flow: {
              processors: [{ id: 'proc-1' }],
            },
          },
        },
      });
      (nifiApiService.copyProcessor as jest.Mock).mockResolvedValue({ id: 'copy-id' });
      (mapProcessorsForDisplay as jest.Mock).mockReturnValue([{ id: 'proc-1', mapped: true }]);

      const handler = createCopyProcessorHandler(
        'processor-id',
        'Processor Name',
        'parent-id',
        true,
        setCopyResponse,
        setProcessorsWithReposition,
        dispatch as any
      );

      await handler();

      expect(consoleLogSpy).toHaveBeenCalledWith('Copying processor: processor-id (Processor Name)');
      expect(nifiApiService.copyProcessor).toHaveBeenCalledWith('parent-id', ['processor-id']);
      expect(setCopyResponse).toHaveBeenCalledWith({ id: 'copy-id' });
      expect(setProcessorsWithReposition).toHaveBeenCalledWith([{ id: 'proc-1', mapped: true }]);

      consoleLogSpy.mockRestore();
    });

    it('should not copy when no selectedBoxId', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setCopyResponse = jest.fn();
      const setProcessorsWithReposition = jest.fn();
      const dispatch = jest.fn();

      const handler = createCopyProcessorHandler(
        undefined,
        'Processor Name',
        'parent-id',
        true,
        setCopyResponse,
        setProcessorsWithReposition,
        dispatch as any
      );

      await handler();

      expect(consoleLogSpy).toHaveBeenCalledWith('No processor selected for copying');
      expect(nifiApiService.copyProcessor).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should not copy when no parentGroupId', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const setCopyResponse = jest.fn();
      const setProcessorsWithReposition = jest.fn();
      const dispatch = jest.fn();

      const handler = createCopyProcessorHandler(
        'processor-id',
        'Processor Name',
        null,
        true,
        setCopyResponse,
        setProcessorsWithReposition,
        dispatch as any
      );

      await handler();

      expect(consoleErrorSpy).toHaveBeenCalledWith('Parent group ID not available');
      expect(nifiApiService.copyProcessor).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });

    it('should handle copy error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const setCopyResponse = jest.fn();
      const setProcessorsWithReposition = jest.fn();
      const dispatch = jest.fn();
      (nifiApiService.copyProcessor as jest.Mock).mockRejectedValue(new Error('Copy failed'));

      const handler = createCopyProcessorHandler(
        'processor-id',
        'Processor Name',
        'parent-id',
        true,
        setCopyResponse,
        setProcessorsWithReposition,
        dispatch as any
      );

      await handler();

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to copy processor:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });
  });
});


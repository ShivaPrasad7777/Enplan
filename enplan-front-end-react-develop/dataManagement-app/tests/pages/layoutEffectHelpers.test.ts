import {
  createLoadProcessGroupsEffect,
  createFetchProcessGroupEffect,
  createSyncProcessGroupsEffect,
} from '../../src/pages/layoutEffectHelpers';
import { fetchFlowProcessGroups } from '../../src/store/Actions/nifiActions';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';
import { mapProcessGroupForDisplay } from '../../src/utils/processGroupMapper';

jest.mock('../../src/store/Actions/nifiActions');
jest.mock('../../src/api/nifi/nifiApiService');
jest.mock('../../src/utils/processGroupMapper');

describe('layoutEffectHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createLoadProcessGroupsEffect', () => {
    it('should load process groups when conditions are met', async () => {
      const dispatch = jest.fn().mockResolvedValue(undefined);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      await createLoadProcessGroupsEffect(false, 'parent-id', false, dispatch as any);

      expect(dispatch).toHaveBeenCalledWith(
        fetchFlowProcessGroups({
          parentGroupId: 'parent-id',
          uiOnly: true,
        })
      );
    });

    it('should not load when still loading', async () => {
      const dispatch = jest.fn();

      await createLoadProcessGroupsEffect(true, 'parent-id', false, dispatch as any);

      expect(dispatch).not.toHaveBeenCalled();
    });

    it('should not load when no parentGroupId', async () => {
      const dispatch = jest.fn();

      await createLoadProcessGroupsEffect(false, null, false, dispatch as any);

      expect(dispatch).not.toHaveBeenCalled();
    });

    it('should not load when inside process group', async () => {
      const dispatch = jest.fn();

      await createLoadProcessGroupsEffect(false, 'parent-id', true, dispatch as any);

      expect(dispatch).not.toHaveBeenCalled();
    });

    it('should handle error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const dispatch = jest.fn().mockRejectedValue(new Error('Load failed'));

      await createLoadProcessGroupsEffect(false, 'parent-id', false, dispatch as any);

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to load process groups:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });
  });

  describe('createFetchProcessGroupEffect', () => {
    it('should fetch process group when modal is open', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      (nifiApiService.getProcessGroup as jest.Mock).mockResolvedValue({ id: 'group-id' });

      await createFetchProcessGroupEffect(true, 'parent-id');

      expect(consoleLogSpy).toHaveBeenCalledWith('Fetching process group details for:', 'parent-id');
      expect(nifiApiService.getProcessGroup).toHaveBeenCalledWith('parent-id');

      consoleLogSpy.mockRestore();
    });

    it('should not fetch when modal is closed', async () => {
      await createFetchProcessGroupEffect(false, 'parent-id');

      expect(nifiApiService.getProcessGroup).not.toHaveBeenCalled();
    });

    it('should not fetch when no parentGroupId', async () => {
      await createFetchProcessGroupEffect(true, null);

      expect(nifiApiService.getProcessGroup).not.toHaveBeenCalled();
    });

    it('should handle error gracefully', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      (nifiApiService.getProcessGroup as jest.Mock).mockRejectedValue(new Error('Fetch failed'));

      await createFetchProcessGroupEffect(true, 'parent-id');

      expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to fetch process group details:', expect.any(Error));

      consoleErrorSpy.mockRestore();
    });
  });

  describe('createSyncProcessGroupsEffect', () => {
    it('should sync process groups when Redux groups exist', () => {
      const setProcessGroups = jest.fn();
      const reduxGroups = [{ id: 'group-1' }, { id: 'group-2' }];
      (mapProcessGroupForDisplay as jest.Mock).mockImplementation((group) => ({ ...group, mapped: true }));

      createSyncProcessGroupsEffect(reduxGroups, setProcessGroups);

      expect(mapProcessGroupForDisplay).toHaveBeenCalledTimes(2);
      expect(setProcessGroups).toHaveBeenCalledWith([
        { id: 'group-1', mapped: true },
        { id: 'group-2', mapped: true },
      ]);
    });

    it('should not sync when Redux groups are undefined', () => {
      const setProcessGroups = jest.fn();

      createSyncProcessGroupsEffect(undefined, setProcessGroups);

      expect(setProcessGroups).not.toHaveBeenCalled();
    });

    it('should not sync when Redux groups are empty', () => {
      const setProcessGroups = jest.fn();

      createSyncProcessGroupsEffect([], setProcessGroups);

      expect(setProcessGroups).not.toHaveBeenCalled();
    });
  });
});


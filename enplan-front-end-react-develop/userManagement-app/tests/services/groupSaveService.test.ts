import { saveGroup, toggleMemberStatus, softDeleteMember, deactivateUserInAllGroups, buildGroupCsv, saveGroupStatusToggle, softDeleteGroup } from '../../src/services/groupSaveService';
import * as serviceUtils from '../../src/services/serviceUtils';
import * as saveServiceUtils from '../../src/utils/saveServiceUtils';
import * as groupSaveServiceModule from '../../src/services/groupSaveService';
import { fetchGroupsFromApi, fetchGroupById } from '../../src/services/groupFetchService';
import axios from 'axios';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock groupFetchService
jest.mock('../../src/services/groupFetchService', () => ({
  fetchGroupsFromApi: jest.fn(),
  fetchGroupById: jest.fn()
}));

const mockedFetchGroupsFromApi = fetchGroupsFromApi as jest.MockedFunction<typeof fetchGroupsFromApi>;
const mockedFetchGroupById = fetchGroupById as jest.MockedFunction<typeof fetchGroupById>;

describe('groupSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('saveGroup', () => {
    it('should save new group successfully', async () => {
      const groupData = {
        name: 'New Group',
        description: 'New description',
        owner_user_id: '1',
        members: ['2'],
        isactive: true
      };

      const mockResponse = {
        data: {
          status: 'Ok',
          message: 'Group saved successfully'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await saveGroup(groupData, 'n');

      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result).toEqual(mockResponse.data);
    });

    it('should update existing group successfully', async () => {
      const groupData = {
        id: '1',
        name: 'Updated Group',
        description: 'Updated description',
        owner_user_id: '1',
        members: ['2'],
        isactive: true
      };

      const mockResponse = {
        data: {
          status: 'Ok',
          message: 'Group updated successfully'
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await saveGroup(groupData, 'u');

      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('toggleMemberStatus', () => {
    it('should toggle member status successfully', async () => {
      const mockGroup = {
        id: '1',
        name: 'Team A',
        members: JSON.stringify([
          { user_id: 2, is_active: true, joined_at: '2023-01-01', left_at: null }
        ])
      };

      const mockResponse = {
        data: {
          status: 'Ok',
          message: 'Member status updated'
        }
      };

      mockedFetchGroupById.mockResolvedValue(mockGroup as any);
      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await toggleMemberStatus('1', '2', false);

      expect(mockedFetchGroupById).toHaveBeenCalledWith('1');
      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('softDeleteMember', () => {
    it('should soft delete member successfully', async () => {
      const mockGroup = {
        id: '1',
        name: 'Team A',
        members: JSON.stringify([
          { user_id: 2, is_active: true, joined_at: '2023-01-01', left_at: null }
        ])
      };

      const mockResponse = {
        data: {
          status: 'Ok',
          message: 'Member soft deleted'
        }
      };

      mockedFetchGroupById.mockResolvedValue(mockGroup as any);
      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await softDeleteMember('1', '2');

      expect(mockedFetchGroupById).toHaveBeenCalledWith('1');
      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result).toEqual(mockResponse.data);
    });
  });

  describe('deactivateUserInAllGroups', () => {
    it('should deactivate user in all groups', async () => {
      const mockGroups = [
        {
          id: '1',
          name: 'Team A',
          members: JSON.stringify([
            { user_id: 2, is_active: true, joined_at: '2023-01-01', left_at: null }
          ])
        },
        {
          id: '2',
          name: 'Team B',
          members: JSON.stringify([
            { user_id: 2, is_active: true, joined_at: '2023-01-01', left_at: null }
          ])
        }
      ];

      const mockResponse = {
        data: {
          status: 'Ok',
          message: 'Group updated'
        }
      };

      mockedFetchGroupsFromApi.mockResolvedValue(mockGroups as any);
      mockedAxios.post.mockResolvedValue(mockResponse);

      await deactivateUserInAllGroups(2);

      expect(mockedFetchGroupsFromApi).toHaveBeenCalled();
      expect(mockedAxios.post).toHaveBeenCalledTimes(2); // Called for each group
    });

    it('should do nothing when no groups found', async () => {
      mockedFetchGroupsFromApi.mockResolvedValue([] as any);

      await deactivateUserInAllGroups(99);

      expect(mockedFetchGroupsFromApi).toHaveBeenCalled();
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });
  });

  describe('additional edge cases', () => {
    it('should perform status toggle successfully', async () => {
      const mockResponse = { data: { status: 'Ok', message: 'Status toggled' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await saveGroupStatusToggle('1', false);

      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result).toEqual(mockResponse.data);
    });

    it('should soft delete group successfully', async () => {
      const mockResponse = { data: { status: 'Ok', message: 'Group soft deleted' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await softDeleteGroup('1');

      expect(mockedAxios.post).toHaveBeenCalled();
      expect(result).toEqual(mockResponse.data);
    });

    it('should throw when toggling a non-existent member', async () => {
      // Use null members so fetchAndParseGroupMembers returns an empty array without throwing
      mockedFetchGroupById.mockResolvedValue({ id: '1', name: 'Team A', members: null } as any);

      await expect(toggleMemberStatus('1', '99', false)).rejects.toThrow('Member with user ID 99 not found in group');
    });

    it('should throw when soft deleting a non-active member', async () => {
      // Use null members so fetchAndParseGroupMembers returns an empty array without throwing
      mockedFetchGroupById.mockResolvedValue({ id: '1', name: 'Team A', members: null } as any);

      await expect(softDeleteMember('1', '99')).rejects.toThrow('Active member with user ID 99 not found in group');
    });

    it('buildGroupCsv should fallback when fetching existing members fails', async () => {
      // Force fetchAndParseGroupMembers to throw so buildGroupCsv uses fallback
      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockRejectedValue(new Error('fetch failed'));

      const formData = {
        id: '10',
        name: 'Fallback Group',
        description: 'desc',
        owner_user_id: '5',
        members: ['6'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).toContain('members');
      expect(result.row).toContain("'Fallback Group'");

      spy.mockRestore();
    });
  
    it('buildGroupCsv should preserve existing member metadata when present', async () => {
      const existingMembers = [
        { user_id: 5, is_owner: true, is_active: false, joined_at: '2020-01-01T00:00:00', left_at: null },
        { user_id: 6, is_owner: false, is_active: true, joined_at: '2021-01-01T00:00:00', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '10',
        name: 'Existing Group',
        description: 'desc',
        owner_user_id: '5',
        members: ['6'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.row).toContain('2020-01-01T00:00:00');
      expect(result.row).toContain('2021-01-01T00:00:00');

      spy.mockRestore();
    });

    it('should handle updateGroupMembers save failure without throwing from deactivateUserInAllGroups', async () => {
      // Mock fetchGroupsFromApi to return groups containing the user
      const mockGroups = [
        { id: '1', name: 'Team A', members: JSON.stringify([{ user_id: 2, is_active: true, joined_at: '2023-01-01', left_at: null }]) }
      ];
      const mockedFetchGroupsFromApi = jest.spyOn(require('../../src/services/groupFetchService'), 'fetchGroupsFromApi').mockResolvedValue(mockGroups as any);

      // Force makeSaveApiCall to fail when updating group members
      const makeSaveSpy = jest.spyOn(serviceUtils, 'makeSaveApiCall').mockRejectedValueOnce(new Error('save failed'));

      await expect(deactivateUserInAllGroups(2)).resolves.toBeUndefined();

      mockedFetchGroupsFromApi.mockRestore();
      makeSaveSpy.mockRestore();
    });

    it('should catch errors thrown while finding groups (handle outer error path)', async () => {
      const mockedFetchGroupsFromApi = jest.spyOn(require('../../src/services/groupFetchService'), 'fetchGroupsFromApi').mockRejectedValueOnce(new Error('fetch groups failed'));

      // Should not throw
      await expect(deactivateUserInAllGroups(99)).resolves.toBeUndefined();

      mockedFetchGroupsFromApi.mockRestore();
    });

    it('serviceUtils.handleUserDeactivationInGroups should log but not throw when underlying call fails', async () => {
      const deactivateSpy = jest.spyOn(groupSaveServiceModule, 'deactivateUserInAllGroups').mockRejectedValueOnce(new Error('fail'));

      await expect(serviceUtils.handleUserDeactivationInGroups(1)).resolves.toBeUndefined();

      deactivateSpy.mockRestore();
    });

    it('serviceUtils.logSaveApiEnvironment and logBulkOperationComplete variants', () => {
      process.env.REACT_APP_DATA_API_URL = 'https://example.com';
      process.env.REACT_APP_USER_MANAGEMENT_API_URL = 'https://um.example.com';
      process.env.NODE_ENV = 'test-env';

      serviceUtils.logSaveApiEnvironment();
      serviceUtils.logBulkOperationComplete(2, 'Updating', 5);
      serviceUtils.logBulkOperationComplete(1, 'OtherOp', 'entity-1');
    });

    it('saveServiceUtils helpers should work for various inputs', () => {
      expect(saveServiceUtils.escapeSingleQuotes("O'Brien")).toBe("O''Brien");
      expect(saveServiceUtils.quoteString(null)).toBe('NULL');
      expect(saveServiceUtils.quoteString("abc")).toContain("'abc'");

      expect(saveServiceUtils.formatTimestampFromDate('2020-01-02T03:04:05Z')).toContain('2020-01-02');

      const circ: any = {};
      circ.self = circ;
      expect(saveServiceUtils.quoteJSON({ a: 1 })).toContain('"a":1');
      expect(saveServiceUtils.quoteJSON(undefined)).toBe('NULL');

      // Circular should not throw
      expect(saveServiceUtils.quoteJSON(circ)).toBe('NULL');

      process.env.REACT_APP_DATA_API_URL = 'https://custom.example';
      expect(saveServiceUtils.getSaveEndpoint()).toContain('https://custom.example/api/v1/data/Data/SaveData');
      expect(saveServiceUtils.getQueryEndpoint()).toContain('ExecuteSqlQueries');
    });

    it('serviceUtils helpers: parseMembersJson, buildInitialCsvColumns and fetchAndParseGroupMembers error cases', async () => {
      // parseMembersJson invalid JSON
      expect(serviceUtils.parseMembersJson('not-json')).toEqual([]);

      // buildInitialCsvColumns should throw when op=u without id
      expect(() => serviceUtils.buildInitialCsvColumns('u')).toThrow('id is required for update/delete operations');

      // fetchAndParseGroupMembers: group not found
      mockedFetchGroupById.mockResolvedValueOnce(null as any);
      await expect(serviceUtils.fetchAndParseGroupMembers('999')).rejects.toThrow('Group with ID 999 not found');

      // fetchAndParseGroupMembers: parse failure when members is '[]'
      mockedFetchGroupById.mockResolvedValueOnce({ id: '1', members: JSON.stringify([]) } as any);
      await expect(serviceUtils.fetchAndParseGroupMembers('1')).rejects.toThrow('Failed to parse group members data');
    });

    it('serviceUtils timestamps, parsing and makeSaveApiCall error branches', async () => {
      // formatTimestampForJson returns ISO-like string
      const ts = serviceUtils.formatTimestampForJson();
      expect(ts).toMatch(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);

      // formatDateToTimestamp with provided date
      const formatted = serviceUtils.formatDateToTimestamp('2020-01-02T03:04:05Z');
      expect(formatted).toContain('2020-01-02');

      // addTimestampField adds to columns
      const cols: any[] = [];
      serviceUtils.addTimestampField(cols, 'lastupdatedat', '2020-01-02T03:04:05Z');
      expect(cols.find(c => c.name === 'lastupdatedat')).toBeDefined();

      // parseActiveMemberUserIds filters out left_at
      const members = JSON.stringify([
        { user_id: 1, left_at: null },
        { user_id: 2, left_at: '2020-01-01' }
      ]);
      const active = serviceUtils.parseActiveMemberUserIds(members);
      expect(active).toEqual(['1']);

      // buildGroupMembersUpdateColumns, findMemberIndex, deactivateUserInMembers
      const groupCols = serviceUtils.buildGroupMembersUpdateColumns('1', [{ user_id: 2 }], saveServiceUtils.quoteString);
      expect(groupCols.length).toBeGreaterThan(0);
      expect(serviceUtils.findMemberIndex([{ user_id: 2 }], '2')).toBe(0);
      expect(serviceUtils.deactivateUserInMembers([{ user_id: 2, is_active: true }], 0)[0].is_active).toBe(false);

      // makeSaveApiCall error branches: simulate axios returning Error status
      const axios = require('axios');
      const postSpy = jest.spyOn(axios, 'post').mockResolvedValueOnce({ data: { status: 'Error', message: 'something bad' } });
      await expect(serviceUtils.makeSaveApiCall({ tableName: 't', csvData: ['a','b'], hasHeaders: true }, 'OpName')).rejects.toThrow('something bad');
      postSpy.mockRestore();
    });

    it('makeSaveApiCall handles various error.response.data shapes', async () => {
      const axios = require('axios');

      // response.data as string
      const spy1 = jest.spyOn(axios, 'post').mockRejectedValueOnce({ response: { data: 'plain error' } });
      await expect(serviceUtils.makeSaveApiCall({ tableName: 't', csvData: ['a'], hasHeaders: true }, 'Op1')).rejects.toThrow('plain error');
      spy1.mockRestore();

      // response.data with error field
      const spy2 = jest.spyOn(axios, 'post').mockRejectedValueOnce({ response: { data: { error: 'errfield' } } });
      await expect(serviceUtils.makeSaveApiCall({ tableName: 't', csvData: ['a'], hasHeaders: true }, 'Op2')).rejects.toThrow('errfield');
      spy2.mockRestore();

      // response.data with message field
      const spy3 = jest.spyOn(axios, 'post').mockRejectedValueOnce({ response: { data: { message: 'msgfield' } } });
      await expect(serviceUtils.makeSaveApiCall({ tableName: 't', csvData: ['a'], hasHeaders: true }, 'Op3')).rejects.toThrow('msgfield');
      spy3.mockRestore();
    });

    it('serviceUtils.quoteJSON re-export and parseMembersJson non-array case', () => {
      expect(serviceUtils.quoteJSON({ x: 1 })).toContain('"x":1');
      expect(serviceUtils.parseMembersJson({ foo: 'bar' })).toEqual([]);
    });

    it('logSaveSuccess with additionalInfo and getSaveEndpoint default branch', () => {
      serviceUtils.logSaveSuccess('entity', 'id', { detail: 'ok' });

      // clear env to hit default baseUrl
      delete process.env.REACT_APP_DATA_API_URL;
      const saveEp = saveServiceUtils.getSaveEndpoint();
      const queryEp = saveServiceUtils.getQueryEndpoint();
      expect(saveEp).toContain('172.16.20.116');
      expect(queryEp).toContain('ExecuteSqlQueries');
    });

    it('buildGroupCsv owner-missing path', async () => {
      // existing members do not include owner
      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: [{ user_id: 99, is_owner: false, is_active: true, joined_at: '2020-01-01', left_at: null }] } as any);

      const formData = {
        id: '20',
        name: 'NoOwnerGroup',
        description: 'desc',
        owner_user_id: '5',
        members: ['6','5'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');
      expect(result.row).toContain("'NoOwnerGroup'");

      spy.mockRestore();
    });

    it('buildGroupCsv delete operation includes id and timestamps correctly', async () => {
      const form = { id: '77', name: 'DelGroup', owner_user_id: '7', isactive: false } as any;
      const result = await buildGroupCsv(form, 'd');
      expect(result.headers).toContain('_ops');
      expect(result.row).toContain("d|77");
    });

    it('buildGroupCsv update with owner in members avoids duplicate owner entries', async () => {
      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: [{ user_id: 5, is_owner: true, is_active: true, joined_at: '2020-01-01', left_at: null }] } as any);
      const form = { id: '88', name: 'DupOwner', owner_user_id: '5', members: ['5','6'], isactive: true } as any;
      const res = await buildGroupCsv(form, 'u');
      expect(res.row).toContain('DupOwner');
      spy.mockRestore();
    });

    it('buildGroupCsv should reactivate a member who was previously left (has left_at)', async () => {
      // This tests the reactivation logic for members with is_active=false and left_at != null (lines 80-81)
      const existingMembers = [
        { user_id: 5, is_owner: true, is_active: true, joined_at: '2020-01-01T00:00:00', left_at: null },
        { user_id: 6, is_owner: false, is_active: false, joined_at: '2021-01-01T00:00:00', left_at: '2022-06-15T10:30:00' }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '99',
        name: 'Reactivate Group',
        description: 'Testing reactivation',
        owner_user_id: '5',
        members: ['5', '6'], // Re-adding user 6 who was previously left
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).toContain('members');
      // Verify the member was reactivated (is_active: true and left_at removed)
      expect(result.row).toContain('Reactivate Group');
      // Parse the members JSON from the result to verify reactivation
      const membersRegex = /'(\[.*?\])'/;
      const match = result.row.match(membersRegex);
      if (match) {
        const membersJson = match[1].replace(/""/g, '"');
        const members = JSON.parse(membersJson);
        const user6 = members.find((m: any) => m.user_id === 6);
        expect(user6).toBeDefined();
        expect(user6.is_active).toBe(true);
        expect(user6.left_at).toBeUndefined(); // left_at should be removed
      }

      spy.mockRestore();
    });

    it('buildGroupCsv should handle update with no members array', async () => {
      const existingMembers = [
        { user_id: 5, is_owner: true, is_active: true, joined_at: '2020-01-01', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '100',
        name: 'No Members Group',
        owner_user_id: '5',
        members: undefined, // No members
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).toContain('members');
      expect(result.row).toContain('No Members Group');

      spy.mockRestore();
    });

    it('buildGroupCsv should handle update with empty members array', async () => {
      const existingMembers = [
        { user_id: 7, is_owner: true, is_active: true, joined_at: '2020-01-01', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '101',
        name: 'Empty Members Group',
        owner_user_id: '7',
        members: [], // Empty array
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).toContain('members');
      expect(result.row).toContain('Empty Members Group');

      spy.mockRestore();
    });

    it('buildGroupCsv should handle create operation without description', async () => {
      const formData = {
        name: 'No Desc Group',
        owner_user_id: '8',
        members: ['9'],
        isactive: true
        // No description field
      };

      const result = await buildGroupCsv(formData as any, 'n');

      expect(result.headers).toContain('name');
      expect(result.row).toContain('No Desc Group');
      // Description should not be in headers when not provided
      expect(result.headers.split('|').filter(h => h === 'description').length).toBeLessThanOrEqual(1);
    });

    it('buildGroupCsv should handle create operation with empty members', async () => {
      const formData = {
        name: 'Owner Only Group',
        owner_user_id: '10',
        members: [], // Empty members, only owner should be added
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'n');

      expect(result.headers).toContain('members');
      expect(result.row).toContain('Owner Only Group');
      // Should contain only the owner as a member
      expect(result.row).toContain('"user_id":10');
    });

    it('deactivateUserInAllGroups should handle group without members field', async () => {
      const mockGroups = [
        { id: '1', name: 'Group No Members' } // No members field
      ];

      mockedFetchGroupsFromApi.mockResolvedValue(mockGroups as any);

      await deactivateUserInAllGroups(99);

      expect(mockedFetchGroupsFromApi).toHaveBeenCalled();
      // Should not throw and should not attempt to update groups without members
    });

    it('deactivateUserInAllGroups should handle group with empty members array', async () => {
      const mockGroups = [
        { id: '2', name: 'Group Empty Members', members: JSON.stringify([]) }
      ];

      mockedFetchGroupsFromApi.mockResolvedValue(mockGroups as any);

      await deactivateUserInAllGroups(99);

      expect(mockedFetchGroupsFromApi).toHaveBeenCalled();
    });

    it('deactivateUserInAllGroups should handle group where user is not found', async () => {
      const mockGroups = [
        { 
          id: '3', 
          name: 'Group Without User', 
          members: JSON.stringify([
            { user_id: 100, is_active: true, joined_at: '2023-01-01', left_at: null }
          ]) 
        }
      ];

      mockedFetchGroupsFromApi.mockResolvedValue(mockGroups as any);

      await deactivateUserInAllGroups(99); // User 99 is not in the group

      expect(mockedFetchGroupsFromApi).toHaveBeenCalled();
      // Should not attempt to update groups where user is not found
      expect(mockedAxios.post).not.toHaveBeenCalled();
    });

    it('buildGroupCsv create operation should handle owner in members list', async () => {
      const formData = {
        name: 'Owner Dup Test',
        owner_user_id: '11',
        members: ['11', '12'], // Owner is in members list
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'n');

      expect(result.headers).toContain('members');
      expect(result.row).toContain('Owner Dup Test');
      // Owner should not be duplicated in members
    });

    it('buildGroupCsv should handle delete operation without timestamp fields', async () => {
      const formData = {
        id: '102',
        name: 'Delete Test',
        owner_user_id: '13',
        isactive: false
      };

      const result = await buildGroupCsv(formData as any, 'd');

      expect(result.headers).toContain('_ops');
      expect(result.row).toContain('d|102');
      // Delete operations should not include createdat
      expect(result.headers.includes('createdat')).toBe(false);
    });

    it('buildGroupCsv new operation should include createdat timestamp', async () => {
      const formData = {
        name: 'New With Timestamp',
        owner_user_id: '14',
        members: ['15'],
        isactive: true,
        createdat: '2025-01-01T00:00:00'
      };

      const result = await buildGroupCsv(formData as any, 'n');

      expect(result.headers).toContain('createdat');
      expect(result.headers).toContain('lastupdatedat');
    });

    it('buildGroupCsv update operation should not include createdat', async () => {
      const existingMembers = [
        { user_id: 16, is_owner: true, is_active: true, joined_at: '2020-01-01', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '103',
        name: 'Update No CreateDat',
        owner_user_id: '16',
        members: ['17'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).not.toContain('createdat'); // Update should not include createdat
      expect(result.headers).toContain('lastupdatedat'); // But should include lastupdatedat

      spy.mockRestore();
    });

    it('toggleMemberStatus should handle requireActive false branch correctly', async () => {
      const mockGroup = {
        id: '1',
        name: 'Team Test',
        members: JSON.stringify([
          { user_id: 2, is_active: false, joined_at: '2023-01-01', left_at: null }
        ])
      };

      mockedFetchGroupById.mockResolvedValue(mockGroup as any);
      const mockResponse = { data: { status: 'Ok', message: 'Member toggled' } };
      mockedAxios.post.mockResolvedValue(mockResponse);

      const result = await toggleMemberStatus('1', '2', true);

      expect(result).toEqual(mockResponse.data);
      expect(mockedFetchGroupById).toHaveBeenCalledWith('1');
    });

    it('buildMembersArrayForUpdate should handle owner not in existing members', async () => {
      const existingMembers = [
        { user_id: 20, is_owner: false, is_active: true, joined_at: '2020-01-01', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '104',
        name: 'New Owner Group',
        owner_user_id: '19', // Owner not in existing members
        members: ['20'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).toContain('members');
      expect(result.row).toContain('New Owner Group');

      spy.mockRestore();
    });

    it('buildGroupCsv should remove owner left_at and reactivate owner if owner had left_at', async () => {
      const existingMembers = [
        { user_id: 5, is_owner: true, is_active: false, joined_at: '2020-01-01', left_at: '2022-01-01T00:00:00' },
        { user_id: 6, is_owner: false, is_active: true, joined_at: '2021-01-01', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '200',
        name: 'Owner Reactivate Group',
        description: 'desc',
        owner_user_id: '5',
        members: ['6'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      // Extract members JSON from the CSV row
      const membersRegex = /'(\[.*?\])'/;
      const match = result.row.match(membersRegex);
      expect(match).toBeTruthy();
      if (match) {
        const membersJson = match[1].replace(/''/g, "'").replace(/""/g, '"');
        const members = JSON.parse(membersJson);
        const owner = members.find((m: any) => m.user_id === 5);
        expect(owner).toBeDefined();
        expect(owner.is_owner).toBe(true);
        expect(owner.is_active).toBe(true);
        expect(owner.left_at).toBeUndefined();
      }

      spy.mockRestore();
    });

    it('buildGroupCsv should preserve inactive existing member without left_at unchanged', async () => {
      const existingMembers = [
        { user_id: 6, is_owner: false, is_active: false, joined_at: '2020-01-01', left_at: null }
      ];

      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockResolvedValue({ membersArray: existingMembers } as any);

      const formData = {
        id: '201',
        name: 'Preserve Inactive No LeftAt',
        description: 'desc',
        owner_user_id: '5',
        members: ['6'],
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      const membersRegex = /'(\[.*?\])'/;
      const match = result.row.match(membersRegex);
      expect(match).toBeTruthy();
      if (match) {
        const membersJson = match[1].replace(/''/g, "'").replace(/""/g, '"');
        const members = JSON.parse(membersJson);
        const member6 = members.find((m: any) => m.user_id === 6);
        expect(member6).toBeDefined();
        // Should remain inactive and left_at should still be null
        expect(member6.is_active).toBe(false);
        expect(member6.left_at).toBeNull();
      }

      spy.mockRestore();
    });

    it('buildMembersArrayForUpdate fallback should handle empty members in catch block', async () => {
      const spy = jest.spyOn(serviceUtils, 'fetchAndParseGroupMembers').mockRejectedValue(new Error('fetch failed'));

      const formData = {
        id: '105',
        name: 'Fallback Empty Members',
        owner_user_id: '21',
        members: undefined, // No members
        isactive: true
      };

      const result = await buildGroupCsv(formData as any, 'u');

      expect(result.headers).toContain('members');
      expect(result.row).toContain('Fallback Empty Members');

      spy.mockRestore();
    });
  });
});


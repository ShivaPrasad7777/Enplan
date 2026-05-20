import { configureStore } from '@reduxjs/toolkit';
import notificationTypeReducer, {
  fetchNotificationTypes,
  clearNotificationTypes,
  NotificationTypeState
} from '../../../src/store/Reducers/notificationTypeSlice';
import { fetchNotificationTypesFromApi, NotificationTypeModel } from '../../../src/services/notificationTypeFetchService';

// Mock the fetch service
jest.mock('../../../src/services/notificationTypeFetchService', () => ({
  fetchNotificationTypesFromApi: jest.fn()
}));

const mockedFetchNotificationTypesFromApi = fetchNotificationTypesFromApi as jest.MockedFunction<typeof fetchNotificationTypesFromApi>;

describe('notificationTypeSlice', () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        notificationType: notificationTypeReducer
      }
    });
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = store.getState().notificationType as NotificationTypeState;
      expect(state).toEqual({
        types: [],
        loading: false,
        error: null,
        hasActiveType: false,
        initialFetchAttempted: false
      });
    });
  });

  describe('fetchNotificationTypes', () => {
    it('should handle fetchNotificationTypes.pending', () => {
      store.dispatch(fetchNotificationTypes.pending('', undefined));
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
      expect(state.initialFetchAttempted).toBe(true);
    });

    it('should handle fetchNotificationTypes.fulfilled with notification types', async () => {
      const mockNotificationTypes: NotificationTypeModel[] = [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: true,
          is_enable: true
        },
        {
          id: '2',
          notification_type: 'SMS',
          description: 'SMS notifications',
          is_active: false,
          is_enable: true
        }
      ];

      mockedFetchNotificationTypesFromApi.mockResolvedValue(mockNotificationTypes);

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.loading).toBe(false);
      expect(state.types).toHaveLength(2);
      expect(state.types[0]).toEqual({
        id: '1',
        notification_type: 'Email',
        description: 'Email notifications',
        is_active: true,
        is_enable: true
      });
      expect(state.types[1]).toEqual({
        id: '2',
        notification_type: 'SMS',
        description: 'SMS notifications',
        is_active: false,
        is_enable: true
      });
      expect(state.hasActiveType).toBe(true); // At least one has is_active = true
    });

    it('should set hasActiveType to false when no active types', async () => {
      const mockNotificationTypes: NotificationTypeModel[] = [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: false,
          is_enable: true
        },
        {
          id: '2',
          notification_type: 'SMS',
          description: 'SMS notifications',
          is_active: false,
          is_enable: true
        }
      ];

      mockedFetchNotificationTypesFromApi.mockResolvedValue(mockNotificationTypes);

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.loading).toBe(false);
      expect(state.hasActiveType).toBe(false);
    });

    it('should handle fetchNotificationTypes.fulfilled with empty array', async () => {
      mockedFetchNotificationTypesFromApi.mockResolvedValue([]);

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.loading).toBe(false);
      expect(state.types).toEqual([]);
      expect(state.hasActiveType).toBe(false);
    });

    it('should handle fetchNotificationTypes.rejected', async () => {
      const errorMessage = 'Failed to fetch notification types';
      mockedFetchNotificationTypesFromApi.mockRejectedValue(new Error(errorMessage));

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.loading).toBe(false);
      expect(state.error).toBe(errorMessage);
    });

    it('should handle fetchNotificationTypes.rejected with no error message', async () => {
      mockedFetchNotificationTypesFromApi.mockRejectedValue(new Error());

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.loading).toBe(false);
      expect(state.error).toBe('Failed to fetch notification types');
    });
  });

  describe('clearNotificationTypes', () => {
    it('should clear notification types and reset state', () => {
      // First, set some state
      const mockNotificationTypes: NotificationTypeModel[] = [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: true,
          is_enable: true
        }
      ];

      mockedFetchNotificationTypesFromApi.mockResolvedValue(mockNotificationTypes);

      // Set initial state
      store.dispatch(fetchNotificationTypes.fulfilled(mockNotificationTypes, ''));

      // Then clear it
      store.dispatch(clearNotificationTypes());
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.types).toEqual([]);
      expect(state.error).toBeNull();
      expect(state.loading).toBe(false);
      expect(state.hasActiveType).toBe(false);
    });
  });

  describe('State transitions', () => {
    it('should transition from pending to fulfilled correctly', async () => {
      const mockNotificationTypes: NotificationTypeModel[] = [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: true,
          is_enable: true
        }
      ];

      mockedFetchNotificationTypesFromApi.mockResolvedValue(mockNotificationTypes);

      // Dispatch pending
      store.dispatch(fetchNotificationTypes.pending('', undefined));
      let state = store.getState().notificationType as NotificationTypeState;
      expect(state.loading).toBe(true);

      // Dispatch fulfilled
      await store.dispatch(fetchNotificationTypes.fulfilled(mockNotificationTypes, ''));
      state = store.getState().notificationType as NotificationTypeState;
      expect(state.loading).toBe(false);
      expect(state.types).toHaveLength(1);
    });

    it('should transition from pending to rejected correctly', async () => {
      const error = new Error('Network error');
      mockedFetchNotificationTypesFromApi.mockRejectedValue(error);

      // Dispatch pending
      store.dispatch(fetchNotificationTypes.pending('', undefined));
      let state = store.getState().notificationType as NotificationTypeState;
      expect(state.loading).toBe(true);

      // Dispatch rejected
      await store.dispatch(fetchNotificationTypes.rejected(error, '', undefined));
      state = store.getState().notificationType as NotificationTypeState;
      expect(state.loading).toBe(false);
      expect(state.error).toBe('Network error');
    });
  });

  describe('hasActiveType calculation', () => {
    it('should set hasActiveType to true when at least one type is active', async () => {
      const mockNotificationTypes: NotificationTypeModel[] = [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: true,
          is_enable: true
        },
        {
          id: '2',
          notification_type: 'SMS',
          description: 'SMS notifications',
          is_active: false,
          is_enable: true
        }
      ];

      mockedFetchNotificationTypesFromApi.mockResolvedValue(mockNotificationTypes);

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.hasActiveType).toBe(true);
    });

    it('should set hasActiveType to false when no types are active', async () => {
      const mockNotificationTypes: NotificationTypeModel[] = [
        {
          id: '1',
          notification_type: 'Email',
          description: 'Email notifications',
          is_active: false,
          is_enable: true
        }
      ];

      mockedFetchNotificationTypesFromApi.mockResolvedValue(mockNotificationTypes);

      await store.dispatch(fetchNotificationTypes() as any);
      const state = store.getState().notificationType as NotificationTypeState;

      expect(state.hasActiveType).toBe(false);
    });
  });
});


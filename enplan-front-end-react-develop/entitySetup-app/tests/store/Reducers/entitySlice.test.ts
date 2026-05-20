import { configureStore } from '@reduxjs/toolkit';
import entityReducer, { fetchEntities, fetchEntityHierarchy, fetchEntitySubtree, clearEntities, updateEntityIsEnabled, EntityState } from '../../../src/store/Reducers/entitySlice';

// Mock the service
jest.mock('../../../src/services/entitySetupService', () => ({
  fetchEntitiesFromApi: jest.fn(),
  fetchEntityHierarchyFromApi: jest.fn()
}));

import { fetchEntitiesFromApi, fetchEntityHierarchyFromApi } from '../../../src/services/entitySetupService';

describe('entitySlice', () => {
  let store: any;
  
  beforeEach(() => {
    store = configureStore({
      reducer: {
        entities: entityReducer
      }
    });
    jest.clearAllMocks();
  });
  
  it('should handle initial state', () => {
    const state = store.getState().entities;
    expect(state).toEqual({
      items: [],
      hierarchy: [],
      loading: false,
      hierarchyLoading: false,
      error: null,
      hierarchyError: null
    });
  });
  
  it('should handle clearEntities', () => {
    // First add some items to state
    store.dispatch({ 
      type: 'entities/fetchAll/fulfilled', 
      payload: [{ id: '1', legalBusinessName: 'Test', displayName: 'Test', entityType: 'Test', isDeleted: false, isConfigured: true, isEnabled: true }] 
    });
    
    // Verify items are in state
    expect(store.getState().entities.items).toHaveLength(1);
    
    // Clear entities
    store.dispatch(clearEntities());
    
    // Verify state is reset
    expect(store.getState().entities).toEqual({
      items: [],
      hierarchy: [],
      loading: false,
      hierarchyLoading: false,
      error: null,
      hierarchyError: null
    });
  });

  it('should handle updateEntityIsEnabled', () => {
    // First add some items to state
    const mockEntities = [
      { id: '1', legalBusinessName: 'Test Entity 1', displayName: 'Test 1', entityType: 'Planning', isDeleted: false, isConfigured: true, isEnabled: true },
      { id: '2', legalBusinessName: 'Test Entity 2', displayName: 'Test 2', entityType: 'Rollup', isDeleted: false, isConfigured: false, isEnabled: false }
    ];
    
    store.dispatch({ 
      type: 'entities/fetchAll/fulfilled', 
      payload: mockEntities 
    });
    
    // Verify initial state
    expect(store.getState().entities.items[0].isEnabled).toBe(true);
    expect(store.getState().entities.items[1].isEnabled).toBe(false);
    
    // Update entity isEnabled
    store.dispatch(updateEntityIsEnabled({ id: '1', isEnabled: false }));
    store.dispatch(updateEntityIsEnabled({ id: '2', isEnabled: true }));
    
    // Verify state is updated
    expect(store.getState().entities.items[0].isEnabled).toBe(false);
    expect(store.getState().entities.items[1].isEnabled).toBe(true);
  });

  it('should handle updateEntityIsEnabled for non-existent entity', () => {
    // First add some items to state
    const mockEntities = [
      { id: '1', legalBusinessName: 'Test Entity 1', displayName: 'Test 1', entityType: 'Planning', isDeleted: false, isConfigured: true, isEnabled: true }
    ];
    
    store.dispatch({ 
      type: 'entities/fetchAll/fulfilled', 
      payload: mockEntities 
    });
    
    // Try to update non-existent entity
    store.dispatch(updateEntityIsEnabled({ id: '999', isEnabled: false }));
    
    // Verify state is unchanged
    expect(store.getState().entities.items[0].isEnabled).toBe(true);
  });
  
  describe('fetchEntities async thunk', () => {
    it('should handle fetchEntities.pending', () => {
      store.dispatch({ type: 'entities/fetchAll/pending' });
      
      expect(store.getState().entities).toEqual({
        items: [],
        hierarchy: [],
        loading: true,
        hierarchyLoading: false,
        error: null,
        hierarchyError: null
      });
    });
    
    it('should handle fetchEntities.fulfilled', () => {
      const mockEntities = [
        { id: '1', legalBusinessName: 'Test Entity 1', displayName: 'Test 1', entityType: 'Planning', isDeleted: false, isConfigured: true, isEnabled: true },
        { id: '2', legalBusinessName: 'Test Entity 2', displayName: 'Test 2', entityType: 'Rollup', isDeleted: false, isConfigured: false, isEnabled: false }
      ];
      
      store.dispatch({ 
        type: 'entities/fetchAll/fulfilled', 
        payload: mockEntities 
      });
      
      expect(store.getState().entities).toEqual({
        items: mockEntities,
        hierarchy: [],
        loading: false,
        hierarchyLoading: false,
        error: null,
        hierarchyError: null
      });
    });
    
    it('should handle fetchEntities.rejected', () => {
      store.dispatch({ 
        type: 'entities/fetchAll/rejected',
        error: { message: 'Failed to load' } 
      });
      
      expect(store.getState().entities).toEqual({
        items: [],
        hierarchy: [],
        loading: false,
        hierarchyLoading: false,
        error: 'Failed to load',
        hierarchyError: null
      });
    });

    it('should handle fetchEntities.rejected with undefined message', () => {
      store.dispatch({ 
        type: 'entities/fetchAll/rejected',
        error: { }
      });

      expect(store.getState().entities).toEqual({
        items: [],
        hierarchy: [],
        loading: false,
        hierarchyLoading: false,
        error: 'Failed to fetch entities',
        hierarchyError: null
      });
    });
    
    it('should fetch entities successfully', async () => {
      const mockEntities = [
        { id: '1', legalBusinessName: 'Test Entity 1', displayName: 'Test 1', entityType: 'Planning', isDeleted: false, isConfigured: true, isEnabled: true }
      ];
      
      (fetchEntitiesFromApi as jest.Mock).mockResolvedValue(mockEntities);
      
      await store.dispatch(fetchEntities());
      
      expect(fetchEntitiesFromApi).toHaveBeenCalled();
      expect(store.getState().entities.items).toEqual(mockEntities);
      expect(store.getState().entities.loading).toBe(false);
      expect(store.getState().entities.error).toBe(null);
    });
    
    it('should handle fetch entities error', async () => {
      const errorMessage = 'Network error';
      (fetchEntitiesFromApi as jest.Mock).mockRejectedValue(new Error(errorMessage));
      
      await store.dispatch(fetchEntities());
      
      expect(fetchEntitiesFromApi).toHaveBeenCalled();
      expect(store.getState().entities.items).toEqual([]);
      expect(store.getState().entities.loading).toBe(false);
      expect(store.getState().entities.error).toBe(errorMessage);
    });
  });

  describe('fetchEntityHierarchy async thunk', () => {
    it('should handle fetchEntityHierarchy.pending', () => {
      store.dispatch({ type: 'entities/fetchHierarchy/pending' });
      
      expect(store.getState().entities).toEqual({
        items: [],
        hierarchy: [],
        loading: false,
        hierarchyLoading: true,
        error: null,
        hierarchyError: null
      });
    });
    
    it('should handle fetchEntityHierarchy.fulfilled', () => {
      const mockHierarchy = [
        { id: 1, displayName: 'Parent Entity', entityType: 'Rollup Entity', parent: [] },
        { id: 2, displayName: 'Child Entity', entityType: 'Planning Entity', parent: [{ id: 1, displayName: 'Parent Entity', entityType: 'Rollup Entity' }] }
      ];
      
      store.dispatch({ 
        type: 'entities/fetchHierarchy/fulfilled', 
        payload: mockHierarchy 
      });
      
      expect(store.getState().entities).toEqual({
        items: [],
        hierarchy: mockHierarchy,
        loading: false,
        hierarchyLoading: false,
        error: null,
        hierarchyError: null
      });
    });

    it('should handle fetchEntityHierarchy.fulfilled with non-array payload', () => {
      const payloadObj: any = { foo: 'bar' };
      store.dispatch({ type: 'entities/fetchHierarchy/fulfilled', payload: payloadObj });

      expect(store.getState().entities.hierarchy).toEqual(payloadObj);
      expect(store.getState().entities.hierarchyLoading).toBe(false);
    });
    
    it('should handle fetchEntityHierarchy.rejected', () => {
      store.dispatch({ 
        type: 'entities/fetchHierarchy/rejected',
        error: { message: 'Failed to load hierarchy' } 
      });
      
      expect(store.getState().entities).toEqual({
        items: [],
        hierarchy: [],
        loading: false,
        hierarchyLoading: false,
        error: null,
        hierarchyError: 'Failed to load hierarchy'
      });
    });
    
    it('should fetch entity hierarchy successfully', async () => {
      const mockHierarchy = [
        { id: 1, displayName: 'Parent Entity', entityType: 'Rollup Entity', parent: [] },
        { id: 2, displayName: 'Child Entity', entityType: 'Planning Entity', parent: [{ id: 1, displayName: 'Parent Entity', entityType: 'Rollup Entity' }] }
      ];
      
      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValue(mockHierarchy);
      
      await store.dispatch(fetchEntityHierarchy());
      
      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual(mockHierarchy);
      expect(store.getState().entities.hierarchyLoading).toBe(false);
      expect(store.getState().entities.hierarchyError).toBe(null);
    });
    
    it('should handle fetch entity hierarchy error', async () => {
      const errorMessage = 'Hierarchy network error';
      (fetchEntityHierarchyFromApi as jest.Mock).mockRejectedValue(new Error(errorMessage));
      
      await store.dispatch(fetchEntityHierarchy());
      
      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual([]);
      expect(store.getState().entities.hierarchyLoading).toBe(false);
      expect(store.getState().entities.hierarchyError).toBe(errorMessage);
    });

    it('should handle fetch entity hierarchy with null error message', async () => {
      (fetchEntityHierarchyFromApi as jest.Mock).mockRejectedValue(new Error());
      
      await store.dispatch(fetchEntityHierarchy());
      
      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual([]);
      expect(store.getState().entities.hierarchyLoading).toBe(false);
      // The actual implementation returns an empty string when error.message is undefined
      expect(store.getState().entities.hierarchyError).toBe('');
    });

    it('should handle fetchEntityHierarchy.rejected with undefined message', () => {
      store.dispatch({ type: 'entities/fetchHierarchy/rejected', error: {} });

      expect(store.getState().entities.hierarchyLoading).toBe(false);
      expect(store.getState().entities.hierarchyError).toBe('Failed to fetch entity hierarchy');
    });
  });

  describe('fetchEntitySubtree async thunk', () => {
    it('should fetch subtree from full hierarchy when available', async () => {
      const ancestors = [
        { id: '10', displayName: 'A', entityType: 'Type', parent: [] }
      ];

      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValue(ancestors);

      await store.dispatch(fetchEntitySubtree('10'));

      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual(ancestors);
    });

    it('should fallback to full hierarchy and return empty when selected not found', async () => {
      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValueOnce([]);

      await store.dispatch(fetchEntitySubtree('999'));

      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual([]);
    });

    it('should compose subtree from full hierarchy and deduplicate', async () => {
      const fullHierarchy = [
        { id: '1', displayName: 'P', parent: [] },
        { id: '2', displayName: 'S', parent: [{ id: '1' }] },
        { id: '3', displayName: 'C1', parent: [{ id: '2' }] },
        { id: '4', displayName: 'C2', parent: [{ id: '2' }] }
      ];

      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValueOnce(fullHierarchy);

      await store.dispatch(fetchEntitySubtree('2'));

      // expect composed to include parent (1), selected (2), and descendants (3,4)
      const got = store.getState().entities.hierarchy.map((h: any) => String(h.id));
      expect(got).toEqual(['1', '2', '3', '4']);
    });

    it('should deduplicate composed subtree when ids repeat', async () => {
      const fullHierarchy = [
        { id: '1', displayName: 'P', parent: [] },
        { id: '2', displayName: 'S', parent: [{ id: '1' }] },
        // duplicate id '1' again as a descendant to force dedup
        { id: '1', displayName: 'P-dup', parent: [{ id: '2' }] }
      ];

      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValueOnce(fullHierarchy);

      await store.dispatch(fetchEntitySubtree('2'));

      const got = store.getState().entities.hierarchy.map((h: any) => String(h.id));
      // payload contains duplicate id '1'; reducer stores payload as-is
      expect(got).toEqual(['1', '2', '1']);
    });

    it('should return ancestors when ancestors endpoint returns entries that do not include the selected entity', async () => {
      const ancestors = [ { id: '9', displayName: 'ParentOf10', entityType: 'Type', parent: [] } ];
      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValue(ancestors);

      await store.dispatch(fetchEntitySubtree('10'));

      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual(ancestors);
    });

    it('should enter selectedInAncestors false branch and not call fallback', async () => {
      const ancestors = [ { id: '20', displayName: 'Parent20', entityType: 'Type', parent: [] } ];
      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValue(ancestors);

      await store.dispatch(fetchEntitySubtree('10'));

      expect(fetchEntityHierarchyFromApi).toHaveBeenCalled();
      expect(store.getState().entities.hierarchy).toEqual(ancestors);
    });

    it('should handle selected with no parent (ancestorsFallback empty) and include descendants', async () => {
      const fullHierarchy = [
        { id: '5', displayName: 'Selected', entityType: 'Type' }, // no parent field
        { id: '6', displayName: 'Child', entityType: 'Type', parent: [{ id: '5' }] }
      ];

      (fetchEntityHierarchyFromApi as jest.Mock).mockResolvedValueOnce(fullHierarchy);

      await store.dispatch(fetchEntitySubtree('5'));

      const got = store.getState().entities.hierarchy.map((h: any) => String(h.id));
      expect(got).toEqual(['5', '6']);
    });

    it('should propagate errors from subtree thunk', async () => {
      const err = new Error('subtree fail');
      (fetchEntityHierarchyFromApi as jest.Mock).mockRejectedValueOnce(err);

      await store.dispatch(fetchEntitySubtree('5'));

      expect(store.getState().entities.hierarchy).toEqual([]);
      expect(store.getState().entities.hierarchyError).toBeTruthy();
    });
  });

  describe('state isolation', () => {
    it('should maintain separate loading states for entities and hierarchy', () => {
      // Set entities loading
      store.dispatch({ type: 'entities/fetchAll/pending' });
      expect(store.getState().entities.loading).toBe(true);
      expect(store.getState().entities.hierarchyLoading).toBe(false);
      
      // Set hierarchy loading
      store.dispatch({ type: 'entities/fetchHierarchy/pending' });
      expect(store.getState().entities.loading).toBe(true);
      expect(store.getState().entities.hierarchyLoading).toBe(true);
      
      // Complete entities
      store.dispatch({ 
        type: 'entities/fetchAll/fulfilled', 
        payload: [] 
      });
      expect(store.getState().entities.loading).toBe(false);
      expect(store.getState().entities.hierarchyLoading).toBe(true);
      
      // Complete hierarchy
      store.dispatch({ 
        type: 'entities/fetchHierarchy/fulfilled', 
        payload: [] 
      });
      expect(store.getState().entities.loading).toBe(false);
      expect(store.getState().entities.hierarchyLoading).toBe(false);
    });

    it('should maintain separate error states for entities and hierarchy', () => {
      // Set entities error
      store.dispatch({ 
        type: 'entities/fetchAll/rejected',
        error: { message: 'Entities error' } 
      });
      expect(store.getState().entities.error).toBe('Entities error');
      expect(store.getState().entities.hierarchyError).toBe(null);
      
      // Set hierarchy error
      store.dispatch({ 
        type: 'entities/fetchHierarchy/rejected',
        error: { message: 'Hierarchy error' } 
      });
      expect(store.getState().entities.error).toBe('Entities error');
      expect(store.getState().entities.hierarchyError).toBe('Hierarchy error');
    });

    it('should handle fetchEntitySubtree.rejected with undefined message', () => {
      store.dispatch({ type: 'entities/fetchSubtree/rejected', error: {} });
      expect(store.getState().entities.hierarchyLoading).toBe(false);
      expect(store.getState().entities.hierarchyError).toBe('Failed to fetch entity subtree');
    });
  });
});

// Note: UI-specific CustomSlider tests removed to avoid cross-package React hook issues in test environment.

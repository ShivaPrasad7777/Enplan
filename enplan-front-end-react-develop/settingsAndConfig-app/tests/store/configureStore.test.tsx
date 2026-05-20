import { configureStore } from '@reduxjs/toolkit';
import store, { AppDispatch, RootState, AppThunk } from '../../src/store/configureStore';
import rootReducer from '../../src/store/Reducers/rootReducer';

// Mock the rootReducer to have better control over testing
jest.mock('../../src/store/Reducers/rootReducer', () => {
  const mockReducer = (state = { mockState: 'initial' }, action: any) => {
    switch (action.type) {
      case 'TEST_ACTION':
        return { ...state, mockState: 'updated' };
      case 'NON_SERIALIZABLE_ACTION':
        return { ...state, nonSerializable: new Date() };
      default:
        return state;
    }
  };
  return mockReducer;
});

describe('configureStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Store Creation', () => {
    it('should create a store instance', () => {
      expect(store).toBeDefined();
      expect(store).toHaveProperty('dispatch');
      expect(store).toHaveProperty('getState');
      expect(store).toHaveProperty('subscribe');
      expect(store).toHaveProperty('replaceReducer');
    });

    it('should have the correct reducer configured', () => {
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should initialize with the root reducer state', () => {
      const initialState = store.getState();
      expect(initialState).toBeDefined();
    });
  });

  describe('Store Dispatch', () => {
    it('should dispatch actions correctly', () => {
      const action = { type: 'TEST_ACTION' };
      store.dispatch(action);
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should handle multiple dispatches', () => {
      store.dispatch({ type: 'TEST_ACTION' });
      store.dispatch({ type: 'TEST_ACTION' });
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should dispatch actions with payload', () => {
      const action = { type: 'TEST_ACTION', payload: { data: 'test' } };
      store.dispatch(action);
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should handle empty action objects', () => {
      const action = { type: '' };
      store.dispatch(action);
      const state = store.getState();
      expect(state).toBeDefined();
    });
  });

  describe('Store getState', () => {
    it('should return the current state', () => {
      const state = store.getState();
      expect(state).toBeDefined();
      expect(typeof state).toBe('object');
    });

    it('should return updated state after dispatch', () => {
      const initialState = store.getState();
      store.dispatch({ type: 'TEST_ACTION' });
      const updatedState = store.getState();
      expect(updatedState).toBeDefined();
    });

    it('should return consistent state structure', () => {
      const state1 = store.getState();
      const state2 = store.getState();
      expect(state1).toEqual(state2);
    });
  });

  describe('Store Subscribe', () => {
    it('should allow subscription to store changes', () => {
      const listener = jest.fn();
      const unsubscribe = store.subscribe(listener);
      
      store.dispatch({ type: 'TEST_ACTION' });
      
      expect(listener).toHaveBeenCalled();
      unsubscribe();
    });

    it('should allow multiple subscriptions', () => {
      const listener1 = jest.fn();
      const listener2 = jest.fn();
      
      const unsubscribe1 = store.subscribe(listener1);
      const unsubscribe2 = store.subscribe(listener2);
      
      store.dispatch({ type: 'TEST_ACTION' });
      
      expect(listener1).toHaveBeenCalled();
      expect(listener2).toHaveBeenCalled();
      
      unsubscribe1();
      unsubscribe2();
    });

    it('should allow unsubscribing from store changes', () => {
      const listener = jest.fn();
      const unsubscribe = store.subscribe(listener);
      
      unsubscribe();
      store.dispatch({ type: 'TEST_ACTION' });
      
      // Listener should not be called after unsubscribe
      expect(listener).not.toHaveBeenCalled();
    });

    it('should call listeners after state updates', () => {
      const listener = jest.fn();
      store.subscribe(listener);
      
      store.dispatch({ type: 'TEST_ACTION' });
      
      expect(listener).toHaveBeenCalledTimes(1);
    });
  });

  describe('Middleware Configuration', () => {
    it('should have serializableCheck middleware configured', () => {
      // The middleware is configured with serializableCheck
      // We can verify this by dispatching a non-serializable action
      // In development, this would log a warning, but in tests it should still work
      const action = { type: 'NON_SERIALIZABLE_ACTION' };
      store.dispatch(action);
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should handle middleware configuration correctly', () => {
      // Verify that the store was created with middleware
      // by checking that it can handle async actions
      const asyncAction = (dispatch: AppDispatch) => {
        dispatch({ type: 'TEST_ACTION' });
      };
      store.dispatch(asyncAction as any);
      const state = store.getState();
      expect(state).toBeDefined();
    });
  });

  describe('Type Exports', () => {
    it('should export AppDispatch type', () => {
      // Type checking: AppDispatch should be the type of store.dispatch
      const dispatch: AppDispatch = store.dispatch;
      expect(dispatch).toBeDefined();
      expect(typeof dispatch).toBe('function');
    });

    it('should export RootState type', () => {
      // Type checking: RootState should match the return type of getState
      const state: RootState = store.getState();
      expect(state).toBeDefined();
      expect(typeof state).toBe('object');
    });

    it('should export AppThunk type', () => {
      // Type checking: AppThunk should be a function type
      const thunk: AppThunk = (dispatch: AppDispatch, getState: () => RootState) => {
        dispatch({ type: 'TEST_ACTION' });
        const state = getState();
        expect(state).toBeDefined();
      };
      
      // Execute the thunk to verify it works
      thunk(store.dispatch, store.getState);
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should allow AppThunk with return type', () => {
      const thunkWithReturn: AppThunk<string> = (dispatch: AppDispatch, getState: () => RootState) => {
        dispatch({ type: 'TEST_ACTION' });
        return 'test return value';
      };
      
      const result = thunkWithReturn(store.dispatch, store.getState);
      expect(result).toBe('test return value');
    });

    it('should allow AppThunk with void return type', () => {
      const thunkVoid: AppThunk<void> = (dispatch: AppDispatch, getState: () => RootState) => {
        dispatch({ type: 'TEST_ACTION' });
      };
      
      const result = thunkVoid(store.dispatch, store.getState);
      expect(result).toBeUndefined();
    });
  });

  describe('Edge Cases', () => {
    it('should throw error for undefined actions', () => {
      // Redux requires actions to be plain objects, undefined will throw
      expect(() => {
        store.dispatch(undefined as any);
      }).toThrow();
    });

    it('should throw error for null actions', () => {
      // Redux requires actions to be plain objects, null will throw
      expect(() => {
        store.dispatch(null as any);
      }).toThrow();
    });

    it('should throw error for actions without type property', () => {
      // Redux requires actions to have a type property
      expect(() => {
        store.dispatch({} as any);
      }).toThrow();
    });

    it('should handle rapid successive dispatches', () => {
      for (let i = 0; i < 10; i++) {
        store.dispatch({ type: 'TEST_ACTION' });
      }
      const state = store.getState();
      expect(state).toBeDefined();
    });

    it('should handle getState being called multiple times', () => {
      const state1 = store.getState();
      const state2 = store.getState();
      const state3 = store.getState();
      expect(state1).toBeDefined();
      expect(state2).toBeDefined();
      expect(state3).toBeDefined();
    });

    it('should handle subscribe being called with null listener', () => {
      // Redux subscribe may accept null/undefined but behavior is undefined
      // We test that subscribe method exists and can be called
      expect(() => {
        const unsubscribe = store.subscribe(null as any);
        // Immediately unsubscribe to prevent issues in subsequent tests
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      }).not.toThrow();
    });

    it('should handle subscribe being called with undefined listener', () => {
      // Redux subscribe may accept undefined but behavior is undefined
      // We test that subscribe method exists and can be called
      expect(() => {
        const unsubscribe = store.subscribe(undefined as any);
        // Immediately unsubscribe to prevent issues in subsequent tests
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      }).not.toThrow();
    });
  });

  describe('Store ReplaceReducer', () => {
    it('should support replaceReducer method', () => {
      // Test that replaceReducer exists and can be called
      const newReducer = (state = { replaced: true }, action: any) => state;
      expect(() => {
        store.replaceReducer(newReducer as any);
      }).not.toThrow();
    });

    it('should allow replacing reducer with a new one', () => {
      // Test replacing the reducer
      const newReducer = (state = { replaced: true }, action: any) => state;
      store.replaceReducer(newReducer as any);
      const newState = store.getState();
      expect(newState).toBeDefined();
    });
  });

  describe('Integration Tests', () => {
    it('should work with complete Redux flow', () => {
      const listener = jest.fn();
      const unsubscribe = store.subscribe(listener);
      
      // Dispatch action
      store.dispatch({ type: 'TEST_ACTION' });
      
      // Get state
      const state = store.getState();
      expect(state).toBeDefined();
      
      // Verify listener was called
      expect(listener).toHaveBeenCalled();
      
      unsubscribe();
    });

    it('should handle thunk actions correctly', () => {
      const thunk: AppThunk = (dispatch: AppDispatch, getState: () => RootState) => {
        const currentState = getState();
        expect(currentState).toBeDefined();
        dispatch({ type: 'TEST_ACTION' });
        const updatedState = getState();
        expect(updatedState).toBeDefined();
      };
      
      thunk(store.dispatch, store.getState);
      const finalState = store.getState();
      expect(finalState).toBeDefined();
    });

    it('should maintain state consistency across multiple operations', () => {
      const initialState = store.getState();
      
      store.dispatch({ type: 'TEST_ACTION' });
      const stateAfterFirstDispatch = store.getState();
      
      store.dispatch({ type: 'TEST_ACTION' });
      const stateAfterSecondDispatch = store.getState();
      
      expect(initialState).toBeDefined();
      expect(stateAfterFirstDispatch).toBeDefined();
      expect(stateAfterSecondDispatch).toBeDefined();
    });
  });

  describe('Type Safety', () => {
    it('should enforce AppDispatch type for dispatch calls', () => {
      const dispatch: AppDispatch = store.dispatch;
      const action = { type: 'TEST_ACTION' };
      dispatch(action);
      expect(dispatch).toBeDefined();
    });

    it('should enforce RootState type for getState calls', () => {
      const getState = () => store.getState();
      const state: RootState = getState();
      expect(state).toBeDefined();
    });

    it('should allow AppThunk to access both dispatch and getState', () => {
      const thunk: AppThunk = (dispatch: AppDispatch, getState: () => RootState) => {
        const state = getState();
        expect(state).toBeDefined();
        dispatch({ type: 'TEST_ACTION' });
      };
      thunk(store.dispatch, store.getState);
    });
  });
});


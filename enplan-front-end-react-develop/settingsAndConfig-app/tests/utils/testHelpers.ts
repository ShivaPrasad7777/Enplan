import store from '../../src/store/configureStore';

export function getTypedState<T>(): T {
  return (store.getState() as unknown) as T;
}

export function asPartial<T>(obj: Partial<T>): T {
  return obj as T;
}

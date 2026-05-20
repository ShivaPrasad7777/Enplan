/**
 * Mock implementation of `applyZoomToAgGrid` used in tests.
 * The real implementation performs sizing logic against AG Grid APIs;
 * in tests we only need to ensure calling code can invoke the helper
 * without side effects. This mock will attempt to call
 * `sizeColumnsToFit` when available and otherwise silently ignore errors.
 */
export default function applyZoomToAgGrid(gridRef: any, value: number) {
  try {
    if (gridRef && gridRef.current && typeof gridRef.current.api?.sizeColumnsToFit === 'function') {
      gridRef.current.api.sizeColumnsToFit();
    }
  } catch (e) {
    // ignore in tests
  }
}

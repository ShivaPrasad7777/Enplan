export const useHierarchyZoom = () => ({
  zoom: 1,
  setZoom: jest.fn(),
  zoomIn: jest.fn(),
  zoomOut: jest.fn(),
  resetZoom: jest.fn(),
  zoomToFit: jest.fn()
});export const useHierarchyZoom = jest.fn(() => ({
  zoomIndex: 0,
  zoomSteps: [50, 75, 100, 125, 150],
  zoomIn: jest.fn(),
  zoomOut: jest.fn(),
  zoomReset: jest.fn(),
  reactFlowRef: { current: null }
}));


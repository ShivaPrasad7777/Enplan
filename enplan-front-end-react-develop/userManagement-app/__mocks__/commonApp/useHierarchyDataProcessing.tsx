export const useHierarchyDataProcessing = jest.fn(() => ({
  nodes: [],
  edges: [],
  onNodesChange: jest.fn(),
  onEdgesChange: jest.fn()
}));

export const calculateHierarchyCount = jest.fn(() => 0);


export const useHierarchyDataProcessing = () => ({
  nodes: [],
  edges: [],
  onNodesChange: () => {},
  onEdgesChange: () => {},
  processedData: { nodes: [], edges: [] }
});

export const calculateHierarchyCount = (h: any) => (h ? h.length : 0);

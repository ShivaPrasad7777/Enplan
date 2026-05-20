export const applyDagreLayout = jest.fn(() => ({
  nodes: [],
  edges: []
}));export const applyDagreLayout = jest.fn((nodes: any, edges: any, direction: string) => ({
  nodes,
  edges
}));


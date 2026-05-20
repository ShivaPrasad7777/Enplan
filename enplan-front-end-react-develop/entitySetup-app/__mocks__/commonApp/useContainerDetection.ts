export const useContainerDetection = jest.fn(() => ({
  ready: true,
  containerRef: { current: document.createElement('div') },
}));
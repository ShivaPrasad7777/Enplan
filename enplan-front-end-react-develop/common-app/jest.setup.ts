import '@testing-library/jest-dom';

global.TextEncoder = require('util').TextEncoder;

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
} as any;
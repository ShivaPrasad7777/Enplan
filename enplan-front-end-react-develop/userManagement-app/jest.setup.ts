import '@testing-library/jest-dom';

// Add TextEncoder
global.TextEncoder = require('util').TextEncoder;

// Mock import.meta for Jest environment
Object.defineProperty(global, 'import', {
  value: {
    meta: {
      url: 'file:///mock/url'
    }
  },
  writable: true
});

// Mock MessageChannel for server-side rendering tests
class MessageChannelMock {
  port1: any;
  port2: any;

  constructor() {
    this.port1 = {
      postMessage: jest.fn(),
      close: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };
    this.port2 = {
      postMessage: jest.fn(),
      close: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };
  }
}

global.MessageChannel = MessageChannelMock;

// Polyfill requestAnimationFrame/cancelAnimationFrame for Node/jsdom
if (typeof global.requestAnimationFrame === 'undefined') {
  global.requestAnimationFrame = (cb: FrameRequestCallback) => {
    return setTimeout(cb, 0) as unknown as number;
  };
}

if (typeof global.cancelAnimationFrame === 'undefined') {
  global.cancelAnimationFrame = (id: number) => {
    clearTimeout(id as unknown as NodeJS.Timeout);
  };
}

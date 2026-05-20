import React from 'react';
import { render, screen, act } from '@testing-library/react';

// Rely on project-level moduleNameMapper mapping for `commonApp/*` to `__mocks__/commonApp/*`

// Mock hooks from commonApp
jest.mock('commonApp/useHierarchyZoom', () => ({
  useHierarchyZoom: () => ({
    zoomIndex: 3,
    zoomSteps: [0.5, 1],
    zoomIn: () => {},
    zoomOut: () => {},
    zoomReset: () => {},
    reactFlowRef: { current: null }
  })
}));

// Mock data processing hook to return simple nodes/edges
jest.mock('commonApp/useHierarchyDataProcessing', () => ({
  useHierarchyDataProcessing: (opts: any) => ({
    nodes: [],
    edges: [],
    onNodesChange: () => {},
    onEdgesChange: () => {},
    processedData: { nodes: [], edges: [] }
  }),
  calculateHierarchyCount: (h: any) => (h ? h.length : 0)
}));

import EntityStructurePanel from './components/structure/EntityStructurePanel';
import { Provider } from 'react-redux';
import { createStore } from 'redux';

const makeStore = (state: any) => createStore(() => state);

describe('EntityStructurePanel combined test', () => {
  test('renders drawer and renderer when open', () => {
    const onClose = jest.fn();
    const store = makeStore({ entities: { hierarchy: [{ id: 1 }], hierarchyLoading: false } });
    const { getByTestId } = render(
      <Provider store={store}>
        <EntityStructurePanel open={true} onClose={onClose} />
      </Provider>
    );
    // FormHeader should render
    expect(getByTestId('form-header')).toBeTruthy();
    // Hierarchy renderer should be present (accept either explicit mock id or generic test-lazy-component)
    const found = document.querySelector('[data-testid="hierarchy-renderer-entity"]') || document.querySelector('[data-testid="test-lazy-component"]');
    expect(found).toBeTruthy();
  });
});

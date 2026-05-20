import React from 'react';

const MockHierarchyFlowRenderer = (props: any) => {
  React.useEffect(() => {
    if (props && typeof props.onInitialFitComplete === 'function') {
      props.onInitialFitComplete();
    }
    // do not forward unknown props to DOM to avoid React warnings in tests
  }, []);

  return (
    <div data-testid="hierarchy-renderer">
      <div data-testid="nodes-count">{(props.nodes || []).length}</div>
      <div data-testid="edges-count">{(props.edges || []).length}</div>
      <div data-testid="hierarchy-count">{(props.hierarchy || []).length}</div>
      <div data-testid="hierarchy-loading">{String(!!props.hierarchyLoading)}</div>
    </div>
  );
};

export default MockHierarchyFlowRenderer;

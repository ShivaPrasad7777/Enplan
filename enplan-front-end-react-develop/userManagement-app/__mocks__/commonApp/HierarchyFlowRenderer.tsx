import React from 'react';

const HierarchyFlowRenderer = (props: any) => {
  return (
    <div data-testid="hierarchy-flow-renderer">
      <div data-testid="nodes-count">{props.nodes?.length || 0}</div>
      <div data-testid="edges-count">{props.edges?.length || 0}</div>
      <div data-testid="hierarchy-count">{props.hierarchy?.length || 0}</div>
      <div data-testid="hierarchy-loading">{props.hierarchyLoading ? 'true' : 'false'}</div>
      <div data-testid="zoom-index">{props.zoomIndex}</div>
      <div data-testid="is-initial-load">{props.isInitialLoad ? 'true' : 'false'}</div>
    </div>
  );
};

export default HierarchyFlowRenderer;


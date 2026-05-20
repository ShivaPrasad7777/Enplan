// ProcessGroupBoxCellRendererFactories.tsx - Factory functions for cell renderers
import React from 'react';
import { PropertyCellRenderer, ValueCellRenderer, ActionsCellRenderer } from './ProcessGroupBoxCellRenderers';

/**
 * Create property cell renderer
 */
export const createPropertyCellRenderer = () => (params: any) => (
  <PropertyCellRenderer value={params.value} />
);

/**
 * Create value cell renderer
 */
export const createValueCellRenderer = (
  onValueClick: (e: React.MouseEvent, propertyName: string, value: string) => void
) => (params: any) => (
  <ValueCellRenderer
    value={params.value}
    propertyName={params.data.propertyName}
    onValueClick={onValueClick}
  />
);

/**
 * Create actions cell renderer
 */
export const createActionsCellRenderer = (
  onEditClick: (e: React.MouseEvent, propertyName: string, value: string) => void,
  onDeleteClick: (e: React.MouseEvent, propertyName: string) => void
) => (params: any) => (
  <ActionsCellRenderer
    propertyName={params.data.propertyName}
    value={params.data.value}
    onEditClick={onEditClick}
    onDeleteClick={onDeleteClick}
  />
);


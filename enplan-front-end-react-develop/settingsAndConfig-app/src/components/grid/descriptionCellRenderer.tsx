import React from 'react';
// @ts-ignore - Module federation import used elsewhere in this project
import { highlightSearchTerm } from 'commonApp/searchUtils';

export function createDescriptionCellRenderer(searchTerm: string, styleOverrides?: React.CSSProperties) {
  const baseStyle: React.CSSProperties = {
    whiteSpace: 'normal',
    wordWrap: 'break-word',
    lineHeight: '1.4',
    padding: '4px 0',
    color: '#5B6061',
    fontSize: '10px',
    fontWeight: 400,
  };

  const style = { ...baseStyle, ...(styleOverrides || {}) } as React.CSSProperties;

  return (params: any) => {
    const value = params.value ?? '';
    if (!value) return '';

    const highlightedContent = searchTerm ? highlightSearchTerm(value, searchTerm) : value;

    return (
      <div style={style}>
        {highlightedContent}
      </div>
    );
  };
}

export default createDescriptionCellRenderer;

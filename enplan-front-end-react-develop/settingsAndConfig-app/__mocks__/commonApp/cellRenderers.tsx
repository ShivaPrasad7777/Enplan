import React from 'react';

export const ConditionalTooltipText = ({ text, maxChars = 50 }: any) => {
  if (!text) return <span />;
  if (text.length <= maxChars) return <span>{text}</span>;
  return <span title={text}>{text.substring(0, maxChars)}...</span>;
};

export const createHighlightedCellRenderer = (searchTerm?: string, maxChars?: number) => {
  return (params: any) => {
    const value = params?.value ?? '';
    return <ConditionalTooltipText text={value} maxChars={maxChars} />;
  };
};

export default {
  ConditionalTooltipText,
  createHighlightedCellRenderer,
};

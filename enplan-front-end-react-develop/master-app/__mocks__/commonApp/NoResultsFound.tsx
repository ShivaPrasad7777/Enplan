import React from 'react';
export default function NoResultsFound({ message }: any) {
  return <div data-testid="no-results">{message}</div>;
}

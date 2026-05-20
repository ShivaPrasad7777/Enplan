import React from 'react';

export default function SkeletonList(props: any) {
  return <div data-testid="skeleton-mock">{JSON.stringify(props)}</div>;
}

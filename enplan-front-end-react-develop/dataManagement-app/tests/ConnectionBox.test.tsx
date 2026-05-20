import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConnectionBox from '../src/components/ConnectionBox/ConnectionBox';

describe('ConnectionBox', () => {
  test('renders relationship and queued text', () => {
    render(
      <ConnectionBox
        sourcePosition={{ x: 100, y: 100 }}
        targetPosition={{ x: 200, y: 200 }}
        relationship="success"
        queued="5 (1 KB)"
      />
    );

    expect(screen.getByText(/Name/i)).toBeInTheDocument();
    expect(screen.getByText(/success/i)).toBeInTheDocument();
    expect(screen.getByText(/Queued/i)).toBeInTheDocument();
    expect(screen.getByText(/5 \(1 KB\)/i)).toBeInTheDocument();
  });
});

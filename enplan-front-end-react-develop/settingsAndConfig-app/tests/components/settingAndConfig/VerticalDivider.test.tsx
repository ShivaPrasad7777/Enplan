import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock MUI Box so we can inspect the sx prop passed through
jest.mock('@mui/material', () => ({
  Box: (props: any) => (
    <div data-testid="mui-box" data-sx={JSON.stringify(props.sx)}>{props.children}</div>
  ),
}));

// Import component under test after mocks
import VerticalDivider from '../../../src/components/settingsAndConfig/VerticalDivider';

afterEach(() => {
  cleanup();
  jest.resetAllMocks();
});

describe('VerticalDivider', () => {
  test('renders a Box with expected sx values', () => {
    render(<VerticalDivider />);

    const box = screen.getByTestId('mui-box');
    expect(box).toBeInTheDocument();

    const sxAttr = box.getAttribute('data-sx');
    expect(sxAttr).not.toBeNull();

    const sx = JSON.parse(sxAttr as string);
    // Ensure the exact style object is passed through
    expect(sx).toEqual({ width: '1px', height: '16px', backgroundColor: '#e0e0e0' });
  });

  test('renders no children (self-closing divider)', () => {
    render(<VerticalDivider />);

    const box = screen.getByTestId('mui-box');
    // VerticalDivider does not render children inside the Box
    expect(box).toBeEmptyDOMElement();
  });

  test('sx values are strings and contain expected keys', () => {
    render(<VerticalDivider />);

    const box = screen.getByTestId('mui-box');
    const sx = JSON.parse(box.getAttribute('data-sx') as string);

    // Key presence
    expect(Object.keys(sx).sort()).toEqual(['backgroundColor', 'height', 'width'].sort());

    // Types and value formats
    expect(typeof sx.width).toBe('string');
    expect(typeof sx.height).toBe('string');
    expect(typeof sx.backgroundColor).toBe('string');

    expect(sx.width).toMatch(/^[0-9]+px$/);
    expect(sx.height).toMatch(/^[0-9]+px$/);
    expect(sx.backgroundColor).toMatch(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
  });
});

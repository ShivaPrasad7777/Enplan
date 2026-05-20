import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Polyfill observers that may not exist in the JSDOM environment
class FakeResizeObserver {
  observe = jest.fn();
  disconnect = jest.fn();
}

class FakeMutationObserver {
  callback: MutationCallback;
  constructor(cb: MutationCallback) {
    this.callback = cb;
  }
  observe() {}
  disconnect() {}
}

// Ensure globals exist for the component's runtime checks
// @ts-ignore
global.ResizeObserver = global.ResizeObserver || FakeResizeObserver;
// @ts-ignore
global.MutationObserver = global.MutationObserver || FakeMutationObserver;

// Mock MUI Box so we can inspect the sx prop passed through
jest.mock('@mui/material', () => ({
  Box: (props: any) => (
    <div data-testid="mui-box" data-sx={JSON.stringify(props.sx)}>{props.children}</div>
  ),
}));

// Mock FieldWithHelpIcon to assert it receives tooltipText and children
jest.mock('../../../src/components/settingsAndConfig/FieldWithHelpIcon', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="field-with-help" data-tooltip={props.tooltipText}>
      <span data-testid="inner-children">{props.children}</span>
    </div>
  ),
}));

// Import the component under test after mocks
import FormFieldWrapper from '../../../src/components/settingsAndConfig/FormFieldWrapper';

afterEach(() => {
  cleanup();
  jest.resetAllMocks();
});

describe('FormFieldWrapper', () => {
  test('renders children inside FieldWithHelpIcon and passes custom tooltipText', () => {
    render(
      <FormFieldWrapper tooltipText="My tooltip" sx={{ padding: 2 }}>
        <div data-testid="child-el">Child</div>
      </FormFieldWrapper>
    );

    const box = screen.getByTestId('mui-box');
    expect(box).toBeInTheDocument();
    // sx prop should be passed through as provided
    expect(box).toHaveAttribute('data-sx', JSON.stringify({ padding: 2 }));

    const field = screen.getByTestId('field-with-help');
    expect(field).toBeInTheDocument();
    expect(field).toHaveAttribute('data-tooltip', 'My tooltip');

    const child = screen.getByTestId('child-el');
    expect(child).toBeInTheDocument();
    // Ensure children are rendered inside the mocked FieldWithHelpIcon wrapper
    const inner = screen.getByTestId('inner-children');
    expect(inner).toContainElement(child);
  });

  test('uses default sx when none provided and default tooltipText is empty string', () => {
    render(
      <FormFieldWrapper>
        <span>no-prop-child</span>
      </FormFieldWrapper>
    );

    const box = screen.getByTestId('mui-box');
    expect(box).toBeInTheDocument();

    // The component uses ssoConfigurationStyles.formField as default; ensure sx is present (not null)
    const sxAttr = box.getAttribute('data-sx');
    expect(sxAttr).not.toBeNull();

    const field = screen.getByTestId('field-with-help');
    expect(field).toHaveAttribute('data-tooltip', '');
  });

  test('handles null children gracefully', () => {
    render(<FormFieldWrapper tooltipText="t1">{null}</FormFieldWrapper>);

    const field = screen.getByTestId('field-with-help');
    expect(field).toBeInTheDocument();
    expect(field).toHaveAttribute('data-tooltip', 't1');
    // inner-children should exist but be empty
    const inner = screen.getByTestId('inner-children');
    expect(inner).toBeEmptyDOMElement();
  });
});

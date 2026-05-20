import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import IconWithTooltip from '../../../src/components/shared/IconWithTooltip';

jest.mock('../../../src/components/common/DarkTooltip', () => {
  return {
    __esModule: true,
    default: ({ title, description, placement, enterDelay, leaveDelay, children }: any) => (
      <div
        data-testid="tooltip"
        data-title={typeof title === 'string' ? title : ''}
        data-desc={typeof description === 'string' ? description : ''}
        data-placement={placement}
        data-enter={enterDelay}
        data-leave={leaveDelay}
      >
        {children}
      </div>
    ),
  };
});

jest.mock('@carbon/icons-react', () => {
  return {
    __esModule: true,
    InformationFilled: (props: any) => <svg data-testid="info-icon" {...props} />,
  };
});

describe('IconWithTooltip', () => {
  test('renders default icon and forwards title/description to DarkTooltip', () => {
    render(<IconWithTooltip title="My Title" description="My Description" />);

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip).toHaveAttribute('data-title', 'My Title');
    expect(tooltip).toHaveAttribute('data-desc', 'My Description');

    const icon = screen.getByTestId('info-icon');
    expect(icon).toHaveAttribute('aria-label', 'info');
    // default pointerEvents should be applied when no style provided
    expect(icon).toHaveStyle('pointer-events: auto');
  });

  test('clones provided icon, merges styles and applies ariaLabel', () => {
    // Pass a DOM element so cloned props (aria-label, style) are applied to the
    // actual rendered element. Functional components may not forward props.
    const customEl = <span data-testid="custom" style={{ color: 'red' }}>X</span>;

    render(<IconWithTooltip title="t" icon={customEl} ariaLabel="custom-info" />);

    const icon = screen.getByTestId('custom');
    expect(icon).toHaveAttribute('aria-label', 'custom-info');
    // merged pointerEvents should be present when caller doesn't set it
    expect(icon).toHaveStyle('pointer-events: auto');
    expect(icon).toHaveStyle('color: red');
  });

  test('preserves provided pointerEvents style when set on icon', () => {
    const customEl = <span data-testid="with-pointer" style={{ pointerEvents: 'none', color: 'blue' }}>Y</span>;

    render(<IconWithTooltip title="t" icon={customEl} />);

    const icon = screen.getByTestId('with-pointer');
    expect(icon).toHaveStyle('pointer-events: none');
    expect(icon).toHaveStyle('color: blue');
  });

  test('merges when style is an empty object', () => {
    const customEl = <span data-testid="empty-style" style={{}}>E</span>;

    render(<IconWithTooltip title="t" icon={customEl} />);

    const icon = screen.getByTestId('empty-style');
    expect(icon).toHaveStyle('pointer-events: auto');
  });

  test('treats empty-string pointerEvents as falsy and falls back to auto', () => {
    const customEl = <span data-testid="empty-pe" style={{ pointerEvents: '' }}>Z</span>;

    render(<IconWithTooltip title="t" icon={customEl} />);

    const icon = screen.getByTestId('empty-pe');
    expect(icon).toHaveStyle('pointer-events: auto');
  });

  test('handles explicit null style', () => {
    const customEl = <span data-testid="null-style" style={null as any}>N</span>;

    render(<IconWithTooltip title="t" icon={customEl} />);

    const icon = screen.getByTestId('null-style');
    expect(icon).toHaveStyle('pointer-events: auto');
  });

  test('handles explicit undefined style', () => {
    const customEl = <span data-testid="undef-style" style={undefined as any}>U</span>;

    render(<IconWithTooltip title="t" icon={customEl} />);

    const icon = screen.getByTestId('undef-style');
    expect(icon).toHaveStyle('pointer-events: auto');
  });

  test('re-imported component uses default icon with provided style (covers default-icon style branch)', () => {
    jest.resetModules();

    jest.doMock('../../../src/components/common/DarkTooltip', () => {
      return {
        __esModule: true,
        default: ({ title, description, placement, enterDelay, leaveDelay, children }: any) => (
          <div data-testid="tooltip2" data-title={typeof title === 'string' ? title : ''} data-desc={typeof description === 'string' ? description : ''} data-placement={placement} data-enter={enterDelay} data-leave={leaveDelay}>
            {children}
          </div>
        ),
      };
    });

    jest.doMock('@carbon/icons-react', () => {
      return {
        __esModule: true,
        InformationFilled: (props: any) => <svg data-testid="info-icon-2" style={{ pointerEvents: 'none', color: 'purple' }} {...props} />,
      };
    });

    // import after mocks
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const IconWithTooltip2 = require('../../../src/components/shared/IconWithTooltip').default;

    const { render: render2, screen: screen2 } = require('@testing-library/react');

    render2(<IconWithTooltip2 title="reimported" />);

    const icon = screen2.getByTestId('info-icon-2');
    expect(icon).toHaveStyle('pointer-events: none');
    expect(icon).toHaveStyle('color: purple');
  });

  test('forwards placement and enter/leave delays to DarkTooltip', () => {
    render(<IconWithTooltip title="t" placement="left" enterDelay={100} leaveDelay={200} />);

    const tooltip = screen.getByTestId('tooltip');
    expect(tooltip).toHaveAttribute('data-placement', 'left');
    expect(tooltip).toHaveAttribute('data-enter', '100');
    expect(tooltip).toHaveAttribute('data-leave', '200');
  });
});

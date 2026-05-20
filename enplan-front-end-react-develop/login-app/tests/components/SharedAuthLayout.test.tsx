import React from 'react';
import { render, screen } from '@testing-library/react';
import SharedAuthLayout from '../../src/components/SharedAuthLayout';

describe('SharedAuthLayout', () => {
  const Icon = () => <svg data-testid="test-icon"><path /></svg>;

  it('renders title and default ENPLLogo', () => {
    render(<SharedAuthLayout icon={<Icon />} title="Page Title" />);

    // Title is always rendered
    expect(screen.getByText('Page Title')).toBeInTheDocument();

    // Mocked ENPLLogo exposes an image with data-testid="enpl-logo"
    const logo = screen.getByTestId('enpl-logo');
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute('alt', 'ENPL logo');
  });

  it('renders provided icon inside the layout', () => {
    render(<SharedAuthLayout icon={<Icon />} title="T" />);
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('renders subtitle when provided as a string with newline (pre-line)', () => {
    const subtitle = 'Line1\nLine2';
    const { container } = render(<SharedAuthLayout icon={<Icon />} title="T" subtitle={subtitle} />);
    // Subtitle is rendered inside a <p> (Typography) element; check its textContent preserves newline
    const p = container.querySelector('p');
    expect(p).toBeTruthy();
    expect(p!.textContent).toBe('Line1\nLine2');
  });

  it('does not render subtitle when it is an empty string', () => {
    const { container } = render(<SharedAuthLayout icon={<Icon />} title="T" subtitle={''} />);
    // Ensure there is no <p> element with empty textContent
    const ps = Array.from(container.querySelectorAll('p'));
    const hasEmpty = ps.some((el) => el.textContent === '');
    expect(hasEmpty).toBe(false);
  });

  it('renders subtitle when passed a React node (including number 0)', () => {
    render(<SharedAuthLayout icon={<Icon />} title="T" subtitle={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('renders children inside the actions container', () => {
    render(
      <SharedAuthLayout icon={<Icon />} title="T">
        <button>Action</button>
      </SharedAuthLayout>
    );
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('renders GlobalStyles (style tags are injected)', () => {
    const className = 'custom-icon-class-xyz';
    render(<SharedAuthLayout icon={<svg className={className} />} title="T" iconClassName={className} />);

    // MUI GlobalStyles injects style tags; assert at least one style tag exists
    const styles = document.head.querySelectorAll('style');
    expect(styles.length).toBeGreaterThanOrEqual(1);
  });

  it('renders GlobalStyles with default iconClassName when not provided', () => {
    render(<SharedAuthLayout icon={<svg className="enp-fingerprint-icon" />} title="T" />);
    const styles = document.head.querySelectorAll('style');
    expect(styles.length).toBeGreaterThanOrEqual(1);
  });
});

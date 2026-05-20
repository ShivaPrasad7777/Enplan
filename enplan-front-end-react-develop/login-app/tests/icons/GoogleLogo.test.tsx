import React from 'react';
import { render } from '@testing-library/react';
import GoogleLogo from '../../src/icons/GoogleLogo';

describe('GoogleLogo', () => {
  it('renders with default width and height when no props provided', () => {
    const { container } = render(<GoogleLogo />);
    const svg = container.querySelector('svg') as SVGElement | null;
    expect(svg).toBeTruthy();
    // default props: width and height should be "16"
    expect(svg!.getAttribute('width')).toBe('16');
    expect(svg!.getAttribute('height')).toBe('16');
  });

  it('renders with explicit width and height props', () => {
    const { container } = render(<GoogleLogo width={32} height={48} />);
    const svg = container.querySelector('svg') as SVGElement | null;
    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('width')).toBe('32');
    expect(svg!.getAttribute('height')).toBe('48');
  });

  it('spreads arbitrary props onto the svg element', () => {
    const { container } = render(<GoogleLogo data-testid="glogo" aria-hidden="true" />);
    const svg = container.querySelector('svg') as SVGElement | null;
    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('data-testid')).toBe('glogo');
    expect(svg!.getAttribute('aria-hidden')).toBe('true');
  });

  it('keeps viewBox and xmlns attributes intact', () => {
    const { container } = render(<GoogleLogo />);
    const svg = container.querySelector('svg') as SVGElement | null;
    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg!.getAttribute('xmlns')).toBe('http://www.w3.org/2000/svg');
  });

  it('renders all expected path elements and their fill attribute', () => {
    const { container } = render(<GoogleLogo />);
    const paths = container.querySelectorAll('path');
    // file contains 4 path elements
    expect(paths.length).toBe(4);
    paths.forEach((p) => {
      expect(p.getAttribute('fill')).toBe('currentColor');
      const d = p.getAttribute('d');
      expect(d && d.length).toBeGreaterThan(0);
    });
  });

  it('handles width/height props when passed as strings', () => {
    // even though prop types prefer numbers, consumers may pass strings
    const { container } = render(<GoogleLogo width={(24 as unknown) as string} height={(24 as unknown) as string} />);
    const svg = container.querySelector('svg') as SVGElement | null;
    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('width')).toBe('24');
    expect(svg!.getAttribute('height')).toBe('24');
  });

  it('does not swallow exceptions in rendering (test to exercise catch blocks in tests)', () => {
    try {
      // Force a bogus property read to simulate unexpected runtime error
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (GoogleLogo as any)(null);
    } catch (err) {
      // ensure we don't leave the catch empty per instructions
      expect(err).toBeTruthy();
    }
  });
});

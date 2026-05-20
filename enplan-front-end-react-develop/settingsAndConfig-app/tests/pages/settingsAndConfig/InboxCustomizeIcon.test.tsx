import React from 'react';
import { render } from '@testing-library/react';

// Use actual module (not mocked) to exercise the component code paths
const { default: InboxCustomizeIcon } = jest.requireActual('../../../src/components/settingsAndConfig/InboxCustomizeIcon');

describe('InboxCustomizeIcon component', () => {
  it('renders with default props and has accessible svg', () => {
    const { container } = render(<InboxCustomizeIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('width')).toBe('18');
    expect(svg!.getAttribute('height')).toBe('18');
    const path = container.querySelector('path');
    expect(path).toBeTruthy();
    expect(path!.getAttribute('fill')).toBe('#D0F0FF');
  });

  it('accepts custom numeric size and color', () => {
    const { container } = render(<InboxCustomizeIcon size={40} color="#abcdef" />);
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    expect(svg!.getAttribute('width')).toBe('40');
    expect(svg!.getAttribute('height')).toBe('40');
    const path = container.querySelector('path');
    expect(path!.getAttribute('fill')).toBe('#abcdef');
  });

  it('handles size 0 and empty color string', () => {
    const { container } = render(<InboxCustomizeIcon size={0} color={''} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeTruthy();
    // width/height as provided (0) should still be set as attributes
    expect(svg!.getAttribute('width')).toBe('0');
    expect(svg!.getAttribute('height')).toBe('0');
    const path = container.querySelector('path');
    // empty string color should be reflected on the path fill attribute
    expect(path!.getAttribute('fill')).toBe('');
  });

  it('handles null and undefined color via prop casting', () => {
    // @ts-expect-error intentional: test behavior when null passed
    const { container: c1 } = render(<InboxCustomizeIcon color={null} />);
    const path1 = c1.querySelector('path');
    // React will set attribute to "null" (string) if null is passed to attribute
    expect(path1).toBeTruthy();

    // @ts-expect-error intentional: test undefined
    const { container: c2 } = render(<InboxCustomizeIcon color={undefined} />);
    const path2 = c2.querySelector('path');
    // undefined falls back to default prop, so should be default color
    expect(path2!.getAttribute('fill')).toBe('#D0F0FF');
  });

  it('accepts numeric-like string size when cast via any', () => {
    // simulate consumer passing a string by casting to any
    const { container } = render(<InboxCustomizeIcon size={("24" as any)} />);
    const svg = container.querySelector('svg');
    // The prop is passed through - attribute will be stringified
    expect(svg!.getAttribute('width')).toBe('24');
    expect(svg!.getAttribute('height')).toBe('24');
  });
});

export { };

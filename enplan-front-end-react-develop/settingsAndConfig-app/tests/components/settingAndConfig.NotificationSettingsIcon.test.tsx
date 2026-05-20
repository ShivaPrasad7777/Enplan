import React from 'react';
import { render } from '@testing-library/react';

import NotificationSettingsIcon from '../../src/components/settingsAndConfig/NotificationSettingsIcon';

describe('NotificationSettingsIcon', () => {
  test('renders default size and color when no props provided', () => {
    const { container } = render(<NotificationSettingsIcon />);
    const svg = container.querySelector('svg') as SVGElement;
    expect(svg).toBeTruthy();
    // default size (number) should map to width/height attributes
    expect(svg.getAttribute('width')).toBe('18');
    expect(svg.getAttribute('height')).toBe('18');
    // accessibility attrs
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');

    const paths = Array.from(container.querySelectorAll('path')) as SVGPathElement[];
    expect(paths.length).toBe(3);

    // default color should be applied to all paths
    paths.forEach((p) => expect(p.getAttribute('fill')).toBe('#D0F0FF'));

    // opacity checks for specific paths (covers JSX attribute values)
    expect(paths[0].getAttribute('opacity')).toBe('0.14');
    expect(paths[1].getAttribute('opacity')).toBeNull();
    expect(paths[2].getAttribute('opacity')).toBe('0.9');
  });

  test('applies provided size and color props correctly', () => {
    const { container } = render(<NotificationSettingsIcon size={24} color="#000000" />);
    const svg = container.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('width')).toBe('24');
    expect(svg.getAttribute('height')).toBe('24');

    const paths = Array.from(container.querySelectorAll('path')) as SVGPathElement[];
    expect(paths.every((p) => p.getAttribute('fill') === '#000000')).toBe(true);
  });

  test('handles edge case size values (zero and fractional)', () => {
    const { container: c1 } = render(<NotificationSettingsIcon size={0} color="#123" />);
    const svg1 = c1.querySelector('svg') as SVGElement;
    expect(svg1.getAttribute('width')).toBe('0');
    expect(svg1.getAttribute('height')).toBe('0');

    const { container: c2 } = render(<NotificationSettingsIcon size={12.5} color="#abc" />);
    const svg2 = c2.querySelector('svg') as SVGElement;
    // the numeric prop should be stringified in attributes
    expect(svg2.getAttribute('width')).toBe('12.5');
    expect(svg2.getAttribute('height')).toBe('12.5');
  });

  test('accepts empty/blank color and uses explicit value', () => {
    const { container } = render(<NotificationSettingsIcon color="" />);
    const paths = Array.from(container.querySelectorAll('path')) as SVGPathElement[];
    // when color is an empty string the fill attribute should be present and empty
    paths.forEach((p) => expect(p.getAttribute('fill')).toBe(''));
  });
});

import React from 'react';
import { render, screen } from '@testing-library/react';
import ReactDOMServer from 'react-dom/server';

// Mock MasterGroupPage to avoid pulling in heavy real implementation
jest.mock('../../src/pages/master/MasterGroupPage', () => ({
  __esModule: true,
  default: (props: any) => (
    <div>
      <h5>{`Mocked ${props.groupName} Master`}</h5>
      <p>{`Manage ${props.groupName.toLowerCase()} masters here.`}</p>
    </div>
  ),
}));

import MerchandisePage from '../../src/pages/master/MerchandisePage';

describe('MerchandisePage', () => {
  test('renders heading and description (mocked)', () => {
    render(<MerchandisePage />);

    const heading = screen.getByText('Mocked Merchandise Master');
    const description = screen.getByText('Manage merchandise masters here.');

    expect(heading).toBeInTheDocument();
    expect(description).toBeInTheDocument();

    // Ensure heading renders as an h5
    expect(heading.tagName).toBe('H5');
  });

  test('is server-side renderable (mocked)', () => {
    const html = ReactDOMServer.renderToString(<MerchandisePage />);
    expect(html).toContain('Mocked Merchandise Master');
    expect(html).toContain('Manage merchandise masters here.');
  });

  test('contains two elements with expected texts (mocked)', () => {
    const { container } = render(<MerchandisePage />);

    const candidates = Array.from(
      container.querySelectorAll('h1,h2,h3,h4,h5,p,span,div')
    );

    const found = candidates.filter((el) =>
      el.textContent && /Mocked Merchandise Master|Manage merchandise masters here\./.test(el.textContent)
    );

    expect(found.length).toBeGreaterThanOrEqual(2);
  });
});

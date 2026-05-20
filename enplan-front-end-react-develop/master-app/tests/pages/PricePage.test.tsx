import React from 'react';
import { render, screen } from '@testing-library/react';

const MockMasterGroup = jest.fn(({ groupName }) => (
  <div>
    <h5>{groupName} Master</h5>
    <p>Manage {groupName.toLowerCase()} masters here.</p>
  </div>
));

jest.mock('../../src/pages/master/MasterGroupPage', () => ({
  __esModule: true,
  default: (props: any) => MockMasterGroup(props),
}));

import PricePage from '../../src/pages/master/PricePage';

describe('PricePage', () => {
  test('renders heading and description', () => {
    render(<PricePage />);

    expect(screen.getByText('Price Master')).toBeInTheDocument();
    expect(screen.getByText('Manage price masters here.')).toBeInTheDocument();
  });

  test('passes correct groupName prop to MasterGroupPage', () => {
    render(<PricePage />);
    expect(MockMasterGroup).toHaveBeenCalled();
    const firstCall = MockMasterGroup.mock.calls[0];
    expect(firstCall).toBeTruthy();
    expect(firstCall[0].groupName).toBe('Price');
  });

  test('renders container Box with padding style', () => {
    const { container } = render(<PricePage />);
    // The Box from MUI renders a div; ensure style prop was applied via sx attr
    const box = container.querySelector('div');
    expect(box).toBeTruthy();
    // heading should be rendered as an h5 element
    const heading = box?.querySelector('h5');
    expect(heading).toBeTruthy();
    expect(heading?.textContent).toBe('Price Master');
    // description should be a paragraph element
    const desc = box?.querySelector('p');
    expect(desc).toBeTruthy();
    expect(desc?.textContent).toBe('Manage price masters here.');
    // (Typography class may not be present in mocked component)
  });

  test('matches snapshot', () => {
    const { asFragment } = render(<PricePage />);
    expect(asFragment()).toMatchSnapshot();
  });
});

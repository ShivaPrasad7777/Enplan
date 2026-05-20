import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import { ProcessGroupBoxTabButton } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxTabButton';

describe('ProcessGroupBoxTabButton', () => {
  it('renders label and active class when active', () => {
    const onTabChange = jest.fn();
    const { getByRole } = render(
      <ProcessGroupBoxTabButton label="Tab1" value={1} activeValue={1} onTabChange={onTabChange} ariaLabel="tab-1" />
    );

    const btn = getByRole('button', { name: 'tab-1' });
    expect(btn).toHaveClass('panel-tab-button');
    expect(btn.classList.contains('active')).toBe(true);
    expect(btn.textContent).toContain('Tab1');
  });

  it('calls onTabChange on click and on Enter/Space keydown', () => {
    const onTabChange = jest.fn();
    const { getByRole } = render(
      <ProcessGroupBoxTabButton label="Tab2" value={2} activeValue={1} onTabChange={onTabChange} ariaLabel="tab-2" />
    );

    const btn = getByRole('button', { name: 'tab-2' });

    fireEvent.click(btn);
    expect(onTabChange).toHaveBeenCalledTimes(1);
    expect(onTabChange.mock.calls[0][1]).toBe(2);

    // Enter key
    fireEvent.keyDown(btn, { key: 'Enter' });
    expect(onTabChange).toHaveBeenCalledTimes(2);

    // Space key
    fireEvent.keyDown(btn, { key: ' ' });
    expect(onTabChange).toHaveBeenCalledTimes(3);
  });
});

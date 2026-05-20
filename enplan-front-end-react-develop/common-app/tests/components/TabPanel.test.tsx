import React from 'react';
import { render, screen } from '@testing-library/react';
import TabPanel from '../../../common-app/src/components/TabPanel';

describe('TabPanel component', () => {
  test('renders children and attributes when active (custom id/label and extra props)', () => {
    const { container } = render(
      <TabPanel value={1} index={1} idBase="my-tabpanel" labelBase="my-tab" data-qa="panel">
        <div>ActiveChild</div>
      </TabPanel>
    );

    const panel = container.querySelector('[role="tabpanel"]') as HTMLElement;
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('id')).toBe('my-tabpanel-1');
    expect(panel.getAttribute('aria-labelledby')).toBe('my-tab-1');
    // hidden should be false when active
    expect(panel.hidden).toBe(false);
    // prop spreading preserved
    expect(panel.getAttribute('data-qa')).toBe('panel');

    // root style should not be 'none'
    expect(panel.style.display).not.toBe('none');

    // inner Box is the first child; ensure it contains the child content
    const box = panel.firstElementChild as HTMLElement;
    expect(box).toBeTruthy();
    expect(box.textContent).toContain('ActiveChild');
  });

  test('hides but keeps children mounted when inactive (default id/label)', () => {
    const { container } = render(
      <TabPanel value={0} index={1}>
        <span>HiddenChild</span>
      </TabPanel>
    );

    const panel = container.querySelector('[role="tabpanel"]') as HTMLElement;
    expect(panel).toBeTruthy();
    // default id/label bases
    expect(panel.getAttribute('id')).toBe('tabpanel-1');
    expect(panel.getAttribute('aria-labelledby')).toBe('tab-1');

    // hidden should be true when inactive
    expect(panel.hidden).toBe(true);

    // root style should be display none
    expect(panel.style.display).toBe('none');

    const box = panel.firstElementChild as HTMLElement;
    expect(box).toBeTruthy();
    // children remain mounted even when hidden
    expect(box.textContent).toContain('HiddenChild');
  });

  test('does not crash when children are undefined and toggles active state', () => {
    const { container: c1 } = render(<TabPanel value={2} index={2} />);
    const panel1 = c1.querySelector('[role="tabpanel"]') as HTMLElement;
    expect(panel1).toBeTruthy();
    expect(panel1.hidden).toBe(false);

    const { container: c2 } = render(<TabPanel value={3} index={4} />);
    const panel2 = c2.querySelector('[role="tabpanel"]') as HTMLElement;
    expect(panel2).toBeTruthy();
    expect(panel2.hidden).toBe(true);
  });
});

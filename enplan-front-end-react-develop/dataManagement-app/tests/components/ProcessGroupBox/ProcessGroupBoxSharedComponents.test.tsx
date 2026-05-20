import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  TOOLTIP_ICON_BUTTON_SX,
  FIELD_LABEL_STYLE,
  SECONDARY_BUTTON_SX,
  PRIMARY_BUTTON_SX,
  ICON_BUTTON_SX,
  TooltipIconButton,
  FieldLabelWithTooltip,
  useWrappedSetter
} from '../../../../dataManagement-app/src/components/ProcessGroupBox/ProcessGroupBoxSharedComponents';

// Mock the lazy-loaded IconWithTooltip so Suspense resolves synchronously
jest.mock('commonApp/IconWithTooltip', () => ({
  __esModule: true,
  default: ({ title, icon }: any) => (
    <div data-testid="mock-icon-with-tooltip" data-title={title}>{icon}</div>
  ),
}));

describe('ProcessGroupBoxSharedComponents', () => {
  it('exports the style objects with expected keys', () => {
    expect(TOOLTIP_ICON_BUTTON_SX).toBeDefined();
    expect(TOOLTIP_ICON_BUTTON_SX.display).toBe('flex');
    expect(TOOLTIP_ICON_BUTTON_SX['& svg']).toBeDefined();

    expect(FIELD_LABEL_STYLE).toBeDefined();
    expect(FIELD_LABEL_STYLE.fontSize).toBeDefined();

    expect(SECONDARY_BUTTON_SX).toBeDefined();
    expect(PRIMARY_BUTTON_SX).toBeDefined();
    expect(ICON_BUTTON_SX).toBeDefined();
  });

  it('renders TooltipIconButton and passes title to IconWithTooltip', async () => {
    render(<TooltipIconButton title="tip-title" />);

    const icon = await screen.findByTestId('mock-icon-with-tooltip');
    expect(icon).toBeInTheDocument();
    expect(icon.getAttribute('data-title')).toBe('tip-title');
  });

  it('renders FieldLabelWithTooltip with label and tooltip', async () => {
    render(<FieldLabelWithTooltip htmlFor="f1" label="My Label" tooltipTitle="help" />);

    expect(screen.getByText('My Label')).toBeInTheDocument();
    const icon = await screen.findByTestId('mock-icon-with-tooltip');
    expect(icon).toBeInTheDocument();
    expect(icon.getAttribute('data-title')).toBe('help');
  });

  it('useWrappedSetter calls markUserHasEdited and the setter', () => {
    const setter = jest.fn();
    const markUser = jest.fn();

    // Create a small component to use the hook
    const Test: React.FC = () => {
      const wrapped = useWrappedSetter<string>('comp-1', setter, markUser);
      return <button onClick={() => wrapped('value-x')}>go</button>;
    };

    render(<Test />);
    const btn = screen.getByText('go');
    fireEvent.click(btn);

    expect(markUser).toHaveBeenCalledWith('comp-1');
    expect(setter).toHaveBeenCalledWith('value-x');
  });
});

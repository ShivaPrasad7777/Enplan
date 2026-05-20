import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock ButtonComposer to render provided buttons so tests can inspect them
jest.mock('commonApp/ButtonComposer', () => {
  return function MockButtonComposer({ buttons }: any) {
    return (
      <div>
        {Array.isArray(buttons) && buttons.map((b: any) => (
          <button
            key={b.id}
            data-testid={`composer-${b.id}`}
            onClick={() => { if (!b.disabled && b.onClick) b.onClick(); }}
            disabled={b.disabled}
            style={b.sx}
          >
            {b.icon}
            {b.text}
          </button>
        ))}
      </div>
    );
  };
});

jest.mock('@carbon/icons-react', () => ({
  View: ({ size, color }: any) => <div data-testid="view-icon">view</div>
}));

jest.mock('commonApp/iconUtils', () => ({
  getIconUrl: () => 'mock-default-tune.svg'
}));

import ActionCell from '../../../../src/pages/settingsAndConfig/shared/ActionCell';

describe('ActionCell', () => {
  it('renders view mode with View icon and text', () => {
    const onClick = jest.fn();
    render(<ActionCell isViewMode={true} onClick={onClick} />);

    const btn = screen.getByTestId('composer-configure');
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveTextContent('View');
    // should render the mocked View icon
    expect(screen.getByTestId('view-icon')).toBeInTheDocument();
  });

  it('renders configure mode with provided tuneIconUrl and handles image error', () => {
    const onClick = jest.fn();
    const tuneUrl = 'http://example.com/tune.png';
    render(<ActionCell isViewMode={false} onClick={onClick} tuneIconUrl={tuneUrl} />);

    const btn = screen.getByTestId('composer-configure');
    expect(btn).toBeInTheDocument();
    // image should be present with provided src and alt
    const img = screen.getByAltText('Tune') as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.src).toContain(tuneUrl);

    // simulate image load error -> style.display should be set to 'none'
    fireEvent.error(img);
    expect(img.style.display).toBe('none');
  });

  it('falls back to default icon from iconUtils when tuneIconUrl not provided', () => {
    const onClick = jest.fn();
    render(<ActionCell isViewMode={false} onClick={onClick} />);

    const img = screen.getByAltText('Tune') as HTMLImageElement;
    expect(img).toBeInTheDocument();
    expect(img.src).toContain('mock-default-tune.svg');
  });

  it('passes disabled and sx props through to composer button', () => {
    const onClick = jest.fn();
    render(<ActionCell isViewMode={false} onClick={onClick} disabled={true} buttonTitle="Cfg" />);

    const btn = screen.getByTestId('composer-configure');
    expect(btn).toBeDisabled();
    // sx override includes paddingLeft: '0px'
    expect(btn).toHaveStyle({ paddingLeft: '0px' });

    // clicking should not call the onClick when disabled
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
});

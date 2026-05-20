import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock ActionButton before importing the component to avoid moduleNameMapper
// resolution issues in the test environment and to inspect props passed through.
const mockActionButton = jest.fn((props) => {
  const { text, onClick, disabled, icon, sx, textSx } = props as any;
  return (
    <button
      type="button"
      aria-label={text}
      disabled={disabled}
      onClick={onClick}
      data-sx={JSON.stringify(sx)}
      data-textsx={JSON.stringify(textSx)}
    >
      {icon && <span data-testid="icon">{icon}</span>}
      {text}
    </button>
  );
});

// Jest's moduleNameMapper maps 'commonApp/ActionButton' to
// userManagement-app/__mocks__/commonApp/ActionButton.tsx — mock that path
// directly so Jest doesn't attempt to resolve a missing mapped file.
jest.mock(
  'D:\\ENplan2.0\\enplan-front-end-react\\userManagement-app\\__mocks__\\commonApp\\ActionButton.tsx',
  () => (props: any) => mockActionButton(props),
  { virtual: true }
);

// Mock the Events icon so rendering doesn't depend on the real icon package.
jest.mock('@carbon/icons-react', () => ({
  Events: (props: any) => <span data-testid="events-icon">E</span>,
}), { virtual: true });

import CreateTeamGroupButton from '../../../src/components/teamGroup/CreateTeamGroupButton';

describe('CreateTeamGroupButton', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render create button and icon', () => {
    render(<CreateTeamGroupButton onClick={mockOnClick} />);
    expect(screen.getByText('Create')).toBeInTheDocument();
    // icon from the mocked Events should be rendered inside the ActionButton
    expect(screen.getByTestId('events-icon')).toBeInTheDocument();
    // our ActionButton mock also renders a wrapper icon marker
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    render(<CreateTeamGroupButton onClick={mockOnClick} />);
    const button = screen.getByRole('button', { name: /create/i });
    fireEvent.click(button);
    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true and not call onClick', () => {
    render(<CreateTeamGroupButton onClick={mockOnClick} disabled={true} />);
    const button = screen.getByRole('button', { name: /create/i });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(mockOnClick).not.toHaveBeenCalled();
  });

  it('should not throw when onClick is undefined and clicking does nothing', () => {
    render(<CreateTeamGroupButton />);
    const button = screen.getByRole('button', { name: /create/i });
    expect(button).not.toBeDisabled();
    // clicking should not throw even though no handler passed
    expect(() => fireEvent.click(button)).not.toThrow();
  });

  it('passes expected sx and textSx props to ActionButton', () => {
    render(<CreateTeamGroupButton onClick={mockOnClick} />);
    expect(mockActionButton).toHaveBeenCalled();
    const calledWith = mockActionButton.mock.calls[0][0];
    expect(calledWith).toHaveProperty('sx');
    expect(calledWith.sx).toMatchObject({ width: '75px', height: '25px' });
    expect(calledWith).toHaveProperty('textSx');
    expect(calledWith.textSx).toMatchObject({ color: '#D0F0FF' });
  });
});


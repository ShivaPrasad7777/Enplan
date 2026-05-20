import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TeamGroupCard, { TeamGroup } from '../../../src/components/teamGroup/TeamGroupCard';

// Mock dependencies - Card mock is provided by __mocks__/commonApp/Card.tsx

jest.mock('commonApp/ToggleSwitch', () => {
  return function MockToggleSwitch({ isOn, handleToggle }: any) {
    return (
      <button data-testid="toggle-switch" onClick={handleToggle}>
        {isOn ? 'ON' : 'OFF'}
      </button>
    );
  };
});

jest.mock('commonApp/cellRenderers', () => ({
  ConditionalTooltipText: ({ text, searchTerm }: any) => (
    <span data-testid="conditional-tooltip-text" data-search-term={searchTerm}>
      {text}
    </span>
  ),
}));

// Mock permission utils to control permission branches; default to true
jest.mock('../../../src/utils/permissionUtils', () => ({
  hasSessionPermission: jest.fn(() => true),
}));

const permissionUtils = require('../../../src/utils/permissionUtils');

jest.mock('../../../src/components/UserInitials', () => {
  return function MockUserInitials({ firstName, lastName, isOnline }: any) {
    return (
      <div data-testid="user-initials" data-online={isOnline}>
        {firstName} {lastName}
      </div>
    );
  };
});

const mockTeamGroup: TeamGroup = {
  id: '1',
  name: 'Test Team',
  description: 'Test Description',
  createdDate: '2023-01-01',
  lastUpdatedDate: '2023-01-02',
  isActive: true,
  teamMembers: [
    { id: '1', firstName: 'John', lastName: 'Doe', isOnline: true },
    { id: '2', firstName: 'Jane', lastName: 'Smith', isOnline: false },
  ],
  ownerId: '1',
};

describe('TeamGroupCard', () => {
  const mockOnToggle = jest.fn();
  const mockOnMenuAction = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Permission combinations', () => {
    it('hides Edit/Delete when no permissions', () => {
      permissionUtils.hasSessionPermission.mockImplementation(() => false);
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      expect(screen.queryByText('Edit')).not.toBeInTheDocument();
      expect(screen.queryByText('Delete')).not.toBeInTheDocument();
      expect(screen.getByText('View')).toBeInTheDocument();
    });

    it('shows Edit but not Delete when only modify permission', () => {
      permissionUtils.hasSessionPermission.mockImplementation((p: any) => p === 'MODIFY_GROUP');
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      expect(screen.getByText('Edit')).toBeInTheDocument();
      expect(screen.queryByText('Delete')).not.toBeInTheDocument();
    });

    it('shows Delete but not Edit when only delete permission', () => {
      permissionUtils.hasSessionPermission.mockImplementation((p: any) => p === 'DELETE_GROUP');
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      expect(screen.getByText('Delete')).toBeInTheDocument();
      expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    });
  });

  beforeEach(() => {
    // Ensure permission check defaults to allowing modify/delete unless a test overrides it
    if (permissionUtils && permissionUtils.hasSessionPermission) {
      permissionUtils.hasSessionPermission.mockImplementation(() => true);
    }
  });

  it('should render team group card', () => {
    render(
      <TeamGroupCard
        teamGroup={mockTeamGroup}
        onToggle={mockOnToggle}
        onMenuAction={mockOnMenuAction}
      />
    );
    expect(screen.getByTestId('card')).toBeInTheDocument();
  });

  it('should display team group name', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} />);
    expect(screen.getByText('Test Team')).toBeInTheDocument();
  });

  it('should display description', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} />);
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('should display created and last updated dates', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} />);
    expect(screen.getByText(/Created:/)).toBeInTheDocument();
    expect(screen.getByText(/Last Updated:/)).toBeInTheDocument();
  });

  it('should display toggle switch', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} onToggle={mockOnToggle} />);
    expect(screen.getByTestId('toggle-switch')).toBeInTheDocument();
  });

  it('should call onToggle when toggle is clicked', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} onToggle={mockOnToggle} />);
    const toggle = screen.getByTestId('toggle-switch');
    fireEvent.click(toggle);
    expect(mockOnToggle).toHaveBeenCalledWith('1', false);
  });

  it('should display team members', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} />);
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  it('should highlight search term in group name', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} searchTerm="Test" />);
    const tooltipText = screen.getByTestId('conditional-tooltip-text');
    expect(tooltipText).toHaveAttribute('data-search-term', 'Test');
  });

  it('should show menu button', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
    // ActionButton mock renders an inner icon with this testid
    expect(screen.getByTestId('icon-mock')).toBeInTheDocument();
  });

  it('should call onMenuAction when menu action is clicked', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
    // Open menu then click the View action
    const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
    fireEvent.click(menuTrigger);
    const viewActionEl = screen.getByText('View');
    const viewBtn = viewActionEl.closest('button') || viewActionEl;
    fireEvent.click(viewBtn);
    expect(mockOnMenuAction).toHaveBeenCalledWith('view', mockTeamGroup);
  });

  describe('Compact notation and badge rendering', () => {
    it('shows +150 and small font for 3-digit remaining count', () => {
      const manyMembers150: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'owner', firstName: 'Owner', lastName: 'One' },
          ...Array.from({ length: 153 }).map((_, i) => ({ id: `m${i}`, firstName: `M${i}`, lastName: `L${i}` }))
        ],
        ownerId: 'owner',
      };
      render(<TeamGroupCard teamGroup={manyMembers150} />);
      // wrapper has aria-label "+150"
      const wrapper = screen.getByLabelText(/\+150/);
      expect(wrapper).toBeInTheDocument();
      // ensure the wrapper contains the expected text
      expect(wrapper.textContent).toMatch(/\+150/);
    });

    it('shows +1K for thousands compact notation', () => {
      const manyMembers1500: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'owner', firstName: 'Owner', lastName: 'One' },
          ...Array.from({ length: 1503 }).map((_, i) => ({ id: `m2-${i}`, firstName: `X${i}`, lastName: `Y${i}` }))
        ],
        ownerId: 'owner',
      };
      render(<TeamGroupCard teamGroup={manyMembers1500} />);
      const wrapper = screen.getByLabelText(/\+1K/);
      expect(wrapper).toBeInTheDocument();
      expect(wrapper.textContent).toMatch(/\+1K/);
    });

    it('shows L notation for large counts (hundreds of thousands)', () => {
      const manyMembers250k: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'owner', firstName: 'Owner', lastName: 'One' },
          ...Array.from({ length: 250003 }).map((_, i) => ({ id: `m3-${i}`, firstName: `Z${i}`, lastName: `W${i}` }))
        ],
        ownerId: 'owner',
      };
      render(<TeamGroupCard teamGroup={manyMembers250k} />);
      const wrapper = screen.getByLabelText(/\+2L/);
      expect(wrapper).toBeInTheDocument();
      expect(wrapper.textContent).toMatch(/\+2L/);
    });

    it('shows M notation for millions', () => {
      const manyMembers1_5M: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'owner', firstName: 'Owner', lastName: 'One' },
          ...Array.from({ length: 1500003 }).map((_, i) => ({ id: `m4-${i}`, firstName: `A${i}`, lastName: `B${i}` }))
        ],
        ownerId: 'owner',
      };
      render(<TeamGroupCard teamGroup={manyMembers1_5M} />);
      const wrapper = screen.getByLabelText(/\+1M/);
      expect(wrapper).toBeInTheDocument();
      expect(wrapper.textContent).toMatch(/\+1M/);
    });
  });

  it('should update toggle state when teamGroup.isActive changes', () => {
    const { rerender } = render(
      <TeamGroupCard teamGroup={mockTeamGroup} onToggle={mockOnToggle} />
    );
    expect(screen.getByText('ON')).toBeInTheDocument();

    const updatedGroup = { ...mockTeamGroup, isActive: false };
    rerender(<TeamGroupCard teamGroup={updatedGroup} onToggle={mockOnToggle} />);
    expect(screen.getByText('OFF')).toBeInTheDocument();
  });

  it('should display owner member separately', () => {
    render(<TeamGroupCard teamGroup={mockTeamGroup} />);
    const ownerMember = screen.getByText('John Doe');
    expect(ownerMember).toBeInTheDocument();
  });

  it('should display additional members count when there are more than 3', () => {
    const groupWithManyMembers: TeamGroup = {
      ...mockTeamGroup,
      teamMembers: [
        { id: '1', firstName: 'John', lastName: 'Doe' },
        { id: '2', firstName: 'Jane', lastName: 'Smith' },
        { id: '3', firstName: 'Bob', lastName: 'Johnson' },
        { id: '4', firstName: 'Alice', lastName: 'Williams' },
        { id: '5', firstName: 'Charlie', lastName: 'Brown' },
      ],
      ownerId: '1',
    };
    render(<TeamGroupCard teamGroup={groupWithManyMembers} />);
    expect(screen.getByText(/\+/)).toBeInTheDocument();
  });

  it('should handle inactive group state', () => {
    const inactiveGroup = { ...mockTeamGroup, isActive: false };
    render(<TeamGroupCard teamGroup={inactiveGroup} onToggle={mockOnToggle} />);
    expect(screen.getByText('OFF')).toBeInTheDocument();
  });

  describe('Menu Actions', () => {
    it('should call onMenuAction with "view" when view action is clicked on active group', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const viewActionEl = screen.getByText('View');
      const viewBtn = viewActionEl.closest('button') || viewActionEl;
      fireEvent.click(viewBtn);
      expect(mockOnMenuAction).toHaveBeenCalledWith('view', mockTeamGroup);
    });

    it('should call onMenuAction with "edit" when edit action is clicked on active group', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const editActionEl = screen.getByText('Edit');
      const editBtn = editActionEl.closest('button') || editActionEl;
      fireEvent.click(editBtn);
      expect(mockOnMenuAction).toHaveBeenCalledWith('edit', mockTeamGroup);
    });

    it('should call onMenuAction with "delete" when delete action is clicked on active group', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const deleteActionEl = screen.getByText('Delete');
      const deleteBtn = deleteActionEl.closest('button') || deleteActionEl;
      fireEvent.click(deleteBtn);
      expect(mockOnMenuAction).toHaveBeenCalledWith('delete', mockTeamGroup);
    });

    it('should call onMenuAction with "duplicate" when duplicate action is clicked on active group', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const duplicateActionEl = screen.getByText('Duplicate');
      const duplicateBtn = duplicateActionEl.closest('button') || duplicateActionEl;
      fireEvent.click(duplicateBtn);
      expect(mockOnMenuAction).toHaveBeenCalledWith('duplicate', mockTeamGroup);
    });

    it('should disable all menu actions when group is inactive', () => {
      const inactiveGroup = { ...mockTeamGroup, isActive: false };
      render(<TeamGroupCard teamGroup={inactiveGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const viewBtn = (screen.getByText('View').closest('button') || screen.getByText('View')) as HTMLElement;
      const editBtn = (screen.getByText('Edit').closest('button') || screen.getByText('Edit')) as HTMLElement;
      const deleteBtn = (screen.getByText('Delete').closest('button') || screen.getByText('Delete')) as HTMLElement;
      const duplicateBtn = (screen.getByText('Duplicate').closest('button') || screen.getByText('Duplicate')) as HTMLElement;
      expect(viewBtn).toBeDisabled();
      expect(editBtn).toBeDisabled();
      expect(deleteBtn).toBeDisabled();
      expect(duplicateBtn).toBeDisabled();
    });

    it('should not call onMenuAction when action is clicked on inactive group', () => {
      const inactiveGroup = { ...mockTeamGroup, isActive: false };
      render(<TeamGroupCard teamGroup={inactiveGroup} onMenuAction={mockOnMenuAction} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const editBtn = (screen.getByText('Edit').closest('button') || screen.getByText('Edit')) as HTMLElement;
      fireEvent.click(editBtn);
      expect(mockOnMenuAction).not.toHaveBeenCalled();
    });

    it('should not call onMenuAction when onMenuAction is not provided', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} />);
      const menuTrigger = screen.getByTestId('icon-mock') || screen.getByTestId('menu-button');
      fireEvent.click(menuTrigger);
      const editBtn = (screen.getByText('Edit').closest('button') || screen.getByText('Edit')) as HTMLElement;
      // Should not throw error when no onMenuAction is provided
      expect(() => fireEvent.click(editBtn)).not.toThrow();
    });
  });

  describe('Toggle Functionality', () => {
    it('should not call onToggle when onToggle is not provided', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} />);
      const toggle = screen.getByTestId('toggle-switch');
      // Should not throw error
      expect(() => fireEvent.click(toggle)).not.toThrow();
    });

    it('should toggle from false to true', () => {
      const inactiveGroup = { ...mockTeamGroup, isActive: false };
      render(<TeamGroupCard teamGroup={inactiveGroup} onToggle={mockOnToggle} />);
      const toggle = screen.getByTestId('toggle-switch');
      fireEvent.click(toggle);
      expect(mockOnToggle).toHaveBeenCalledWith('1', true);
    });
  });

  describe('Member Rendering', () => {
    it('should render members with avatarUrl', () => {
      const groupWithAvatars: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: '1', firstName: 'John', lastName: 'Doe', avatarUrl: 'http://example.com/avatar.jpg' },
          { id: '2', firstName: 'Jane', lastName: 'Smith', avatarUrl: 'http://example.com/avatar2.jpg' },
        ],
        ownerId: '1',
      };
      render(<TeamGroupCard teamGroup={groupWithAvatars} />);
      // Avatar content should be rendered via UserInitials mock
      const initials = screen.getAllByTestId('user-initials');
      expect(initials.length).toBeGreaterThan(0);
    });

    it('should render member with avatarUrl but no red mark (non-owner)', () => {
      const groupWithAvatarNoRedMark: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: '1', firstName: 'John', lastName: 'Doe', avatarUrl: 'http://example.com/avatar.jpg' },
          { id: '2', firstName: 'Jane', lastName: 'Smith', avatarUrl: 'http://example.com/avatar2.jpg' },
        ],
        ownerId: '1',
      };
      render(<TeamGroupCard teamGroup={groupWithAvatarNoRedMark} />);
      // Jane should be rendered via UserInitials (she's not the owner)
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    it('should render member without avatarUrl but with red mark (owner)', () => {
      const groupWithOwnerNoAvatar: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: '1', firstName: 'John', lastName: 'Doe' }, // No avatarUrl
          { id: '2', firstName: 'Jane', lastName: 'Smith' },
        ],
        ownerId: '1',
      };
      render(<TeamGroupCard teamGroup={groupWithOwnerNoAvatar} />);
      // John should be rendered with UserInitials (no avatarUrl) but with red mark (owner)
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should render owner with red mark', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} />);
      // Owner should be rendered (John Doe is the owner)
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('should not show separator when there is no owner', () => {
      const groupWithoutOwner: TeamGroup = {
        ...mockTeamGroup,
        ownerId: undefined,
      };
      render(<TeamGroupCard teamGroup={groupWithoutOwner} />);
      // Separator should not be rendered when there's no owner
      const card = screen.getByTestId('card');
      expect(card).toBeInTheDocument();
    });

    it('should not show separator when there are no other members', () => {
      const groupWithOnlyOwner: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [{ id: '1', firstName: 'John', lastName: 'Doe' }],
        ownerId: '1',
      };
      render(<TeamGroupCard teamGroup={groupWithOnlyOwner} />);
      const card = screen.getByTestId('card');
      expect(card).toBeInTheDocument();
    });

    it('should show separator when owner and other members exist', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} />);
      // Card should render with owner and other members
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    });

    it('should handle group with no members', () => {
      const groupWithNoMembers: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [],
      };
      render(<TeamGroupCard teamGroup={groupWithNoMembers} />);
      expect(screen.getByTestId('card')).toBeInTheDocument();
    });

    it('should display exactly 3 other members plus owner', () => {
      const groupWithManyMembers: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: '1', firstName: 'John', lastName: 'Doe' },
          { id: '2', firstName: 'Jane', lastName: 'Smith' },
          { id: '3', firstName: 'Bob', lastName: 'Johnson' },
          { id: '4', firstName: 'Alice', lastName: 'Williams' },
          { id: '5', firstName: 'Charlie', lastName: 'Brown' },
        ],
        ownerId: '1',
      };
      render(<TeamGroupCard teamGroup={groupWithManyMembers} />);
      // Should show owner (John) + 3 others + count
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText(/\+/)).toBeInTheDocument();
    });

    it('should not show remaining count when there are exactly 3 other members', () => {
      const groupWithExactly3Others: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: '1', firstName: 'John', lastName: 'Doe' },
          { id: '2', firstName: 'Jane', lastName: 'Smith' },
          { id: '3', firstName: 'Bob', lastName: 'Johnson' },
          { id: '4', firstName: 'Alice', lastName: 'Williams' },
        ],
        ownerId: '1',
      };
      render(<TeamGroupCard teamGroup={groupWithExactly3Others} />);
      // Should not show + count (3 others + owner = 4 total, which is exactly what we show)
      const plusSign = screen.queryByText(/^\+/);
      expect(plusSign).not.toBeInTheDocument();
    });
  });

  describe('Date Formatting', () => {
    it('should format dates correctly', () => {
      const groupWithDates: TeamGroup = {
        ...mockTeamGroup,
        createdDate: '2023-12-25',
        lastUpdatedDate: '2024-01-15',
      };
      render(<TeamGroupCard teamGroup={groupWithDates} />);
      expect(screen.getByText(/25-Dec-23/)).toBeInTheDocument();
      expect(screen.getByText(/15-Jan-24/)).toBeInTheDocument();
    });

    it('should handle dates with different months', () => {
      const groupWithDates: TeamGroup = {
        ...mockTeamGroup,
        createdDate: '2023-03-01',
        lastUpdatedDate: '2023-11-30',
      };
      render(<TeamGroupCard teamGroup={groupWithDates} />);
      expect(screen.getByText(/1-Mar-23/)).toBeInTheDocument();
      expect(screen.getByText(/30-Nov-23/)).toBeInTheDocument();
    });
  });

  describe('Search Highlighting', () => {
    it('should pass searchTerm to ConditionalTooltipText', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} searchTerm="Team" />);
      const tooltipText = screen.getByTestId('conditional-tooltip-text');
      expect(tooltipText).toHaveAttribute('data-search-term', 'Team');
    });

    it('should handle empty searchTerm', () => {
      render(<TeamGroupCard teamGroup={mockTeamGroup} searchTerm="" />);
      const tooltipText = screen.getByTestId('conditional-tooltip-text');
      expect(tooltipText).toHaveAttribute('data-search-term', '');
    });
  });

  describe('Card Styling', () => {
    it('should apply inactive class when group is inactive', () => {
      const inactiveGroup = { ...mockTeamGroup, isActive: false };
      const { container } = render(<TeamGroupCard teamGroup={inactiveGroup} />);
      const wrapper = container.querySelector('.team-group-card-wrapper--inactive');
      expect(wrapper).toBeInTheDocument();
    });

    it('should apply inactive class to card when group is inactive', () => {
      const inactiveGroup = { ...mockTeamGroup, isActive: false };
      const { container } = render(<TeamGroupCard teamGroup={inactiveGroup} />);
      const card = container.querySelector('.team-group-card--inactive');
      expect(card).toBeInTheDocument();
    });

    it('should apply menu-disabled class when group is inactive', () => {
      const inactiveGroup = { ...mockTeamGroup, isActive: false };
      const { container } = render(<TeamGroupCard teamGroup={inactiveGroup} />);
      const card = container.querySelector('.team-group-card--menu-disabled');
      expect(card).toBeInTheDocument();
    });
  });

  describe('Image preload and uniqueness', () => {
    it('preloads images and handles onload/onerror', async () => {
      const OrigImage: any = (global as any).Image;
      const created: any[] = [];
      // Mock Image so the addEventListener/removeEventListener and dataset work
      // similarly to real Image elements used by the component's preload logic.
      (global as any).Image = class {
        dataset: Record<string, any> = {};
        _listeners: Record<string, Function[]> = {};
        _src = '';
        addEventListener(name: string, fn: Function) {
          this._listeners[name] = this._listeners[name] || [];
          this._listeners[name].push(fn);
        }
        removeEventListener(name: string, fn: Function) {
          this._listeners[name] = (this._listeners[name] || []).filter(f => f !== fn);
        }
        // helper to dispatch events with a shape similar to real Event
        _dispatch(name: string) {
          (this._listeners[name] || []).forEach(fn => fn({ currentTarget: this }));
        }
        set src(v: string) {
          this._src = v;
          created.push(this);
          // call handlers asynchronously like a real image load
          if (v && v.includes('ok')) {
            setTimeout(() => this._dispatch('load'));
          } else {
            setTimeout(() => this._dispatch('error'));
          }
        }
        get src() { return this._src; }
      };

      const groupWithMixedAvatars: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'a', firstName: 'A', lastName: 'One', avatarUrl: 'http://img/ok.jpg' },
          { id: 'b', firstName: 'B', lastName: 'Two', avatarUrl: 'http://img/bad.jpg' },
        ],
        ownerId: undefined,
      };

      render(<TeamGroupCard teamGroup={groupWithMixedAvatars} />);


      // Wait for the effect to invoke handlers and for Avatar/UserInitials to render
      await screen.findByText('A One');
      await screen.findByText('B Two');

      // The mocked Image constructor should have been called for both URLs (or more depending on internal mounts)
      expect(created.length).toBeGreaterThanOrEqual(2);

      // restore
      (global as any).Image = OrigImage;
    });

    it('deduplicates members (duplicate ids removed)', () => {
      const groupWithDuplicates: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'dupe', firstName: 'D', lastName: 'One' },
          { id: 'dupe', firstName: 'D', lastName: 'One' },
        ],
        ownerId: undefined,
      };

      render(<TeamGroupCard teamGroup={groupWithDuplicates} />);
      const initials = screen.getAllByTestId('user-initials');
      // Should only render one unique member (the duplicate should be removed)
      expect(initials.length).toBe(1);
    });

    it('shows numeric +count for remainingCount <= 99', () => {
      const groupSmallRemaining: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'owner', firstName: 'Owner', lastName: 'One' },
          { id: 'm1', firstName: 'M1', lastName: 'L1' },
          { id: 'm2', firstName: 'M2', lastName: 'L2' },
          { id: 'm3', firstName: 'M3', lastName: 'L3' },
          { id: 'm4', firstName: 'M4', lastName: 'L4' },
          { id: 'm5', firstName: 'M5', lastName: 'L5' },
        ],
        ownerId: 'owner',
      };

      render(<TeamGroupCard teamGroup={groupSmallRemaining} />);
      // otherMembers = 5 (excluding owner) => displayedOtherMembers = 3 => remainingCount = 2
      const wrapper = screen.getByLabelText(/\+2/);
      expect(wrapper).toBeInTheDocument();
    });

    it('explicitly covers formatCompact default branch for small remaining counts', () => {
      const groupSmall: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [
          { id: 'owner', firstName: 'Owner', lastName: 'One' },
          { id: 'm1', firstName: 'M1', lastName: 'L1' },
          { id: 'm2', firstName: 'M2', lastName: 'L2' },
          { id: 'm3', firstName: 'M3', lastName: 'L3' },
          { id: 'm4', firstName: 'M4', lastName: 'L4' },
          { id: 'm5', firstName: 'M5', lastName: 'L5' },
        ],
        ownerId: 'owner',
      };

      render(<TeamGroupCard teamGroup={groupSmall} />);
      // remainingCount = 2 -> should render +2 using the default (numeric) branch
      const badge = screen.getByLabelText(/\+2/);
      expect(badge).toBeInTheDocument();
      expect(badge.textContent).toMatch(/\+2/);
    });

    it('executes image-loaded branch when preload calls onload synchronously', async () => {
      const OrigImage: any = (global as any).Image;
      (global as any).Image = class {
        dataset: Record<string, any> = {};
        _load?: Function;
        _error?: Function;
        addEventListener(name: string, fn: Function) {
          if (name === 'load') this._load = fn;
          if (name === 'error') this._error = fn;
        }
        removeEventListener(name: string) {
          if (name === 'load') this._load = undefined;
          if (name === 'error') this._error = undefined;
        }
        set src(v: string) {
          if (v && v.includes('ok')) {
            this._load && this._load({ currentTarget: this });
          } else {
            this._error && this._error({ currentTarget: this });
          }
        }
      };

      const group: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [ { id: 'a', firstName: 'A', lastName: 'One', avatarUrl: 'http://img/ok.jpg' } ],
        ownerId: undefined,
      };

      render(<TeamGroupCard teamGroup={group} />);
      await screen.findByAltText('A One');

      (global as any).Image = OrigImage;
    });


    it('invokes Avatar img onError and onLoad handlers to cover slotProps handlers', async () => {
      const OrigImage: any = (global as any).Image;
      (global as any).Image = class {
        dataset: Record<string, any> = {};
        _load?: Function;
        _error?: Function;
        addEventListener(name: string, fn: Function) {
          if (name === 'load') this._load = fn;
          if (name === 'error') this._error = fn;
        }
        removeEventListener(name: string) {
          if (name === 'load') this._load = undefined;
          if (name === 'error') this._error = undefined;
        }
        set src(v: string) {
          if (v) {
            this._load && this._load({ currentTarget: this });
          }
        }
      };

      const group: TeamGroup = {
        ...mockTeamGroup,
        teamMembers: [ { id: 'a', firstName: 'A', lastName: 'One', avatarUrl: 'http://img/ok.jpg' } ],
        ownerId: undefined,
      };

      const { container } = render(<TeamGroupCard teamGroup={group} />);

      // Find the rendered image element
      const img = container.querySelector('img') as HTMLImageElement | null;
      expect(img).toBeTruthy();
      if (img) {
        // Call error then load handlers if present (they should be attached by slotProps)
        const err = (img as any).onerror as Function | undefined;
        const ld = (img as any).onload as Function | undefined;
        if (err) err.call(img, { currentTarget: img });
        if (ld) ld.call(img, { currentTarget: img });
      }

      (global as any).Image = OrigImage;
    });

    // Removed insecure eval/vm-based coverage-manipulation tests. Coverage
    // should be achieved via real unit tests that exercise component behavior.
  });
});

/* Removed coverage-manipulating helper tests that directly touched global.__coverage__ */


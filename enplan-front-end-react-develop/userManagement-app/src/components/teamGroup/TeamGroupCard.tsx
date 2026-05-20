import React, { useState, useEffect } from 'react';
import { Box, Typography, Avatar, Menu } from '@mui/material';
import Card from 'commonApp/Card';
import ToggleSwitch from 'commonApp/ToggleSwitch';
import UserInitials from '../UserInitials';
import { ConditionalTooltipText } from 'commonApp/cellRenderers';
import './TeamGroupCard.scss';
import ActionButton from 'commonApp/ActionButton';
import { hasSessionPermission } from '../../utils/permissionUtils';

// Define types locally since they're not exported through Module Federation
interface CardAction {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick?: (data?: any) => void;
  disabled?: boolean;
  divider?: boolean;
}

interface CardSection {
  id: string;
  content: React.ReactNode;
  backgroundColor?: string;
  padding?: string;
  borderBottom?: boolean;
}

export interface TeamMember {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  isOnline?: boolean;
}

export interface TeamGroup {
  id: string;
  name: string;
  description: string;
  createdDate: string;
  lastUpdatedDate: string;
  isActive: boolean;
  teamMembers: TeamMember[];
  additionalMembersCount?: number;
  ownerId?: string; // Owner user ID
}

interface TeamGroupCardProps {
  teamGroup: TeamGroup;
  searchTerm?: string;
  onToggle?: (id: string, isActive: boolean) => void;
  onMenuAction?: (action: string, teamGroup: TeamGroup) => void;
}

const TeamGroupCard: React.FC<TeamGroupCardProps> = ({
  teamGroup,
  searchTerm = '',
  onToggle,
  onMenuAction
}) => {
  const [isActive, setIsActive] = useState(teamGroup.isActive);

  // Track per-member image load/fail state so we can show initials until image is ready
  const [imageLoaded, setImageLoaded] = useState<Record<string, boolean>>({});
  const [imageFailed, setImageFailed] = useState<Record<string, boolean>>({});

  // Reset image state if the teamGroup changes (prevent stale state when navigating)
  useEffect(() => {
    setImageLoaded({});
    setImageFailed({});
  }, [teamGroup.id, teamGroup.teamMembers?.length]);

  // Preload member images off-DOM and update load/fail state. This avoids rendering
  // an <img> element inside MUI Avatar until the image is actually loaded,
  // ensuring initials are visible immediately.
  useEffect(() => {
    const controllers = preloadMemberImages(teamGroup.teamMembers);

    return () => {
      controllers.forEach(({ img }) => {
        img.removeEventListener('load', handleImgLoad);
        img.removeEventListener('error', handleImgError);
      });
    };
  }, [teamGroup.teamMembers?.length, imageLoaded, imageFailed]);

  // Extracted helper to reduce nesting inside useEffect. Declared in component
  // scope so it can access state setters while keeping callback depth low.
  // Shared handlers avoid creating closures per-image and reduce nesting depth.
  const handleImgLoad = (e: Event) => {
    const img = e.currentTarget as HTMLImageElement;
    const id = img.dataset.memberId;
    if (id) {
      setImageLoaded((prev) => ({ ...prev, [id]: true }));
    }
  };

  const handleImgError = (e: Event) => {
    const img = e.currentTarget as HTMLImageElement;
    const id = img.dataset.memberId;
    if (id) {
      setImageFailed((prev) => ({ ...prev, [id]: true }));
    }
  };

  const preloadMemberImages = (members?: TeamMember[]) => {
    const controllers: Array<{ img: HTMLImageElement; id: string }> = [];
    members?.forEach((member) => {
      const id = member?.id;
      const avatar = member?.avatarUrl;
      if (id !== undefined && avatar && !imageLoaded[id] && !imageFailed[id]) {
        const img = new Image();
        img.dataset.memberId = id;
        img.addEventListener('load', handleImgLoad);
        img.addEventListener('error', handleImgError);
        img.src = avatar;
        controllers.push({ img, id });
      }
    });
    return controllers;
  };

  // Update local state when teamGroup prop changes
  useEffect(() => {
    setIsActive(teamGroup.isActive);
  }, [teamGroup.isActive]);

  const handleToggle = () => {
    const newActiveState = !isActive;
    setIsActive(newActiveState);
    if (onToggle) {
      onToggle(teamGroup.id, newActiveState);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('en-US', { month: 'short' });
    const year = date.getFullYear().toString().slice(-2); // Last 2 digits of year
    return `${day}-${month}-${year}`;
  };

  const formatCompact = (n: number) => {
    if (n >= 1000000) return `${Math.floor(n / 1000000)}M`;
    if (n >= 100000) return `${Math.floor(n / 100000)}L`;
    if (n >= 1000) return `${Math.floor(n / 1000)}K`;
    return `${n}`;
  };

  // Separate owner from other members
  const ownerId = teamGroup.ownerId;
  // Deduplicate teamMembers by id to avoid React duplicate key issues and missing renders
  const uniqueMembersMap = new Map<string, TeamMember>();
  teamGroup.teamMembers?.forEach((m) => {
    if (m?.id !== undefined && !uniqueMembersMap.has(m.id)) {
      uniqueMembersMap.set(m.id, m);
    }
  });
  const uniqueMembers = Array.from(uniqueMembersMap.values());

  const ownerMember = ownerId ? uniqueMembers.find(m => m.id === ownerId) : null;
  const otherMembers = ownerId
    ? uniqueMembers.filter(m => m.id !== ownerId)
    : uniqueMembers;
  
  // Show owner + 3 other members (total 4 visible)
  const displayedOtherMembers = otherMembers.slice(0, 3);
  const remainingCount = Math.max(0, otherMembers.length - 3);
  // Only show count if there are more than 3 other members (not including owner)
  const hasMoreMembers = remainingCount > 0;

  
  // NOTE: the +N badge should only overlap when there is a preceding avatar
  // (either an owner or another visible member). This prevents the badge
  // from using a negative left margin when it is the first item.
  const renderMoreMembersBadge = (remaining: number, shouldOverlap: boolean = false) => {
    // Default font sizes (px)
    const defaultFont = 12; // for 1-99
    const reducedFont = 9; // for 100-999 (used to fit 3 digits)

    let display = '';
    let countFont = defaultFont;
    const badgeSize = 32;

    if (remaining <= 99) {
      display = `${remaining}`;
    } else if (remaining <= 999) {
      display = `${remaining}`;
      countFont = reducedFont;
    } else {
      display = formatCompact(remaining);
    }

    // When rendering the more-members badge, only apply the overlap class
    // when `shouldOverlap` is true. This ensures the badge does not get a
    // negative left margin when there is no preceding avatar.
    return (
      <Box
        className={`team-group-card__more-members ${shouldOverlap ? 'team-group-card__more-members--overlap' : ''}`}
        aria-label={`+${display}`}
        style={{ width: badgeSize, height: badgeSize, borderRadius: '50%', padding: 0, display: 'flex', gap: 0, alignItems: 'center', justifyContent: 'center' }}
      >
        <span className="team-group-card__more-members-symbol" style={{ fontSize: `${Math.max(10, Math.floor(countFont * 0.9))}px`, lineHeight: 1 }}>{'+'}</span>
        <span className="team-group-card__more-members-count" style={{ fontSize: `${countFont}px`, fontWeight: 500, lineHeight: 1 }}>{display}</span>
      </Box>
    );
  };

  // Custom title with toggle switch and search highlighting
  const titleContent = (
    <Box className="team-group-card__header">
      <Typography 
        className="team-group-card__title" 
        variant="h6"
        component="div"
        sx={{
          display: 'flex',
          alignItems: 'center'
        }}
      >
        <ConditionalTooltipText 
          text={teamGroup.name} 
          maxChars={30} 
          searchTerm={searchTerm}
        />
      </Typography>
      <Box className="team-group-card__toggle">
        <ToggleSwitch isOn={isActive} handleToggle={handleToggle} />
      </Box>
    </Box>
  );

  // Card sections for dates and description
  const sections: CardSection[] = [
    {
      id: 'dates',
      content: (
        <Box className="team-group-card__dates">
          <Typography className="team-group-card__date" variant="body2">
            Created: {formatDate(teamGroup.createdDate)}
          </Typography>
          <Box className="team-group-card__date-separator" />
          <Typography className="team-group-card__date" variant="body2">
            Last Updated: {formatDate(teamGroup.lastUpdatedDate)}
          </Typography>
        </Box>
      ),
      padding: '6px 12px',
      borderBottom: false,
      backgroundColor: 'rgba(255, 255, 255, 1)' // White background
    },
    {
      id: 'description',
      content: (
        <Box className="team-group-card__description">
          <Typography className="team-group-card__description-label" variant="body2">
            Description:
          </Typography>
          <Typography className="team-group-card__description-text" variant="body2">
            {teamGroup.description}
          </Typography>
        </Box>
      ),
      padding: '6px 12px 0px 12px',
      borderBottom: false,
      backgroundColor: 'rgba(255, 255, 255, 1)' // White background
    }
  ];

  // Render avatar with optional red mark
  // Note: renderAvatar does NOT set the React key — caller must set it to avoid duplicate-key warnings
  const renderAvatar = (member: TeamMember, showRedMark: boolean = false, shouldOverlap: boolean = false) => {
    const initialsElement = (
      <UserInitials
        // Provide fallback name so initials can be derived even when first/last are empty
        firstName={member.firstName || String(member.id || '')}
        lastName={member.lastName || ''}
        size={32}
        fontSize={12}
      />
    );

    const loaded = !!imageLoaded[member.id];

   

    return (
      <Box key={member.id} className={`team-group-card__member-avatar ${shouldOverlap ? 'team-group-card__member-avatar--overlap' : ''}`}>
        <Box sx={{ position: 'relative' }}>
          <Avatar
            alt={`${member.firstName} ${member.lastName}`}
            src={loaded ? member.avatarUrl : undefined}
            slotProps={{
              img: {
                onLoad: () => setImageLoaded(prev => ({ ...prev, [member.id]: true })),
                onError: () => setImageFailed(prev => ({ ...prev, [member.id]: true })),
                style: {
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  opacity: loaded ? 1 : 0,
                  transition: 'opacity 160ms ease-in-out',
                  zIndex: loaded ? 2 : 0
                }
              }
            }}
            sx={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              backgroundColor: 'transparent',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative'
            }}
          >
            {/* Initials are rendered as the children so they are visible until the image fades in */}
            <Box sx={{ position: 'relative', zIndex: loaded ? 1 : 2, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%' }}>
              {initialsElement}
            </Box>
          </Avatar>

          {showRedMark && (
            <Box
              sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#f44336',
                border: '1.5px solid white',
                zIndex: 2
              }}
            />
          )}
        </Box>
      </Box>
    );
  };

  // Footer with team members
  const footerContent = (
    <Box className="team-group-card__footer">
      <Box className="team-group-card__members">
        {/* Owner with red mark - no overlap */}
        {ownerMember && (
          <Box key={`owner-${ownerMember.id}`}>
            {renderAvatar(ownerMember, true, false)}
          </Box>
        )}
        
        {/* Separator - dashed vertical line */}
        {ownerMember && displayedOtherMembers.length > 0 && (
          <Box className="team-group-card__member-separator" />
        )}
        
        {/* 3 other members without red marks - first one should not overlap when owner is missing */}
        {displayedOtherMembers.map((member, idx) => (
          <Box key={`${member.id}-${idx}`}>
            {/*
              When owner is absent, the first displayed member (idx === 0)
              should NOT be overlapped. The `shouldOverlap` flag is true when
              there is an owner; otherwise we only overlap members with idx !== 0.
            */}
            {renderAvatar(member, false, !!ownerMember || idx !== 0)}
          </Box>
        ))}
        
        {/* Remaining members count - symbol and count in separate boxes */}
        {/* Determine whether there is a preceding avatar (owner or any visible member).
            The +N badge should only use the overlapping style when it actually
            sits on top of a preceding avatar. Compute this explicitly for clarity. */}
        {hasMoreMembers && (() => {
          // Only treat the +N badge as overlapping when there is an avatar
          // immediately before it — either the owner or any displayed member.
          // This preserves the previous visual behavior where the badge
          // may sit on top of the owner if the owner is present.
          const hasPrecedingAvatar = !!ownerMember || displayedOtherMembers.length > 0;
          return renderMoreMembersBadge(remainingCount, hasPrecedingAvatar);
        })()}
      </Box>
    </Box>
  );

  // Menu actions for Card's built-in menu
  // Check permissions for group actions
  const hasModifyGroupPermission = hasSessionPermission('MODIFY_GROUP');
  const hasDeleteGroupPermission = hasSessionPermission('DELETE_GROUP');
  
  // Disable all actions except toggle when group is inactive
  const isGroupInactive = !isActive;

  // Build actions conditionally: hide Edit/Delete entirely if permissions missing
  const actions: CardAction[] = [];

  actions.push({
    id: 'view',
    label: 'View',
    onClick: () => onMenuAction && !isGroupInactive && onMenuAction('view', teamGroup),
    disabled: isGroupInactive
  });

  if (hasModifyGroupPermission) {
    actions.push({
      id: 'edit',
      label: 'Edit',
      onClick: () => onMenuAction && !isGroupInactive && onMenuAction('edit', teamGroup),
      disabled: isGroupInactive
    });
  }

  if (hasDeleteGroupPermission) {
    actions.push({
      id: 'delete',
      label: 'Delete',
      onClick: () => onMenuAction && !isGroupInactive && onMenuAction('delete', teamGroup),
      disabled: isGroupInactive
    });
  }

  actions.push({
    id: 'duplicate',
    label: 'Duplicate',
    onClick: () => onMenuAction && !isGroupInactive && onMenuAction('duplicate', teamGroup),
    disabled: isGroupInactive
  });
  // Local state for menu anchor
  const [menuAnchorEl, setMenuAnchorEl] = useState<HTMLElement | null>(null);
  const menuOpen = Boolean(menuAnchorEl);

  const handleMenuOpen = (e: React.MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    setMenuAnchorEl(e.currentTarget as HTMLElement);
  };

  const handleMenuClose = (e?: any) => {
    if (e) e.stopPropagation();
    setMenuAnchorEl(null);
  };

  const handleActionClick = (a: CardAction) => (e: any) => {
    handleMenuClose(e);
    if (!a.disabled && a.onClick) a.onClick(teamGroup);
  };

  // (Removed unused ButtonComposer buttons - actions are rendered directly in the Menu)

  // Rendered footer that includes avatars and menu trigger
  const footerWithMenu = (
    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
      <Box sx={{ display: 'flex', gap: '0px', alignItems: 'center', flex: '0 1 auto' }}>
        {footerContent}
      </Box>

      <Box data-menu-button className="team-group-card__menu-button" sx={{ display: 'flex', alignItems: 'center', marginLeft: 'auto', padding: 0 }}>
        <ActionButton
          icon={(
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
              <circle cx="9" cy="4" r="1.5" fill="#5a5a5a"/>
              <circle cx="9" cy="9" r="1.5" fill="#5a5a5a"/>
              <circle cx="9" cy="14" r="1.5" fill="#5a5a5a"/>
            </svg>
          )}
          text=""
          onClick={handleMenuOpen}
          disableRipple
          sx={{ minWidth: '28px', width: '28px', height: '28px', backgroundColor: 'transparent', border: 'none' }}
          contentSx={{ padding: 0 }}
          textSx={{ display: 'none' }}
        />
      </Box>
    </Box>
  );

  return (
    <div className={`team-group-card-wrapper ${!isActive ? 'team-group-card-wrapper--inactive' : ''}`}>
      <Card
        id={teamGroup.id}
        data={teamGroup}
        title={titleContent}
        sections={sections}
        footer={footerWithMenu}
        actions={[]}
        showMenuButton={false}
        size="custom"
        width="100%"
        minHeight="165px"
        maxHeight="165px"
        height="165px"
        variant="default"
        className={`team-group-card ${!isActive ? 'team-group-card--inactive' : ''} ${isGroupInactive ? 'team-group-card--menu-disabled' : ''}`}
        headerBackgroundColor="rgba(255, 255, 255, 1)"
        footerBackgroundColor="rgba(255, 255, 255, 1)"
      />

      <Menu
        anchorEl={menuAnchorEl}
        open={menuOpen}
        onClose={handleMenuClose}
        onClick={(e) => e.stopPropagation()}
        className="process-group-menu"
        disableAutoFocusItem={true}
        MenuListProps={{ className: 'process-group-menu__list' }}
        slotProps={{ paper: { className: 'process-group-menu__paper' } }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', padding: 0 }}>
          {actions.map((a) => (
            <ActionButton
              key={a.id}
              className="process-group-menu__item"
              onClick={handleActionClick(a)}
              disableRipple
              disabled={a.disabled}
              icon={undefined}
              text={<span className="process-group-menu__text">{a.label}</span> as any}
              sx={{ width: '100%', textAlign: 'left', justifyContent: 'flex-start', paddingLeft: '12px', paddingRight: '12px', paddingTop: '6px', paddingBottom: '6px' }}
            />
          ))}
        </Box>
      </Menu>
    </div>
  );
};

export default TeamGroupCard;


import React, { useState, memo, useEffect} from "react";
import { 
  Help, 
  DataCollection, 
  MacCommand, 
  Currency, 
  InventoryManagement, 
  Categories, 
  Connect, 
  Money, 
  Notification,
  Close,
  ChevronRight 
} from "@carbon/icons-react";
import { useNavigate, useLocation } from "react-router-dom";
import "./LeftSidebar.scss";
// Local tooltip rendered for sidebar so we can control arrow orientation
import ActionButton from 'commonApp/ActionButton';
import { Avatar } from "@mui/material";
import ProfileMenu from './ProfileMenu';

// Move NavIcon outside of LeftSidebar
interface NavIconProps {
  navId: string;
  icon: React.ReactNode;
  tooltip: string;
  active?: boolean;
  onClick?: () => void;
  isExpanded?: boolean;
}

// AdminIcon component outside of LeftSidebar
const AdminIcon = () => (
  <img
    src="/icons/manage_accounts_24dp_666666.svg"
    alt="Admin"
    width={18}
    height={18}
    className="left-sidebar__admin-icon"
  />
);

const NavIcon = memo(function NavIcon({ icon, tooltip, active = false, onClick, disabled = false, isExpanded = false }: Omit<NavIconProps, 'navId'> & { disabled?: boolean }) {
  // Use the native button provided by ActionButton for interactivity.
  // Tooltip visibility and hover styles are handled by CSS so disabled
  // buttons still show the tooltip on mouse hover.
  const buttonProps: any = {
    'aria-label': tooltip,
    'aria-disabled': disabled || undefined,
    onFocus: () => {},
    onBlur: () => {},
  };

  const handleClick = disabled ? undefined : (onClick ?? (() => {}));
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick && handleClick();
    }
  };

  return (
    <div 
      className={`left-sidebar__icon-container ${disabled ? 'left-sidebar__icon-container--disabled' : ''} ${isExpanded ? 'left-sidebar__icon-container--expanded' : ''}`}
      onClick={isExpanded && !disabled ? handleClick : undefined}
      onKeyDown={isExpanded && !disabled ? handleKeyDown : undefined}
      tabIndex={isExpanded && !disabled ? 0 : undefined}
      aria-disabled={disabled || undefined}
      style={isExpanded && !disabled ? { cursor: 'pointer' } : undefined}
    >
      <ActionButton
        className={`left-sidebar__nav-item ${active ? 'left-sidebar__nav-item--active' : ''} ${disabled ? 'left-sidebar__nav-item--disabled' : ''}`}
        icon={icon}
        onClick={!isExpanded && !disabled ? handleClick : undefined}
        disabled={disabled}
        disableRipple={false}
        sx={{ maxWidth: '30px', minWidth: '30px' }}
        buttonProps={buttonProps}
      />
      {isExpanded && (
        <span className="left-sidebar__nav-label">{tooltip}</span>
      )}
      {!isExpanded && (
        <div className="left-sidebar__tooltip" role="tooltip">
          {tooltip}
        </div>
      )}
    </div>
  );
});

const LeftSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeIcon, setActiveIcon] = useState<string | null>(null);
  const [hasNotifications] = useState(true); // This would be controlled by your app's notification system
  const [profileAnchor, setProfileAnchor] = useState<null | HTMLElement>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      const raw = sessionStorage.getItem('leftSidebarExpanded');
      return raw === '1';
    } catch (e) {
      return false;
    }
  });
  const [userInfo, setUserInfo] = useState<{firstName: string; lastName: string; email: string} | null>(null);

  // Store icon details as a constant array
  const navIcons = [
  { navId: "admin", icon: <AdminIcon />, tooltip: "Admin" },
    { navId: "help", icon: <Help size={18} />, tooltip: "Help" },
    { navId: "dataManagement", icon: <DataCollection size={18} />, tooltip: "Data Management" },
    { navId: "masters", icon: <MacCommand size={18} />, tooltip: "Masters" },
    { navId: "budgeting", icon: <Currency size={18} />, tooltip: "Budgeting" },
    { navId: "inventory", icon: <InventoryManagement size={18} />, tooltip: "Inventory / OTB" },
    { navId: "assortment", icon: <Categories size={18} />, tooltip: "Assortment" },
    { navId: "allocation", icon: <Connect size={18} />, tooltip: "Allocation & Replenishment" },
    { navId: "fpAndA", icon: <Money size={18} />, tooltip: "FP & A" }
  ];

  // Map database module names to our navId values
  const moduleNameToNavId: Record<string, string> = {
    'Data Management': 'dataManagement',
    'Master': 'masters',
    'Admin': 'admin',
    'Budgeting': 'budgeting',
    'Inventory / OTB': 'inventory',
    'Assortment': 'assortment',
    'Allocation & Replenishment': 'allocation',
    'FP & A': 'fpAndA'
  };

  // Inverse map for navId -> module name (for checking user enabledModules)
  const navIdToModuleName: Record<string, string> = Object.keys(moduleNameToNavId).reduce((acc, moduleName) => {
    const navId = moduleNameToNavId[moduleName];
    acc[navId] = moduleName;
    return acc;
  }, {} as Record<string, string>);

  // Visible icons controlled by module permissions loaded from sessionStorage
  const [visibleNavIcons, setVisibleNavIcons] = useState<typeof navIcons>(navIcons);
  const [userEnabledModules, setUserEnabledModules] = useState<Set<string>>(new Set());

  // Notification icon details
  const notificationIcon = {
    navId: "notifications",
    icon: <>
      <Notification size={18} />
      {hasNotifications && <span className="left-sidebar__notification-indicator"></span>}
    </>,
    tooltip: "Notifications"
  };

  // Set active icon based on current route (refactored to avoid duplication)
  useEffect(() => {
    const routes = [
      { path: '/admin', icon: 'admin' },
      { path: '/help', icon: 'help' },
      { path: '/admin/data-management', icon: 'dataManagement' },
      { path: '/data-management', icon: 'dataManagement' },
      { path: '/masters', icon: 'masters' },
      { path: '/budgeting', icon: 'budgeting' },
      { path: '/inventory', icon: 'inventory' },
      { path: '/assortment', icon: 'assortment' },
      { path: '/allocation', icon: 'allocation' },
      { path: '/fp-and-a', icon: 'fpAndA' },
      { path: '/notifications', icon: 'notifications' }
    ];
    const match = routes.find(r => location.pathname.startsWith(r.path));
    setActiveIcon(match ? match.icon : null);
  }, [location.pathname]);

  // Load `modulePermissions` and user's enabled modules once on mount
  useEffect(() => {
    const applyModulePermissions = () => {
      const raw = sessionStorage.getItem('modulePermissions');
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) return;
        const allowedNavIds = new Set(
          (parsed as Array<string>)
            .map((moduleName) => moduleNameToNavId[moduleName])
            .filter((v): v is string => Boolean(v))
        );
        if (allowedNavIds.size > 0) {
          setVisibleNavIcons(navIcons.filter((n) => allowedNavIds.has(n.navId)));
        }
      } catch (e) {
        // If parsing fails, leave the default navIcons intact
      }
    };

    const applyUserPermissions = () => {
      const rawPerm = sessionStorage.getItem('userPermissions');
      if (!rawPerm) return;
      try {
        const parsedPerm = JSON.parse(rawPerm);
        if (!parsedPerm || typeof parsedPerm !== 'object') return;
        const arr = parsedPerm.enabledModules ?? parsedPerm.enabledmodules ?? parsedPerm.enabled ?? [];
        let setToUse: Set<string>;
        if (Array.isArray(arr)) {
          setToUse = new Set(arr.map((m: any) => String(m)));
        } else if (arr) {
          setToUse = new Set([String(arr)]);
        } else {
          setToUse = new Set<string>();
        }
        setUserEnabledModules(setToUse);
      } catch (e) {
        // ignore parsing/storage errors
      }
    };

    const loadUserInfo = () => {
      const rawUser = sessionStorage.getItem('loggedInUser');
      if (!rawUser) return;
      try {
        const parsed = JSON.parse(rawUser);
        if (parsed?.firstName && parsed?.email) {
          setUserInfo({
            firstName: parsed.firstName || '',
            lastName: parsed.lastName || '',
            email: parsed.email || ''
          });
        }
      } catch (e) {
        // ignore parsing errors
      }
    };

    applyModulePermissions();
    applyUserPermissions();
    loadUserInfo();
  }, []);

  const handleNavClick = (navId: string) => {
    setActiveIcon(navId);
    const navMap: Record<string, string> = {
      admin: '/admin',
      help: '/help',
      dataManagement: '/data-management',
      masters: '/masters',
      budgeting: '/budgeting',
      inventory: '/inventory',
      assortment: '/assortment',
      allocation: '/allocation',
      fpAndA: '/fp-and-a',
      notifications: '/notifications',
    };

    const path = navMap[navId] ?? '/';
    navigate(path);
  };

  const handleLogoClick = () => {
    setIsExpanded(!isExpanded);
  };

  const handleCloseClick = () => {
    setIsExpanded(false);
  };

  // Update body class when sidebar expands/collapses to adjust main content
  useEffect(() => {
    if (isExpanded) {
      document.body.classList.add('sidebar-expanded');
    } else {
      document.body.classList.remove('sidebar-expanded');
    }
    try {
      sessionStorage.setItem('leftSidebarExpanded', isExpanded ? '1' : '0');
    } catch (e) {
      // ignore storage errors
    }
    // Cleanup on unmount
    return () => {
      document.body.classList.remove('sidebar-expanded');
    };
  }, [isExpanded]);

  return (
    <aside className={`left-sidebar ${isExpanded ? 'left-sidebar--expanded' : ''}`}>
      <div className="left-sidebar__container">
        <div className="left-sidebar__header">
          <button
            type="button"
            className="left-sidebar__logo"
            onClick={!isExpanded ? handleLogoClick : undefined}
            style={{ cursor: !isExpanded ? 'pointer' : 'default', background: 'transparent', border: 'none' }}
            aria-pressed={isExpanded}
          >
            {isExpanded ? (
              <div className="left-sidebar__logo-expanded">
                <img src="/icons/ELetter.svg" alt="E" className="logo-letter" />
                <img src="/icons/NLetter.svg" alt="N" className="logo-letter" />
                <img src="/icons/PLetter.svg" alt="P" className="logo-letter" />
                <img src="/icons/LLetter.svg" alt="L" className="logo-letter" />
                <img src="/icons/Logo.svg" alt="logo" className="logo-mark" />
                <img src="/icons/NLetter.svg" alt="N" className="logo-letter" />
              </div>
            ) : (
              <img 
                src="/ENPLAN_Logo.svg" 
                alt="EnPlan Logo" 
                width="24" 
                height="24" 
              />
            )}
          </button>
          {isExpanded && (
            <button className="left-sidebar__close-btn" onClick={handleCloseClick} aria-label="Close navigation">
              <Close size={20} />
            </button>
          )}
        </div>
        <div className="left-sidebar__divider"></div>
        <div className="left-sidebar__top">
            {visibleNavIcons.map(({ navId, icon, tooltip }) => {
              const moduleName = navIdToModuleName[navId] || '';
              const enabled = userEnabledModules.has(moduleName);
              return (
                <NavIcon
                  key={navId}
                  icon={icon}
                  tooltip={tooltip}
                  active={activeIcon === navId}
                  disabled={!enabled}
                  onClick={() => handleNavClick(navId)}
                  isExpanded={isExpanded}
                />
              );
            })}
        </div>
        <div className="left-sidebar__bottom">
          {isExpanded && <div className="left-sidebar__divider"></div>}
          <div className="left-sidebar__notification-container">
            <NavIcon
              key={notificationIcon.navId}
              icon={notificationIcon.icon}
              tooltip={notificationIcon.tooltip}
              active={activeIcon === notificationIcon.navId}
              onClick={() => handleNavClick(notificationIcon.navId)}
              isExpanded={isExpanded}
            />
          </div>
          {isExpanded && <div className="left-sidebar__divider"></div>}
          <div className="left-sidebar__avatar">
            {isExpanded && userInfo ? (
              <div className="left-sidebar__user-info">
                <img 
                  src="/icons/account_circle_24dp_667085_FILL0_wght400_GRAD0_opsz24.svg" 
                  alt="Profile" 
                  width="28" 
                  height="28"
                  className="left-sidebar__profile-icon"
                />
                <div className="left-sidebar__user-details">
                  <div className="left-sidebar__user-name">
                    {userInfo.firstName} {userInfo.lastName}
                  </div>
                  <div className="left-sidebar__user-email">
                    {userInfo.email}
                    <ChevronRight size={14} className="left-sidebar__email-chevron" />
                  </div>
                </div>
              </div>
            ) : (
              <ActionButton
                icon={<Avatar sx={{ width: 28, height: 28 }} />}
                onClick={(e: React.MouseEvent<HTMLElement>) => setProfileAnchor(e.currentTarget as HTMLElement)}
                disableRipple={false}
                sx={{ maxWidth: '28px', minWidth: '28px', padding: 0 }}
                buttonProps={{
                  'aria-label': 'Profile',
                  'aria-controls': profileAnchor ? 'profile-menu' : undefined,
                  'aria-haspopup': 'true'
                }}
              />
            )}
            {!isExpanded && <ProfileMenu anchorEl={profileAnchor} onClose={() => setProfileAnchor(null)} />}
          </div>
          {isExpanded && (
            <>
              <div className="left-sidebar__divider"></div>
              <div className="left-sidebar__footer">
                <div className="left-sidebar__company-info">
                  Enplan is registered trademark of iQGateway Pvt. Ltd.
                </div>
                <div className="left-sidebar__company-info">
                  ©2025 All Rights Reserved, iQGateway Pvt. Ltd.
                </div>
                <div className="left-sidebar__legal-links">
                  Legal • Terms • Privacy
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

export default LeftSidebar;

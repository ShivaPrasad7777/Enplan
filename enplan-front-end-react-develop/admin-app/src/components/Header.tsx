import React, { useMemo } from 'react';
import './Header.scss';
import CommonHeader, { NavItem } from 'commonApp/Header';
import { useLocation, Link } from 'react-router-dom';

interface UserPermissions {
  activeModule?: string;
  activeSubmodule?: string;
  enabledModules?: string[];
  selectedPermissions?: string[];
}

const allNavItems: NavItem[] = [
  { id: 'entity-setup', label: 'Entity Setup', path: '/admin/entity-setup' },
  { id: 'template', label: 'Template', path: '/admin/template' },
  { id: 'settings', label: 'Settings', path: '/admin/settings-and-config' },
  { id: 'infrastructure', label: 'Infrastructure', path: '/admin/infrastructure' },
  { id: 'user-management', label: 'User Management', path: '/admin/user-management' },
  { id: 'workflows', label: 'Workflows', path: '/admin/workflows' },
  { id: 'dashboards', label: 'Dashboards', path: '/admin/dashboards' },
];

const getUserPermissions = (): UserPermissions | null => {
  try {
    const permissionsStr = sessionStorage.getItem('userPermissions');
    if (permissionsStr) {
      return JSON.parse(permissionsStr) as UserPermissions;
    }
  } catch (error) {
    console.error('Error parsing user permissions:', error);
  }
  return null;
};

const Header: React.FC = () => {
  // current route location used for conditional header and subtab rendering
  const location = useLocation();

  const navItems = useMemo(() => {
    // start by checking the current pathname for planning routes
    let isPlanningPath = location.pathname.includes('/planning-entity-setup');
    try {
      // micro-frontend coordination: a host flag in sessionStorage can
      // force the header into "planning" mode even if the pathname
      // does not contain the planning route.
      const flag = sessionStorage.getItem('planningHeaderHost');
      // read stored planning entity path (used later to build links);
      // reading here ensures any side-effectful setup is triggered.
      sessionStorage.getItem('planningEntityPath');
      if (flag === 'true') {
        // respect the host flag and treat the header as planning mode
        isPlanningPath = true;
      }
    } catch (e) {
      // ignore session storage errors in SSR/test env
    }

    // If inside planning entity setup routes (or microfrontend requested host header), show a single top-level tab
    if (isPlanningPath) {
      // When the planning UI is active we must avoid linking the top-level
      // "Planning Entity Setup" tab back to the entity list root
      // (`/admin/entity-setup`). Prefer an explicit stored planning path
      // (used by micro-frontends), then the current location, and only
      // as a last resort fall back to the list root. This preserves the
      // current location so clicking the active tab does not navigate away.
      let storedPlanningPath: string | null = null;
      try {
        storedPlanningPath = sessionStorage.getItem('planningEntityPath');
      } catch (e) {
        storedPlanningPath = null;
      }

      const navPath = storedPlanningPath ?? location.pathname ?? '/admin/entity-setup';
      return [
        { id: 'planning-entity-setup', label: 'Planning Entity Setup', path: navPath } as NavItem,
      ];
    }

    const permissions = getUserPermissions();
    const selectedPermissions = permissions?.selectedPermissions ?? [];
    const hasSettingsPermission = selectedPermissions.includes('ALLOW_SOC');
    return allNavItems.filter(item => (item.id === 'settings' ? hasSettingsPermission : true));
  // Recompute `navItems` only when the route's pathname changes.
  // We intentionally depend on `location.pathname` to avoid
  // unnecessary recomputation when other parts of `location`
  // (like `search` or `hash`) change.
  }, [location.pathname]);

  // RightContent: when on planning routes show the Modules sub-tab and highlight it
  let planningFlag = false;
  let planningEntityPath: string | undefined;
  try {
    planningFlag = sessionStorage.getItem('planningHeaderHost') === 'true';
    planningEntityPath = sessionStorage.getItem('planningEntityPath') ?? undefined;
  } catch (e) {
    planningFlag = false;
    planningEntityPath = undefined;
  }

  /**
   * Flag indicating whether the planning UI should be shown.
   * - true when the current route includes `/planning-entity-setup`.
   * - true when a micro-frontend host has requested planning header mode
   *   via the `planningHeaderHost` sessionStorage flag.
   */
  const isPlanningVisible = location.pathname.includes('/planning-entity-setup') || planningFlag;

  /**
   * Destination for the Modules link used in the planning subtabs.
   * Priority:
   * 1. `planningEntityPath` from sessionStorage (if set).
   * 2. current `location.pathname` when on a planning route.
   * 3. root (`'/'`) as a sensible fallback.
   */
  const modulesLinkTo = planningEntityPath ?? (location.pathname.includes('/planning-entity-setup') ? location.pathname : '/');

  // We render the Modules sub-tab only in the area below the main header.
  // Do not render an inline "Modules" link inside the header RightContent
  // to avoid a duplicate link appearing in the top-right of the header.
  const RightContent = undefined;

  // persist or cleanup session flags for micro-frontend coordination
  try {
    if (location.pathname.includes('/planning-entity-setup')) {
      sessionStorage.setItem('planningHeaderHost', 'true');
    } else if (!planningFlag) {
      sessionStorage.removeItem('planningHeaderHost');
      sessionStorage.removeItem('planningEntityPath');
    }
  } catch (e) {
    // ignore session storage errors in SSR/test env
  }

  return (
    <>
      <CommonHeader navItems={navItems} className="header" RightContent={RightContent} />
      {isPlanningVisible && (
        <div className="planning-subtabs-below">
          {/* Layout container: horizontal row with spacing and vertical centering */}
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {/* Link to modules view.
                - `to`: destination URL stored in `modulesLinkTo`
                - `className`: adds 'active' when current path includes '/modules'
                - inline `style`: removes underline and uses accent color when active */}
            <Link
              to={modulesLinkTo}
              className={modulesLinkTo.includes('/modules') ? 'subtab active' : 'subtab'}
              style={{
                textDecoration: 'none',
                color: modulesLinkTo.includes('/modules') ? '#0070f3' : '#333'
              }}
            >
              Modules
            </Link>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;

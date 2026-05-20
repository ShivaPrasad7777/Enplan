import React from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import PlanningModules from './PlanningModules';
import { planningEntitySetupStyles, planningEntitySetupSubTabs } from '../../constants/planningEntitySetupConstants';
import { createTabStyles } from '../../utils/tabUtils';

// Helper function to determine active sub-tab from URL pathname
const getActiveSubTabFromPath = (pathname: string): number => {
  const pathSegments = pathname.split('/').filter(Boolean);

  // Find the index of 'planning-entity-setup' in the path
  const planningIndex = pathSegments.findIndex(seg => seg === 'planning-entity-setup');

  // If we're in the planning-entity-setup section, check the next segment after entityId
  if (planningIndex !== -1 && pathSegments.length > planningIndex + 2) {
    const subTabSegment = pathSegments[planningIndex + 2];

    // Try to match the subTabSegment against configured sub-tabs
    for (const tab of planningEntitySetupSubTabs) {
      const normalizedLabel = tab.label.toLowerCase().replace(/\s+/g, '-');
      if (normalizedLabel === subTabSegment || tab.label.toLowerCase() === subTabSegment) {
        return tab.index;
      }
    }
  }

  // Default to first tab (Modules) when no match
  return planningEntitySetupSubTabs[0]?.index ?? 0;
};

// Component that wraps sub-tab content with navigation bar
const SubTabbedLayout: React.FC<{
  children: React.ReactNode;
  onSubTabClick: (index: number) => void;
  entityId?: string;
}> = ({
  children,
  onSubTabClick,
  entityId,
}) => {
  const location = useLocation();
  
  // Calculate active sub-tab based on current location
  const activeSubTab = getActiveSubTabFromPath(location.pathname);

  // If host (admin) header is handling the Planning tab, hide local headers to avoid duplication
  let hideLocalHeader = false;
  try {
    hideLocalHeader = sessionStorage.getItem('planningHeaderHost') === 'true';
  } catch (e) {
    hideLocalHeader = false;
  }

  // Previously we offset by 90px (host header + host subtab). Updated to 37px per new layout.
  const topOffset = hideLocalHeader ? '37px' : undefined;

  return (
    <Container
      maxWidth={false}
      disableGutters
      sx={{
        ...planningEntitySetupStyles.container,
        position: 'relative',
        pt: topOffset,
      }}
      data-entity-id={entityId}
    
    >
      <Box sx={planningEntitySetupStyles.contentBox}>
        {/* Only render local main nav/subtabs when host header is NOT providing Planning header */}
        {!hideLocalHeader && (
          <>
            <Box sx={planningEntitySetupStyles.navigationBar}>
              <Box sx={planningEntitySetupStyles.navigationLeft}>
                <Box sx={planningEntitySetupStyles.tabContainer}>
                  <Box
                    sx={createTabStyles(true, '-18px', { hover: false, underlineUseWidth: true })}
                  >
                    Planning Entity Setup
                  </Box>
                </Box>
              </Box>
            </Box>

            <Box sx={planningEntitySetupStyles.navigationBar}>
              <Box sx={planningEntitySetupStyles.navigationLeft}>
                <Box sx={planningEntitySetupStyles.tabContainer}>
                  {/* Render configured sub-tabs: mapping over planningEntitySetupSubTabs to produce clickable tabs.
                      - `label`: displayed tab text
                      - `index`: used as key and to determine active state
                      - `marginLeft`: spacing applied to createTabStyles
                      Each tab uses `createTabStyles` to style the active/inactive state and
                      calls `onSubTabClick(index)` when clicked to navigate. */}
                  {planningEntitySetupSubTabs.map(({ label, index, marginLeft }) => (
                    <Box
                      key={index}
                      /* Active state styling + margin and interaction options */
                      sx={createTabStyles(activeSubTab === index, marginLeft, { hover: true, underlineUseWidth: true })}
                      /* Navigate to the selected sub-tab when clicked */
                      onClick={() => onSubTabClick(index)}
                    >
                      {label}
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </>
        )}

        {/* Main Content Area */}
        <Box sx={planningEntitySetupStyles.tabContent}>
          {children}
        </Box>
      </Box>
    </Container>
  );
};

// Component to handle redirects for unknown or root sub-routes.
// It resolves the current entityId from the URL and redirects
// the user to the default "modules" sub-route for that entity.
const RedirectToModules: React.FC = () => {
  const location = useLocation();

  // Build the target redirect path based on the current pathname.
  // Example: /entitySetup/planning-entity-setup/123 -> /entitySetup/planning-entity-setup/123/modules
  const getRedirectPath = (): string => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const planningIndex = pathSegments.findIndex(seg => seg === 'planning-entity-setup');

    // If we found the planning-entity-setup segment and there is a following segment,
    // treat that next segment as the entityId. Otherwise leave entityId empty.
    const entityId = planningIndex !== -1 && pathSegments.length > planningIndex + 1
      ? pathSegments[planningIndex + 1]
      : '';

    return `/entitySetup/planning-entity-setup/${entityId}/modules`;
  };

  // Use <Navigate> to perform a client-side redirect to the resolved modules route.
  return <Navigate to={getRedirectPath()} replace />;
};

const PlanningEntitySetup: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Extract entityId from the current URL path so we can construct sub-route links.
  // Path format expected: /entitySetup/planning-entity-setup/:entityId/...
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const planningIndex = pathSegments.findIndex(seg => seg === 'planning-entity-setup');
  let entityId = '';
  if (planningIndex !== -1 && pathSegments.length > planningIndex + 1) {
    entityId = pathSegments[planningIndex + 1];
  }

  // Handler for clicks on sub-tabs. It computes the target path for the selected
  // sub-tab (currently only index 0 -> "modules") and navigates there.
  const handleSubTabClick = (index: number) => {
    // Guard: ensure navigate is available and we have an entityId to target.
    if (!navigate || !entityId) {
      console.warn('Navigate function or entityId is not available');
      return;
    }

    try {
      let targetPath: string;

      // Map each sub-tab index to its route. Index 0 -> modules.
      if (index === 0) {
        targetPath = `/entitySetup/planning-entity-setup/${entityId}/modules`;
      } else {
        // No-op for future sub-tabs until they're implemented.
        return;
      }

      // Use replace to avoid growing the history stack for internal tab navigation.
      navigate(targetPath, { replace: true });
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  return (
    <SubTabbedLayout onSubTabClick={handleSubTabClick} entityId={entityId}>
      <Routes>
        {/* Concrete route for the Modules sub-tab */}
        <Route path="modules" element={<PlanningModules />} />
        {/* Fallback: any unmatched sub-route redirects to the modules view */}
        <Route path="*" element={<RedirectToModules />} />
      </Routes>
    </SubTabbedLayout>
  );
};

export default PlanningEntitySetup;

import React from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import HomeContent from './HomeContent';
import TransactionalMaster from './TransactionalMaster';
import AddNewMaster from './AddNewMaster';
import EditMaster from './EditMaster';
import DuplicateMaster from './DuplicateMaster';
import ViewMaster from './ViewMaster';
import TabPanel from '../../components/TabPanel';
import MasterTabbedLayout from '../../components/MasterTabbedLayout';

// Helper function to determine active tab from URL pathname
const getActiveTabFromPath = (pathname: string): number => {
  const pathSegments = pathname.split('/').filter(Boolean);
  const lastSegment = pathSegments[pathSegments.length - 1];
  
  if (lastSegment === 'add-new-master') {
    return 1;
  }
  
  // Default to Home tab (for home route or when no specific tab specified)
  return 0;
};

// Use shared MasterTabbedLayout for tabs/navigation

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Handle tab click - navigate to appropriate URL
  const handleTabClick = (index: number) => {
    if (!navigate) {
      console.warn('Navigate function is not available yet');
      return;
    }

    try {
      // Build a prefix based on the current pathname so navigation stays
      // within the host mounting point (e.g. "/masters" or root).
      const segments = location.pathname.split('/').filter(Boolean);
      const homeIdx = segments.indexOf('home');
      const prefix = homeIdx > 0 ? `/${segments.slice(0, homeIdx).join('/')}` : '';

      // Do not navigate when the "Add New Master" tab is clicked. The
      // Add New Master page should only be reached via the Add button
      // in the Home content, not by clicking the tab itself.
      if (index === 1) return;

      let targetPath: string;
      if (index === 0) {
        targetPath = `${prefix}/home`;
      } else {
        return;
      }

      navigate(targetPath, { replace: true });
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Routes>
        {/* Index route - show Home content with tabs */}
        <Route 
          index 
          element={
            <MasterTabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={0} index={0}>
                <HomeContent />
              </TabPanel>
            </MasterTabbedLayout>
          }
        />

        {/* Transactional Master - separate component showing only transactional masters */}
        <Route
          path="transactional"
          element={
            <MasterTabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={0} index={0}>
                <TransactionalMaster />
              </TabPanel>
            </MasterTabbedLayout>
          }
        />
        
        {/* Add New Master route */}
        <Route 
          path="add-new-master" 
          element={
            <MasterTabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={1} index={1}>
                <AddNewMaster />
              </TabPanel>
            </MasterTabbedLayout>
          } 
        />

        {/* Edit Master route */}
        <Route
          path="edit-master/:id"
          element={
            <MasterTabbedLayout onTabClick={handleTabClick}>
              {/* No tab selection for edit, just render EditMaster */}
              <EditMaster />
            </MasterTabbedLayout>
          }
        />

        {/* Duplicate Master route */}
        <Route
          path="duplicate-master/:id"
          element={
            <MasterTabbedLayout onTabClick={handleTabClick}>
              <DuplicateMaster />
            </MasterTabbedLayout>
          }
        />

        {/* View Master route */}
        <Route
          path="view-master/:id"
          element={
            <MasterTabbedLayout onTabClick={handleTabClick}>
              <ViewMaster />
            </MasterTabbedLayout>
          }
        />

        {/* Catch-all route - redirect to home */}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Box>
  );
};

export default HomePage;

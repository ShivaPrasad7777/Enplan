import React from "react";
import { Routes, Route, Outlet, Navigate ,useLocation, useNavigate} from "react-router-dom";
import HomePage from "../pages/master/HomePage";
// Import AddNewMaster to support transaction-master add/edit view inside tabs
import AddNewMaster from "../pages/master/AddNewMaster";
import TransactionalMaster from "../pages/master/TransactionalMaster";
import TransactionMasterGroupPage from "../pages/master/TransactionMasterGroupPage";
import EditMaster from "../pages/master/EditMaster";
import DuplicateMaster from "../pages/master/DuplicateMaster";
import ViewMaster from "../pages/master/ViewMaster";
import MasterTabbedLayout from "../components/MasterTabbedLayout";
import TabPanel from "../components/TabPanel";
import CalendarPage from "../pages/master/CalendarPage";
import LocationPage from "../pages/master/LocationPage";
import MerchandisePage from "../pages/master/MerchandisePage";
import CurrencyPage from "../pages/master/CurrencyPage";
import PricePage from "../pages/master/PricePage";
import SizePage from "../pages/master/SizePage";
import Header from "../components/Header";
import "../styles/layouts.css";

// Wrapper component to render the transactional page inside the shared tabbed layout
const TransactionalRouteWrapper: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleTabClick = (index: number) => {
    // Don't navigate for Add New Master (index 1)
    if (index === 1) return;

    // Determine mount prefix (e.g. "/masters") so navigation stays within the host
    const segments = location.pathname.split('/').filter(Boolean);
    const mountPrefix = segments.length > 0 ? `/${segments[0]}` : '';

    if (index === 0) {
      navigate(`${mountPrefix}/home`, { replace: true });
    }
  };

  return (
    <MasterTabbedLayout onTabClick={handleTabClick}>
      <TabPanel value={0} index={0}>
        <TransactionalMaster />
      </TabPanel>
    </MasterTabbedLayout>
  );
};

// Master layout with Header
const MasterLayout = () => (
  <div className="master-app-container">
    <Header />
    <div className="master-content">
      <Outlet />
    </div>
  </div>
);

const Router = () => (
  <Routes>
    <Route path="/" element={<MasterLayout />}>
      <Route index element={<Navigate to="home" replace />} />
      {/* Home route with nested routes for tabs */}
      <Route path="home/*" element={<HomePage />} />

      {/* Top-level Transactional route so /masters/transactional renders correctly */}
      <Route
        path="transactional"
        element={
          <TransactionalRouteWrapper />
        }
      />

      {/* Transactional-master friendly routes (explicit paths used by transactional table navigation) */}
      <Route path="transaction-master">
        {/* Added transactional-friendly add route that mounts AddNewMaster inside shared tab layout */}
        <Route path="add-new-master" element={
          <MasterTabbedLayout onTabClick={() => {}}>
            <AddNewMaster />
          </MasterTabbedLayout>
        } />
        <Route path="view-master/:id" element={
          <MasterTabbedLayout onTabClick={() => {}}>
            <ViewMaster />
          </MasterTabbedLayout>
        } />
        <Route path="edit-master/:id" element={
          <MasterTabbedLayout onTabClick={() => {}}>
            <EditMaster />
          </MasterTabbedLayout>
        } />
        <Route path="duplicate-master/:id" element={
          <MasterTabbedLayout onTabClick={() => {}}>
            <DuplicateMaster />
          </MasterTabbedLayout>
        } />
      </Route>

      {/* Group routes with optional master subtab parameter */}
      <Route path="calendar">
        <Route index element={<CalendarPage />} />
        <Route path=":table" element={<CalendarPage />} />
      </Route>

      <Route path="location">
        <Route index element={<LocationPage />} />
        <Route path=":table" element={<LocationPage />} />
      </Route>

      <Route path="merchandise">
        <Route index element={<MerchandisePage />} />
        <Route path=":table" element={<MerchandisePage />} />
      </Route>

      <Route path="currency">
        <Route index element={<CurrencyPage />} />
        <Route path=":table" element={<CurrencyPage />} />
      </Route>

      <Route path="price">
        <Route index element={<PricePage />} />
        <Route path=":table" element={<PricePage />} />
      </Route>

      <Route path="size">
        <Route index element={<SizePage />} />
        <Route path=":table" element={<SizePage />} />
      </Route>

      {/* Transaction group routes - for Open functionality */}
      <Route path="transaction">
        {/* Redirect base /transaction to /transactional (list view) */}
        <Route index element={<Navigate to="../transactional" replace />} />
        <Route path=":table" element={<TransactionMasterGroupPage />} />
      </Route>
    </Route>
  </Routes>
);

export default Router;
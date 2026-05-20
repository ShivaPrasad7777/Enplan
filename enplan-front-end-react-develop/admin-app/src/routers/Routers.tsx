import React from "react";
import { createBrowserRouter, Outlet } from "react-router-dom";
import EntitySetupApp from "entitySetupApp/EntitySetupApp";
import UserManagementApp from "userManagementApp/UserManagementApp";
import DataManagementApp from "dataManagementApp/DataManagementApp";
import SettingsAndConfigApp from "settingsAndConfigApp/SettingsAndConfigApp";
import MasterApp from "masterApp/MasterApp";
import LoginHost from "../components/LoginHost";
import Users from "../pages/userManagement/Users";
import UsersFromJava from "../pages/userManagement/UsersFromJava";
import LeftSidebar from "../components/LeftSidebar";
import Header from "../components/Header";
import "../styles/layouts.css";

// Public layout without LeftSidebar (for login and unauthenticated pages)
const PublicLayout = () => (
  <div className="public-app-container">
    <div className="public-content-container">
      <div id="entity-app-container" className="public-content">
        <Outlet />
      </div>
    </div>
  </div>
);


const BaseLayout = () => (
  <div className="app-container">
    <LeftSidebar />
    <div className="content-container">
      <div id = "entity-app-container" className="base-content">
        <Outlet />
      </div>
    </div>
  </div>
);

// Admin layout with Header and LeftSidebar
const AdminLayout = () => (
  <div className="app-container">
    <LeftSidebar />
    <div className="content-container">
      <Header />
      <div id = "entity-app-container" className="admin-content">
        <Outlet />
      </div>
    </div>
  </div>
);

export const router = createBrowserRouter([
  // Public/login routes: mount the LoginHost at root so "/" shows login.
  // NOTE: This was changed from '/login/*' to '/' so the LoginHost
  // becomes the top-level entry for unauthenticated access. Application
  // routes were moved off '/' (see '/home') to avoid route capture by login.
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <LoginHost />,
      },
      // Let the Login microfrontend handle its own internal routing
      { path: "*", element: <LoginHost /> },
    ],
  },

  // Application routes — expose each app at top-level using BaseLayout.
  // NOTE: The application root was moved from '/' to '/home' so the
  // main app UI (LeftSidebar + content) does not conflict with the
  // LoginHost mounted at the root path.
  {
    path: "/home",
    element: <BaseLayout />,
    children: [
      {
        index: true,
        element: (() => {
          try {
            const raw = sessionStorage.getItem('loggedInUser');
            if (raw) {
              const obj = JSON.parse(raw);
              const first = obj?.firstName ?? '';
              const last = obj?.lastName ?? '';
              const name = `${first} ${last}`.trim();
              if (name) return <div style={{ padding: '20px' }}>{`Welcome to EnPlan-2.0, ${name}`}</div>;
            }
          } catch (e) {
            // ignore and fall back to default
          }
          return <div style={{ padding: '20px' }}>Welcome to EnPlan-2.0</div>;
        })(),
      },
    ],
  },
  // The following routes each represent an individual top-level application
  // exposed under its own path. Each one mounts `BaseLayout` so the
  // LeftSidebar and application content render for that app. These were
  // split out from the root to avoid conflicting with the LoginHost at '/'.
  {
    path: "/data-management/*",
    element: <BaseLayout />,
    children: [
      { path: "*", element: <DataManagementApp /> },
    ],
  },
  {
    path: "/masters/*",
    element: <BaseLayout />,
    children: [
      { path: "*", element: <MasterApp /> },
    ],
  },
  {
    path: "/help",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>Help & Support</div> }],
  },
  {
    path: "/budgeting",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>Budgeting</div> }],
  },
  {
    path: "/inventory",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>Inventory / OTB</div> }],
  },
  {
    path: "/assortment",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>Assortment</div> }],
  },
  {
    path: "/allocation",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>Allocation & Replenishment</div> }],
  },
  {
    path: "/fp-and-a",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>FP & A</div> }],
  },
  {
    path: "/notifications",
    element: <BaseLayout />,
    children: [{ index: true, element: <div>Notifications</div> }],
  },
  {
    path: "/users",
    element: <BaseLayout />,
    children: [{ index: true, element: <Users /> }],
  },
  {
    path: "/java-users",
    element: <BaseLayout />,
    children: [{ index: true, element: <UsersFromJava /> }],
  },

  // Admin section with header (mounted at /admin/*)
  {
    path: "/admin/*",
    element: <AdminLayout />,
    children: [
      {
        index: true,
        element: <div>Admin Dashboard</div>,
      },
      {
        path: "users",
        element: <Users />
      },
      {
        path: "java-users",
        element: <UsersFromJava />
      },
      {
        path: "entity-setup/*",
        element:<EntitySetupApp /> 
      },
      // Adding header navigation items under admin layout
      {
        path: "template",
        element: <div>Template Page</div>,
      },
      {
        path: "settings-and-config/*",
        element: <SettingsAndConfigApp />,
      },
      {
        path: "infrastructure",
        element: <div>Infrastructure Page</div>,
      },
      {
        path: "user-management/*",
        element: <UserManagementApp />,
      },
      {
        path: "workflows",
        element: <div>Workflows Page</div>,
      },
      {
        path: "dashboards",
        element: <div>Dashboards Page</div>,
      }
    ]
  },
  
]);

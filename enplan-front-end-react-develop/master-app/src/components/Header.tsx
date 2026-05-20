import React, { useMemo } from 'react';
import CommonHeader, { NavItem } from 'commonApp/Header';
import './Header.scss';

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', path: 'home' },
  { id: 'calendar', label: 'Calendar', path: 'calendar' },
  { id: 'location', label: 'Location', path: 'location' },
  { id: 'merchandise', label: 'Merchandise', path: 'merchandise' },
  { id: 'currency', label: 'Currency', path: 'currency' },
  { id: 'price', label: 'Price', path: 'price' },
  { id: 'size', label: 'Size', path: 'size' },
  // Transaction Master tab - matches both /transactional and /transaction/:table for highlighting
  // Clicking navigates to 'transaction' which redirects to 'transactional' (see Routers.tsx)
  { id: 'transaction', label: 'Transactional Master', path: 'transaction' }
];

const Header: React.FC = () => {
  const items = useMemo(() => navItems, []);
  return <CommonHeader navItems={items} className="header" />;
};

export default Header;

import React from 'react';
import { useLocation } from 'react-router-dom';

const MockHeader = ({ navItems, className, RightContent }: any) => {
  const location = useLocation();
  const underlineRef = React.useRef<any>(null);

  React.useEffect(() => {
    const active = navItems && navItems.find((item: any) => location.pathname?.startsWith(item.path));
    const activeEl = active ? document.querySelector(`[data-nav-id="${active.id}"]`) : null;
    const underline = underlineRef.current;
    if (!underline) return;
    if (!activeEl) {
      underline.style.opacity = '0';
      return;
    }
    const rect = (activeEl as HTMLElement).getBoundingClientRect?.() || { left: 0, width: 0 };
    underline.style.transform = `translateX(${rect.left}px)`;
    underline.style.width = `${rect.width}px`;
    underline.style.opacity = '1';
  }, [navItems, location && location.pathname]);

  return (
    <div className={className}>
      <ul>
        {navItems && navItems.map((item: any) => (
          <li key={item.id} className={`nav-item ${location.pathname?.startsWith(item.path) ? 'active' : ''}`} data-nav-id={item.id}>{item.label}</li>
        ))}
      </ul>
      <div className="header-divider" />
      <div className="icons">
        <img alt="Calendar" src="cal.png" className="icon-item" />
        <img alt="Fullscreen" src="fs.png" className="icon-item" />
        <div className="icon-item"><svg /></div>
        <div className="icon-item"><svg /></div>
      </div>
      <div className="header-underline" ref={underlineRef} />
      {RightContent}
    </div>
  );
};

export default MockHeader;
export const NavItem = {};

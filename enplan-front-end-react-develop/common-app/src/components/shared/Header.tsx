import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import HeaderIcons from './HeaderIcons';

export interface NavItem {
  id: string;
  label: string;
  path: string;
}

interface Props {
  navItems: NavItem[];
  className?: string;
  RightContent?: React.ReactNode;
}

const Header: React.FC<Props> = ({ navItems, className = 'header', RightContent }) => {
  const location = useLocation();
  const [activeItem, setActiveItem] = useState<string>('');
  const headerRef = useRef<HTMLDivElement | null>(null);
  const underlineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const found = navItems.find(item => location.pathname.includes(item.path));
    setActiveItem(found ? found.id : '');
  }, [location.pathname, navItems]);

  useEffect(() => {
    try {
      document.body.classList.add('underline-ready');
    } catch (e) {
      // ignore (SSR / test)
    }
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const underline = underlineRef.current;
    if (!header || !underline) return;

    const activeEl = header.querySelector(`[data-nav-id="${activeItem}"]`);
    if (!activeEl) {
      underline.style.opacity = '0';
      return;
    }

    const rect = (activeEl as HTMLElement).getBoundingClientRect();
    const headerRect = header.getBoundingClientRect();

    const left = rect.left - headerRect.left;
    const width = rect.width;

    underline.style.transition = 'none';
    underline.style.transform = `translateX(${left}px)`;
    underline.style.width = `${width}px`;
    underline.style.opacity = '1';
  }, [activeItem]);

  return (
    <div className={className} ref={headerRef}>
      <div className={`${className}-left`}>
        <nav className={`${className}-nav`}>
          <ul className="nav-list">
            {navItems.map(item => (
              <li
                key={item.id}
                data-nav-id={item.id}
                className={`nav-item${activeItem === item.id ? ' active' : ''}`}
              >
                <Link to={item.path} onClick={() => setActiveItem(item.id)}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className={`${className}-underline`} ref={underlineRef} aria-hidden="true" />
      </div>
      <div className={`${className}-right`}>
        {RightContent ?? <HeaderIcons />}
      </div>
    </div>
  );
};

export default Header;

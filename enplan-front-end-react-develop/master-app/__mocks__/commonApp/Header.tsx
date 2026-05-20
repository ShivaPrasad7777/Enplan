import React from 'react';

const MockHeader = (props: any) => {
  const navJson = JSON.stringify(props.navItems || []);
  return (
    React.createElement('div', {
      'data-testid': 'common-header',
      'data-class': props.className,
      'data-nav-count': props.navItems?.length,
      'data-nav-items': navJson,
    })
  );
};

export default MockHeader;
export const NavItem = {};

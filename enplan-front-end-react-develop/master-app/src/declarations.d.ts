declare module 'commonApp/common' {
  import * as React from 'react';
  export const ENPLLogo: React.ComponentType<any>;
  export default {} as any;
}

declare module 'commonApp/iconUtils' {
  type GetIconUrl = ((iconName: string) => string) & { resolveCommonBase?: () => string };
  const getIconUrl: GetIconUrl;
  export function resolveCommonBase(): string;
  export default getIconUrl;
}

declare module "commonApp/Header" {
  export interface NavItem {
    id: string;
    label: string;
    path: string;
  }

  interface HeaderProps {
    navItems: NavItem[];
    className?: string;
    RightContent?: React.ReactNode;
  }

  const Header: React.FC<HeaderProps>;
  export default Header;
}

declare module "commonApp/*" {
    const Component: React.ComponentType<any>;
    export default Component;
    // Named exports for ButtonComposer
    export type ComposerButton = {
      id?: string | number;
      icon?: React.ReactNode;
      text?: React.ReactNode;
      variant?: 'icon-only' | 'icon-text' | 'text-only';
      onClick?: (e?: React.MouseEvent) => void;
      disabled?: boolean;
      dividerAfter?: boolean;
      actionVariant?: 'validate' | 'setup' | 'prototype';
      sx?: any;
      textColor?: string;
      iconColor?: string;
      bgColor?: string;
      hoverBg?: string;
      width?: string | number;
      height?: string | number;
      padding?: string | number;
      contentSx?: any;
      textSx?: any;
      iconSx?: any;
      disableRipple?: boolean;
      tooltip?: string;
      tooltipPlacement?: 'bottom' | 'top' | 'left' | 'right';
      tooltipArrow?: boolean;
      tooltipFollowCursor?: boolean;
    };
}

declare module "commonApp" {
    export * from "commonApp/*";
}

declare module "adminApp/*" {
    const Component: React.ComponentType<any>;
    export default Component;
}

declare module "adminApp" {
    export * from "adminApp/*";
}

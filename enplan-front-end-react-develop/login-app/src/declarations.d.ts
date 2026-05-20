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
declare module "commonApp/*" {
    const Component: React.ComponentType<any>;
    export default Component;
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

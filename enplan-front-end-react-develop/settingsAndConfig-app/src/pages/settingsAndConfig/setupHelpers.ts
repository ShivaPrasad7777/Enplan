import { SxProps } from '@mui/system';

export function getBasePathFromPathname(pathname: string): string {
  const pathSegments = pathname.split('/').filter(Boolean);
  const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');
  if (isAdminApp) return '/admin/settings-and-config';
  if (pathSegments.includes('settings-and-config')) return '/settings-and-config';
  return '';
}

export const isValidEmail = (s: string) => {
  if (!s) return false;
  if (s.length > 254) return false;
  if (s.indexOf(' ') !== -1) return false;
  const atIdx = s.indexOf('@');
  if (atIdx <= 0) return false;
  const local = s.slice(0, atIdx);
  const domain = s.slice(atIdx + 1);
  if (!local || !domain) return false;
  if (domain.indexOf('.') === -1) return false;
  if (local.length > 64 || domain.length > 253) return false;
  return true;
};

export const isValidPortStr = (s: string) => {
  if (!s) return false;
  if (s.length > 5) return false;
  if (!/^\d+$/.test(s)) return false;
  const n = Number(s);
  return Number.isInteger(n) && n >= 1 && n <= 65535;
};

export function getFlexBetweenContainerStyles(): SxProps {
  return {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  };
}

export function getActionButtonStyles(options?: { width?: string; minWidth?: string; height?: string }): SxProps {
  const width = options?.width ?? '92px';
  const minWidth = options?.minWidth;
  const height = options?.height ?? '22px';
  const base: any = {
    position: 'relative',
    width,
    height,
    background: 'inherit',
    backgroundColor: 'rgba(0, 111, 230, 1)',
    border: 'none',
    borderRadius: '4px',
    boxShadow: 'none',
    textTransform: 'none',
    px: 1.5,
    transition: 'background-color 0.2s ease',
    cursor: 'pointer',
    '&:hover': {
      backgroundColor: 'rgba(0, 81, 171, 1)',
      boxShadow: 'none',
    },
    '&:disabled': {
      backgroundColor: 'rgba(120, 172, 244, 1)',
      cursor: 'not-allowed',
    },
  };
  if (minWidth) base.minWidth = minWidth;
  return base;
}

export function getButtonContentStyles(): SxProps {
  return {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
    gap: '8px',
  };
}

export function getButtonTextStyles(): SxProps {
  return {
    fontFamily: "'Inter18pt-Medium', 'Inter 18pt Medium', 'Inter 18pt', sans-serif",
    fontWeight: 500,
    fontStyle: 'normal',
    fontSize: '12px',
    color: '#D0F0FF',
    lineHeight: '20px',
  };
}

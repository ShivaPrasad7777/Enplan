import { useLocation } from 'react-router-dom';

const useBasePath = (): string => {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');

  if (isAdminApp) {
    return '/admin/settings-and-config';
  } else if (pathSegments.includes('settings-and-config')) {
    return '/settings-and-config';
  } else {
    return '';
  }
};

export default useBasePath;

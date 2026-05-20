import { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const useMasterNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const getPrefix = useCallback(() => {
    try {
      const segments = location.pathname.split('/').filter(Boolean);
      const homeIdx = segments.indexOf('home');
      // Detect transactional mount so prefix computation works for transactional routes
      const transactionalIdx = segments.indexOf('transactional');
      let stopIdx = -1;
      if (homeIdx > -1) {
        stopIdx = homeIdx;
      } else if (transactionalIdx > -1) {
        stopIdx = transactionalIdx;
      }
      return stopIdx > 0 ? `/${segments.slice(0, stopIdx).join('/')}` : '';
    } catch (err) {
      console.error('Failed to compute prefix for navigation', err);
      return '';
    }
  }, [location.pathname]);

  const goToAddNew = useCallback(() => {
    try {
      const prefix = getPrefix();
      // Initialize segments array that will hold pathname parts
      let segments: string[] = [];
      // Attempt to split current pathname into segments safely
      try {
        // Extract non-empty path segments from the current location
        segments = (location.pathname || '').split('/').filter(Boolean);
      } catch (e) {
        // Safe fallback if location.pathname.split throws for any reason
        segments = [];
      }

      // Determine the last path segment to detect transactional mount
      const lastSegment = segments[segments.length - 1];
      // Flag whether current mount is the transactional section
      const isTransactionalMount = lastSegment === 'transactional';
      // Choose route base depending on whether we're on transactional mount
      const routeBase = isTransactionalMount ? 'transaction-master' : 'home';
      // Navigate to the appropriate add-new route under the detected base
      navigate(`${prefix}/${routeBase}/add-new-master`);
    } catch (err) {
      console.error('Navigation to Add New Master failed', err);
    }
  }, [navigate, getPrefix]);

  // Allow optional `master` object to be passed so callers can provide
  // the full row data as navigation state (used to preserve isPredefined etc.)
  const goToView = useCallback((id: string | number, master?: any) => {
    try {
      const prefix = getPrefix();
      const segments = location.pathname.split('/').filter(Boolean);
      // Choose route base depending on whether we're in a transactional area
      const isTransactional = segments.includes('transactional');
      const routeBase = isTransactional ? 'transaction-master' : 'home';
      const url = `${prefix}/${routeBase}/view-master/${encodeURIComponent(String(id))}`;
      if (master) {
        navigate(url, { state: { master } });
      } else {
        navigate(url);
      }
    } catch (err) {
      console.error('View navigation failed', err);
    }
  }, [navigate, getPrefix, location.pathname]);

  // Accept optional `master` to pass in navigation state when present
  const goToEdit = useCallback((id: string | number, master?: any) => {
    try {
      const prefix = getPrefix();
      // Use current pathname to detect transactional context for edit routes
      const segments = location.pathname.split('/').filter(Boolean);
      const isTransactional = segments.includes('transactional');
      const routeBase = isTransactional ? 'transaction-master' : 'home';
      const url = `${prefix}/${routeBase}/edit-master/${encodeURIComponent(String(id))}`;
      if (master) {
        navigate(url, { state: { master } });
      } else {
        navigate(url);
      }
    } catch (err) {
      console.error('Edit navigation failed', err);
    }
  }, [navigate, getPrefix, location.pathname]);

  // Accept optional `master` to pass in navigation state when present
  const goToDuplicate = useCallback((id: string | number, master?: any) => {
    try {
      const prefix = getPrefix();
      // Use current pathname to detect transactional context for duplicate routes
      const segments = location.pathname.split('/').filter(Boolean);
      const isTransactional = segments.includes('transactional');
      const routeBase = isTransactional ? 'transaction-master' : 'home';
      const url = `${prefix}/${routeBase}/duplicate-master/${encodeURIComponent(String(id))}`;
      if (master) {
        navigate(url, { state: { master } });
      } else {
        navigate(url);
      }
    } catch (err) {
      console.error('Duplicate navigation failed', err);
    }
  }, [navigate, getPrefix, location.pathname]);

  const goToOpen = useCallback((master: any) => {
    try {
      if (!master) return;
      const groupRaw = master.group ?? '';
      const groupPath = String(groupRaw).trim().toLowerCase().replace(/\s+/g, '-');
      const tableName = master.masterName ?? master.TableName ?? master.tablename ?? '';
      const prefix = getPrefix();
      const target = `${prefix}/${groupPath}`;
      navigate(`${target}/${encodeURIComponent(String(tableName))}`);
    } catch (err) {
      console.error('Open navigation failed', err);
    }
  }, [navigate, getPrefix]);

  return {
    goToAddNew,
    goToView,
    goToEdit,
    goToDuplicate,
    goToOpen
  };
};

export default useMasterNavigation;

import React, { useMemo } from 'react';
import { useParams, Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/configureStore';
import EmailIntegrationsView from './EmailIntegrationsView';
import MobileNotificationsView from './MobileNotificationsView';
import ChannelIntegrationsView from './ChannelIntegrationsView';

const NotificationViewRouter: React.FC = () => {
  const params = useParams<{ notificationTypeId: string }>();
  const notificationTypeId = params.notificationTypeId;

  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);

  const notificationType = useMemo(() => {
    return notificationTypes.find(nt => String(nt.id) === String(notificationTypeId));
  }, [notificationTypes, notificationTypeId]);

  const name = (notificationType?.notification_type ?? '').toLowerCase();

  const location = useLocation();

  // If this is a system notification and we are on the view route,
  // redirect to the configure route with state to open in edit mode.
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const baseIsAdmin = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');
  let basePath = '';
  if (baseIsAdmin) {
    basePath = '/admin/settings-and-config';
  } else if (pathSegments.includes('settings-and-config')) {
    basePath = '/settings-and-config';
  }

  if (name.includes('system') || name.includes('system notification')) {
    return (
      <Navigate
        to={`${basePath}/notification/${notificationTypeId}/configure`}
        replace
        state={{ editMode: true }}
      />
    );
  }

  if (name.includes('mobile') || name.includes('sms') || name.includes('whatsapp')) {
    return <MobileNotificationsView />;
  }

  if (name.includes('channel') || name.includes('slack') || name.includes('teams')) {
    return <ChannelIntegrationsView />;
  }

  // Default to email integrations view
  return <EmailIntegrationsView />;
};

export default NotificationViewRouter;

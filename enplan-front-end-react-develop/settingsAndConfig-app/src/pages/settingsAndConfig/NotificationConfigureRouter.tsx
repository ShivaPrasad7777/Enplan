import React, { Suspense, useMemo } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/configureStore';

// Lazy imports for setup pages
const SetupSMTP = React.lazy(() => import('./SetupSMTP'));
const SetupChannelIntegration = React.lazy(() => import('./SetupChannelIntegration'));
const SetupMobileNotification = React.lazy(() => import('./SetupMobileNotification'));
const ConfigureSystemNotification = React.lazy(() => import('./ConfigureSystemNotification'));

const NotificationConfigureRouter: React.FC = () => {
  const params = useParams<{ notificationTypeId: string }>();
  const location = useLocation();
  const notificationTypeId = params.notificationTypeId;

  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);

  // Find notification type by id or by name if id is not numeric
  const notificationType = useMemo(() => {
    if (!notificationTypeId) return undefined;
    let found = notificationTypes.find(t => String(t.id) === String(notificationTypeId));
    if (!found && isNaN(Number(notificationTypeId))) {
      found = notificationTypes.find(t => (t.notification_type ?? '').toLowerCase().includes(notificationTypeId.toLowerCase()));
    }
    // Fallback: find a channel type
    if (!found) {
      found = notificationTypes.find(t => (t.notification_type ?? '').toLowerCase().includes('channel'));
    }
    return found;
  }, [notificationTypes, notificationTypeId]);

  const typeName = (notificationType?.notification_type ?? '').toLowerCase();

  // If this is a channel notification type, render SetupChannelIntegration
  if (typeName.includes('channel')) {
    return (
      <Suspense fallback={<div></div>}>
        <SetupChannelIntegration />
      </Suspense>
    );
  }

  // If this is a system notification type, render ConfigureSystemNotification
  if (typeName.includes('system') || typeName.includes('system notification')) {
    return (
      <Suspense fallback={<div></div>}>
        <ConfigureSystemNotification />
      </Suspense>
    );
  }

  // If location state explicitly requests a mobile provider (from Edit action), prefer that
  const providerTypeFromState = (location.state as { providerType?: string } | undefined)?.providerType;

  // If this is a mobile notification type (SMS/WhatsApp), or the location state requests it, render SetupMobileNotification
  if (providerTypeFromState || typeName.includes('mobile') || typeName.includes('sms') || typeName.includes('whatsapp')) {
    return (
      <Suspense fallback={<div></div>}>
        <SetupMobileNotification />
      </Suspense>
    );
  }

  // Default to SMTP setup
  return (
    <Suspense fallback={<div></div>}>
      <SetupSMTP />
    </Suspense>
  );
};

export default NotificationConfigureRouter;

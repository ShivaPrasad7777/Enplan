import { Dispatch } from 'redux';
import { saveNotificationType } from '../../services/notificationTypeSaveService';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';

/**
 * Shared helper to update notification_type.is_active across notification pages.
 * Mirrors previous duplicated logic found in multiple pages.
 */
export async function updateNotificationTypeAsync(
  dispatch: Dispatch<any>,
  notificationTypes: Array<{ notification_type?: string; id?: number }> | undefined,
  notificationTypeId?: string | undefined,
  notificationTypeObj?: { notification_type?: string; id?: number }
) {
  try {
    let ntToUse = notificationTypeObj ?? (notificationTypes ?? []).find(nt => (nt.notification_type ?? '').toLowerCase().includes('mobile'));

    if (notificationTypeId && ntToUse) {
      await saveNotificationType({ id: parseInt(notificationTypeId, 10), notification_type: ntToUse.notification_type ?? '', is_active: true }, 'u');
      dispatch(fetchNotificationTypes());
      return;
    }

    if (notificationTypeId) {
      await saveNotificationType({ id: parseInt(notificationTypeId, 10), notification_type: '', is_active: true }, 'u');
      dispatch(fetchNotificationTypes());
      return;
    }

    if (ntToUse) {
      await saveNotificationType({ id: ntToUse.id as number, notification_type: ntToUse.notification_type ?? '', is_active: true }, 'u');
      dispatch(fetchNotificationTypes());
      return;
    }

    // Nothing to update; still refresh to be safe
    dispatch(fetchNotificationTypes());
  } catch (err) {
    // preserve original behavior: warn but do not break
    // eslint-disable-next-line no-console
    console.warn('Failed to update notification type is_active', err);
  }
}

export default updateNotificationTypeAsync;

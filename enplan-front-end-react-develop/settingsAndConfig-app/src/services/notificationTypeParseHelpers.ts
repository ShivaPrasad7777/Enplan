export const parseBool = (v: any): boolean => {
  if (v === true) return true;
  if (v === false) return false;
  if (typeof v === 'string') {
    const s = v.trim().toLowerCase();
    return s === 'true' || s === 't' || s === '1';
  }
  if (typeof v === 'number') return v === 1;
  return false;
};

export function rowToNotificationTypeDto(rowData: any) {
  return {
    id: String(rowData.id ?? ''),
    notification_type: String(rowData.notification_type ?? ''),
    description: rowData.description ?? undefined,
    is_active: parseBool(rowData.is_active),
    is_enable: parseBool(rowData.is_enable),
  };
}

export default { parseBool, rowToNotificationTypeDto };

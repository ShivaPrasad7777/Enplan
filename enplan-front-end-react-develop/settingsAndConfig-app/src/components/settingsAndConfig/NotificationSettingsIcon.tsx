import React from 'react';

interface Props { size?: number; color?: string }

const NotificationSettingsIcon: React.FC<Props> = ({ size = 18, color = '#D0F0FF' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <path d="M12 2a4 4 0 0 0-4 4v1.1A6.002 6.002 0 0 0 6 13v3l-1 1v1h14v-1l-1-1v-3a6.002 6.002 0 0 0-2-5.9V6a4 4 0 0 0-4-4z" fill={color} opacity="0.14" />
    <path d="M18 16.5a3.5 3.5 0 1 1-7 0h7z" fill={color} />
    <path d="M20 8h-1.5a4.5 4.5 0 0 0-3.3-3.3V3h-1v1.7A4.5 4.5 0 0 0 8.5 8H7a1 1 0 0 0 0 2h13a1 1 0 0 0 0-2z" fill={color} opacity="0.9" />
  </svg>
);

export default NotificationSettingsIcon;

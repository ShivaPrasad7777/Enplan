import React from 'react';

const NotificationAlert = ({ 
  open, 
  message, 
  severity = 'info', 
  onClose, 
  autoHideDuration = 6000 
}: any) => {
  return (
    open ? (
      <div 
        data-testid="notification-alert" 
        data-severity={severity}
        data-message={message}
        data-auto-hide-duration={autoHideDuration}
      >
        {message}
        <button onClick={onClose} data-testid="notification-close">Close</button>
      </div>
    ) : null
  );
};

export default NotificationAlert;

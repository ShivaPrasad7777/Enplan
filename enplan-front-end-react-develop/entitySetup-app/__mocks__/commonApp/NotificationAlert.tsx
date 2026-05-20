import React from 'react';

const NotificationAlert: React.FC<any> = ({ message = '', actions = [], variant = 'info', onClose }: any) => {
  return (
    <div data-testid="notification-alert" data-variant={variant} title={message}>
      {message}
      <div>
        {actions && actions.map((a: any, i: number) => (
          <button key={i} data-testid={`alert-action-${i}`} onClick={() => a && a.onClick && a.onClick()}>
            {a && a.label ? a.label : `action-${i}`}
          </button>
        ))}
        <button data-testid="alert-close" onClick={onClose}>Close</button>
      </div>
    </div>
  );
};

export default NotificationAlert;

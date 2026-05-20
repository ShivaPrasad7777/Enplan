import React from 'react';

// Mock for commonApp/common exports

export interface ToggleActionCardProps {
  title: string;
  description?: string;
  isEnabled: boolean;
  onToggle: () => void;
  onAction?: () => void;
  actionProps?: any;
  showActionWhenDisabled?: boolean;
  isEditable?: boolean;
  footer?: React.ReactNode;
}

export const ToggleActionCard: React.FC<ToggleActionCardProps> = ({
  title,
  description,
  isEnabled,
  onToggle,
  onAction,
  actionProps,
  showActionWhenDisabled = false,
  isEditable = true,
  footer,
}) => {
  return (
    <div data-testid="toggle-action-card">
      <div data-testid="toggle-switch" onClick={isEditable ? onToggle : undefined}>
        {isEnabled ? 'ON' : 'OFF'}
      </div>
      <div data-testid="card-title">{title}</div>
      {description && <div data-testid="card-description">{description}</div>}
      {(isEnabled || showActionWhenDisabled) && onAction && (
        <button
          data-testid="action-button"
          onClick={onAction}
          disabled={actionProps?.disabled ?? (!isEnabled && !showActionWhenDisabled)}
        >
          {actionProps?.text ?? 'Edit'}
        </button>
      )}
      {footer && <div data-testid="card-footer">{footer}</div>}
    </div>
  );
};

// Export other common components as needed (add as tests require them)
export const CircularLoader = () => <div data-testid="circular-loader">Loading...</div>;
export const CustomCheckbox = ({ checked, onChange }: any) => (
  <input type="checkbox" data-testid="custom-checkbox" checked={checked} onChange={onChange} />
);
export const CustomTooltip = ({ children, title }: any) => (
  <div data-testid="custom-tooltip" title={title}>{children}</div>
);
export const CloseIcon = ({ onClick }: any) => (
  <button data-testid="close-icon" onClick={onClick}>×</button>
);
export const NotificationAlert = ({ message }: any) => (
  <div data-testid="notification-alert">{message}</div>
);
export const ToggleSwitch = ({ isOn, handleToggle, disabled }: any) => (
  <button data-testid="toggle-switch" onClick={handleToggle} disabled={disabled}>
    {isOn ? 'ON' : 'OFF'}
  </button>
);
export const FileUpload = ({ onChange }: any) => (
  <input type="file" data-testid="file-upload" onChange={onChange} />
);
export const ReadOnlyField = ({ value, label }: any) => (
  <div data-testid="readonly-field">
    <label>{label}</label>
    <span>{value}</span>
  </div>
);
export const CopyableField = ({ value }: any) => (
  <div data-testid="copyable-field">{value}</div>
);
export const NoResultsFound = ({ message, height }: any) => (
  <div data-testid="no-results-found" style={{ height }}>{message}</div>
);
export const Panel = ({ children }: any) => <div data-testid="panel">{children}</div>;
export const StatusInfoTooltip = ({ status }: any) => (
  <div data-testid="status-info-tooltip">{status}</div>
);
export const Card = ({ content, ...props }: any) => (
  <div data-testid="card" {...props}>{content}</div>
);
export const SkeletonList = () => <div data-testid="skeleton-list">Loading...</div>;
export const ENPLLogo = () => <div data-testid="enpl-logo">ENPL</div>;

export type { ToggleActionCardProps as CardProps };
export type CardAction = any;
export type CardSection = any;
export type NotificationAction = any;
export type PanelProps = any;

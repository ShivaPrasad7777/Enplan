import React from 'react';
import DarkTooltip from '../common/DarkTooltip';
import { InformationFilled } from '@carbon/icons-react';

interface IconWithTooltipProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  icon?: React.ReactElement;
  size?: number;
  ariaLabel?: string;
  enterDelay?: number;
  leaveDelay?: number;
}

const IconWithTooltip: React.FC<IconWithTooltipProps> = ({
  title,
  description,
  placement = 'top',
  icon,
  size = 14,
  ariaLabel,
  enterDelay = 0,
  leaveDelay = 0,
}) => {
  const iconEl = icon ?? <InformationFilled size={size} />;

  // Ensure the icon receives aria-label and non-invasive styling
  // Preserve any explicit pointerEvents set by the caller, otherwise enable pointer events
  const mergedStyle = {
    ...(iconEl.props?.style ?? {}),
    pointerEvents: iconEl.props?.style?.pointerEvents ? iconEl.props.style.pointerEvents : 'auto',
  };

  const cloned = React.cloneElement(iconEl, {
    'aria-label': ariaLabel ?? 'info',
    style: mergedStyle,
  });

  // Wrap the cloned element so the tooltip can reliably attach hover/focus listeners
  return (
    <DarkTooltip title={title} description={description} placement={placement} enterDelay={enterDelay} leaveDelay={leaveDelay}>
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'auto' }}>
        {cloned}
      </span>
    </DarkTooltip>
  );
};

export default IconWithTooltip;

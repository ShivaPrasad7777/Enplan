import React, { useRef, useState, useLayoutEffect } from 'react';
import ReactDOM from 'react-dom';
import './DarkTooltipStyles.scss';

interface DarkTooltipProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  children: React.ReactElement;
  enterDelay?: number;
  leaveDelay?: number;
  onOpen?: () => void;
  onClose?: () => void;
  onRendered?: (tooltipEl: HTMLElement | null, referenceEl: HTMLElement | null) => void;
}

const DarkTooltip: React.FC<DarkTooltipProps> = ({
  title,
  description,
  placement = 'top',
  children,
  enterDelay = 0,
  leaveDelay = 0,
  onOpen,
  onClose,
  onRendered,
}) => {
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [tooltipHeight, setTooltipHeight] = useState(0);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const childRef = useRef<HTMLElement>(null);
  const enterTimer = useRef<any>(null);
  const leaveTimer = useRef<any>(null);

  const handleMouseEnter = (e: React.MouseEvent) => {
    if (enterTimer.current) {
      clearTimeout(enterTimer.current);
      enterTimer.current = null;
    }
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    const delay = enterDelay ?? 0;
    if (delay > 0) {
      enterTimer.current = setTimeout(() => setVisible(true), delay);
    } else {
      setVisible(true);
    }
    if (childRef.current) {
      const rect = childRef.current.getBoundingClientRect();
      if (placement === 'top') {
        setCoords({ x: rect.left + rect.width / 2, y: rect.top });
      } else if (placement === 'bottom') {
        setCoords({ x: rect.left + rect.width / 2, y: rect.bottom });
      } else if (placement === 'left') {
        setCoords({ x: rect.left, y: rect.top + rect.height / 2 });
      } else if (placement === 'right') {
        setCoords({ x: rect.right, y: rect.top + rect.height / 2 });
      }
    }
  };

  const handleMouseLeave = () => {
    if (enterTimer.current) {
      clearTimeout(enterTimer.current);
      enterTimer.current = null;
    }
    const delay = leaveDelay ?? 0;
    if (delay > 0) {
      leaveTimer.current = setTimeout(() => setVisible(false), delay);
    } else {
      setVisible(false);
    }
  };

  const child = React.cloneElement(children, {
    ref: (node: HTMLElement) => {
      childRef.current = node;
      if (typeof (children as any).ref === 'function') {
        (children as any).ref(node);
      } else if (children && (children as any).ref) {
        (children as any).ref.current = node;
      }
    },
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
  });

  let tooltipStyle: React.CSSProperties = {
    position: 'fixed',
    zIndex: 9999,
    pointerEvents: 'none',
    left: coords.x,
    transform: 'translateX(-50%)',
    whiteSpace: 'normal',
    wordBreak: 'break-word',
    maxWidth: 240,
  };
  if (placement === 'top') {
    tooltipStyle.top = coords.y - tooltipHeight - 8; // 8px for arrow
  } else if (placement === 'bottom') {
    tooltipStyle.top = coords.y + 8;
  } else if (placement === 'left' || placement === 'right') {
    tooltipStyle.top = coords.y;
    tooltipStyle.transform = placement === 'left' ? 'translate(-100%, -50%)' : 'translate(0, -50%)';
  }

  useLayoutEffect(() => {
    if (visible && tooltipRef.current) {
      setTooltipHeight(tooltipRef.current.offsetHeight);
      if (onRendered) {
        onRendered(tooltipRef.current, childRef.current);
      }
    }
  }, [visible, title, description]);

  // Notify onOpen/onClose
  React.useEffect(() => {
    if (visible) {
      onOpen?.();
    } else {
      onClose?.();
    }
  }, [visible]);

  const tooltip = visible ? ReactDOM.createPortal(
    <div
      className={`dark-tooltip dark-tooltip-${placement}`}
      style={tooltipStyle}
      role="tooltip"
      ref={tooltipRef}
    >
      <div className="dark-tooltip-arrow" />
      <div className="dark-tooltip-title" style={{whiteSpace: 'normal', wordBreak: 'break-word', maxWidth: 240}}>
        {title}
      </div>
      {description && <div className="dark-tooltip-desc">{description}</div>}
    </div>,
    document.body
  ) : null;

  return (
    <>
      {child}
      {tooltip}
    </>
  );
};

export default DarkTooltip;

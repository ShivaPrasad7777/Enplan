import React from 'react';

interface ProcessGroupBoxTabButtonProps {
  label: string;
  value: number;
  activeValue: number;
  onTabChange: (event: React.SyntheticEvent, newValue: number) => void;
  ariaLabel: string;
}

/**
 * Reusable tab button component to eliminate duplication
 * Handles onClick, onKeyDown, and active state styling
 */
export const ProcessGroupBoxTabButton: React.FC<ProcessGroupBoxTabButtonProps> = ({
  label,
  value,
  activeValue,
  onTabChange,
  ariaLabel,
}) => {
  return (
    <button
      type="button"
      className={`panel-tab-button ${activeValue === value ? 'active' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        onTabChange(e, value);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onTabChange(e, value);
        }
      }}
      aria-label={ariaLabel}
    >
      <span>{label}</span>
    </button>
  );
};


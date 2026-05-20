/**
 * ReusablePanel - Wrapper component that uses Panel from common-app
 * but applies custom width and styling to match dataManagement-app requirements
 * 
 * This allows using Panel from common-app while maintaining existing UI/functionality
 */

import React from 'react';
import { createPortal } from 'react-dom';

// Keep lazy import for parity with existing code (no behavioral changes)
const Panel = React.lazy(() => import('commonApp/Panel').catch(() => ({ default: () => <div>Panel failed to load</div> })));

import type { PanelProps } from 'commonApp/Panel';
import './ReusablePanel.scss';

export interface ReusablePanelProps extends Omit<PanelProps, 'className'> {
  /** Custom width for the panel (default: 420px) */
  width?: string;
  /** Custom className for additional styling */
  customClassName?: string;
  /** Background color (default: white) */
  backgroundColor?: string;
}

/**
 * ReusablePanel - Wraps Panel from common-app with custom width support
 * 
 * Usage:
 * <ReusablePanel
 *   isOpen={isOpen}
 *   onClose={onClose}
 *   title="My Panel"
 *   width="480px"  // Custom width
 *   onSubmit={handleSubmit}
 * >
 *   Content here
 * </ReusablePanel>
 */
const ReusablePanel: React.FC<ReusablePanelProps> = ({
  width = '420px',
  customClassName = '',
  backgroundColor,
  ...panelProps
}) => {
  // Minimal wrapper: only inject CSS variables and portal the Panel
  // Keep a stable marker class `reusable-panel-width` so legacy selectors
  // that match `[class*="reusable-panel-width"]` continue to work.
  const combinedClassName = [`reusable-panel-wrapper`, 'reusable-panel-width', customClassName].filter(Boolean).join(' ');

  const panelContent = (
    <div
      className={combinedClassName}
      style={{
        // Inject CSS variables only — do not alter any Panel behavior
        ['--panel-width' as any]: width,
        ...(backgroundColor ? { ['--panel-bg-color' as any]: backgroundColor } : {}),
      }}
    >
      <React.Suspense fallback={null}>
        <Panel
          {...panelProps}
          className={["reusable-panel-inner", panelProps.className].filter(Boolean).join(' ')}
        >
          {panelProps.children}
        </Panel>
      </React.Suspense>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(panelContent, document.body);
  }

  return panelContent;
};

export default ReusablePanel;


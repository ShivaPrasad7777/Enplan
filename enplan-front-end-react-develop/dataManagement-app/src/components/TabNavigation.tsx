import React, { useEffect, useState, useRef, useCallback } from "react";
import { Box, Typography } from "@mui/material";
import {
  Search,
  Play,
  Stop,
  Flash,
  FlashOff,
  WatsonHealthSaveSeries,
  TrashCan,
  Copy,
  Paste,
  GroupObjects,
  ColorPalette,
  SettingsServices,
  Compass,
  DocumentProcessor,
  PortInput,
  PortOutput,
  Template,
  Notebook,
  IbmCloudVpcEndpoints,
  IbmUnstructuredDataProcessor,
  ChevronRight,
} from "@carbon/icons-react";
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import "./TabNavigation.scss";

// TabNavigation: now listens for `process-box-disabled-changed` events and
// computes the selected box disabled state from the DOM on init. This allows
// the global toolbar to update immediately when a selected box is enabled
// or disabled without forcing a full page refresh.

interface TabNavigationProps {
  activeTab: number;
  onTabChange: (tabIndex: number) => void;
  breadcrumb?: {
    flow?: string;
    processGroup?: string;
    id?: string;
    // Navigation hierarchy for breadcrumbs
    hierarchy?: Array<{ id: string; name: string }>;
  };
  // Callback for when a breadcrumb is clicked - receives the index of the clicked breadcrumb
  onBreadcrumbClick?: (index?: number) => void;
  onToolbarAction?: (action: string) => void;
  isInsideProcessGroup?: boolean;
  selectedBoxId?: string;
}

const TabNavigation: React.FC<TabNavigationProps> = ({
  activeTab,
  onTabChange,
  breadcrumb,
  onBreadcrumbClick,
  onToolbarAction,
  isInsideProcessGroup = false,
  selectedBoxId,
}) => {

  // Track selected box disabled state locally. Initialize from the DOM
  // (data-disabled attribute) and update via a custom event so the toolbar
  // reflects runtime changes without a full refresh.
  const computeDisabledFromDOM = (id?: string) => {
    try {
      if (!id) return false;
      const el = typeof document !== 'undefined' ? document.querySelector(`[data-box-id="${id}"]`) : null;
      if (!el) return false;
      const attr = (el as HTMLElement).getAttribute('data-disabled');
      if (!attr) return false;
      return attr === 'true' || attr === '1';
    } catch {
      return false;
    }
  };

  const [selectedBoxDisabled, setSelectedBoxDisabled] = useState<boolean>(() => computeDisabledFromDOM(selectedBoxId));

  // State for Copy tooltip enhancement
  const [copyTooltipText, setCopyTooltipText] = useState<'Copy' | 'Copied'>('Copy');
  const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setSelectedBoxDisabled(computeDisabledFromDOM(selectedBoxId));
  }, [selectedBoxId]);

  useEffect(() => {
    const handler = (ev: Event) => {
      try {
        const detail = (ev as CustomEvent).detail as { id: string; disabled: boolean } | undefined;
        if (!detail) return;
        if (!selectedBoxId) return;
        if (detail.id === selectedBoxId) {
          setSelectedBoxDisabled(Boolean(detail.disabled));
        }
      } catch (e) {
        // ignore
      }
    };

    window.addEventListener('process-box-disabled-changed', handler as EventListener);
    return () => window.removeEventListener('process-box-disabled-changed', handler as EventListener);
  }, [selectedBoxId]);

  // Cleanup copy tooltip timeout on unmount
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const tabs = [
    { label: "Navigate", index: 0, icon: <Compass size={12} />, disabled: true },
    { label: "Processor", index: 1, icon: <DocumentProcessor size={12} />, disabled: !isInsideProcessGroup },
    { label: "Input Port", index: 2, icon: <PortInput size={12} />, disabled: true },
    { label: "Output Port", index: 3, icon: <PortOutput size={12} />, disabled: true },
    { label: "Process Group", index: 4, icon: <GroupObjects size={12} />, disabled: false },
    {
      label: "Remote Process Group",
      index: 5,
      icon: <IbmCloudVpcEndpoints size={12} />,
      disabled: true,
    },
    {
      label: "Funnel",
      index: 6,
      icon: <IbmUnstructuredDataProcessor size={12} />,
      disabled: true,
    },
    { label: "Template", index: 7, icon: <Template size={12} />, disabled: true },
    { label: "Label", index: 8, icon: <Notebook size={12} />, disabled: true },
  ];

  const toolbarIcons = [
    { icon: <Play size={14} />, label: "Start", action: "Start", disabled: false },
    { icon: <Stop size={14} />, label: "Stop", action: "Stop", disabled: false },
    { icon: <Flash size={14} />, label: "Enable", action: "Enable", disabled: false },
    { icon: <FlashOff size={14} />, label: "Disable", action: "Disable", disabled: false },
    {
      icon: <WatsonHealthSaveSeries size={14} />,
      label: "Save Template",
      action: "save-template",
      disabled: true,
    },
    {
      icon: (
        <img
          src="/icons/Name=Upload Template.svg"
          alt="Upload Template"
          style={{ width: "14px", height: "14px" }}
        />
      ),
      label: "Upload Template",
      action: "upload-template",
      disabled: true,
    },
    { icon: <Copy size={14} />, label: "Copy", action: "copy", disabled: false },
    { icon: <Paste size={14} />, label: "Paste", action: "paste", disabled: false },
    { icon: <GroupObjects size={14} />, label: "Group", action: "group", disabled: true },
    { icon: <TrashCan size={14} />, label: "Delete", action: "delete", disabled: false },
    {
      icon: <ColorPalette size={14} />,
      label: "Change Color",
      action: "change-color",
      disabled: true,
    },
    {
      icon: <SettingsServices size={14} />,
      label: "Configuration",
      action: "configuration",
      disabled: false,
    },
  ];
  // Extract copy-specific logic to reduce cognitive complexity
  const handleCopyLogic = useCallback(() => {
    // Clear any existing timeout
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = null;
    }

    // Only show "Copied" if there's an actual selection
    const hasValidSelection = selectedBoxId && selectedBoxId.trim() !== '';
    if (!hasValidSelection) return;

    // Verify the selection exists in the DOM and is actually selected
    const selectedElement = document.querySelector(`[data-box-id="${selectedBoxId}"]`);
    const selectedAttr = selectedElement?.getAttribute('data-selected');
    const isActuallySelected = selectedAttr === 'true';

    console.log(`[Copy] selectedBoxId: ${selectedBoxId}, element found: ${!!selectedElement}, selected attr: ${selectedAttr}, is selected: ${isActuallySelected}`);

    if (!isActuallySelected) return;

    // Change tooltip to "Copied" and revert after a short delay
    setCopyTooltipText('Copied');
    copyTimeoutRef.current = setTimeout(() => {
      setCopyTooltipText('Copy');
      copyTimeoutRef.current = null;
    }, 500);
  }, [selectedBoxId]);

  const handleToolbarAction = (action: string) => {
    console.log(`Toolbar action: ${action}`);

    // Handle Copy action with tooltip enhancement
    if (action === 'copy') handleCopyLogic();

    if (onToolbarAction) {
      // Pass all toolbar actions to parent, including configuration
      onToolbarAction(action);
    }
  };

  // Handle mouse enter on Copy button to revert tooltip
  const handleCopyMouseEnter = useCallback(() => {
    if (copyTooltipText === 'Copied') {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
        copyTimeoutRef.current = null;
      }
      setCopyTooltipText('Copy');
    }
  }, [copyTooltipText]);

  // Helpers to reduce repeated breadcrumb checks (used in JSX)
  const hasBreadcrumbHierarchy = Boolean(onBreadcrumbClick && breadcrumb?.hierarchy && breadcrumb.hierarchy.length > 0);
  const breadcrumbLength = breadcrumb?.hierarchy?.length ?? 0;
  const isBreadcrumbClickable = (index: number) => Boolean(hasBreadcrumbHierarchy && index < breadcrumbLength - 1);

  // Compose tab buttons for ButtonComposer (text first, then icon)
  const tabComposerButtons: ComposerButton[] = tabs.map((tab, idx) => ({
    id: tab.index,
    variant: 'text-only',
    // Render text first, then icon so ActionButton shows label before icon
    text: (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ display: 'inline-block' }}>{tab.label}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center' }}>{tab.icon}</span>
      </span>
    ),
    onClick: () => !tab.disabled && onTabChange(tab.index),
    disabled: tab.disabled,
    // preserve existing tab-item styles via per-button sx
    textColor: tab.disabled ? '#a0a0a0' : '#5B6061',
    // override ActionButton default text styling (12px/500) to 11px/400
    textSx: { fontSize: '10px', fontWeight: 400 },
      sx: {
      position: 'relative',
      cursor: tab.disabled ? 'not-allowed' : 'pointer',
      padding: '4px 6px',
      margin: '0 2px',
      fontSize: '10px',
      fontWeight: 400,
      color: tab.disabled ? '#a0a0a0' : '#5B6061',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '2px',
      borderRadius: '4px',
      minWidth: 'fit-content',
      whiteSpace: 'nowrap',
      '&:hover': {
        color: tab.disabled ? '#a0a0a0' : '#5B6061',
        backgroundColor: tab.disabled ? 'transparent' : 'rgba(0, 0, 0, 0.04)'
      },
      // no underline for tabs (keep visual unchanged aside from text size)
    }
  }));

  // Compose toolbar buttons (icon-only) and keep tooltips by wrapping icons
  const toolbarComposerButtons: ComposerButton[] = toolbarIcons.map((item) => {
    // Compute disabled state based on the selected box state:
    // - When box is disabled: only Enable and Delete are enabled
    // - When box is enabled: only Enable button should be disabled, all others use default state
    // - When no box is selected: use item's default disabled state
    let isDisabled = item.disabled;
    if (selectedBoxDisabled) {
      // Box is disabled: only Enable and Delete should be enabled
      isDisabled = !(['Enable', 'delete'].includes(item.action));
    } else if (selectedBoxId && item.action === 'Enable') {
      // Box is enabled: only Enable button should be disabled
      isDisabled = true;
    }

    // Special handling for Copy button with dynamic tooltip
    const isCopyButton = item.action === 'copy';
    const tooltipTitle = isCopyButton ? copyTooltipText : item.label;
    const tooltipOpen = isCopyButton && copyTooltipText === 'Copied' ? true : undefined;

    return ({
    id: item.action,
    variant: 'icon-only',
    // Provide tooltip via ComposerButton props so ButtonComposer wraps the
    // native ActionButton (avoids non-native interactive inner elements).
    tooltip: tooltipTitle,
    tooltipPlacement: 'bottom',
    tooltipOpen: tooltipOpen,
    tooltipDisableHover: isCopyButton && copyTooltipText === 'Copied',
    tooltipDisableFocus: isCopyButton && copyTooltipText === 'Copied',
    icon: (
      <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '22px', height: '22px' }}>
        {item.icon}
      </span>
    ),
    onClick: () => !isDisabled && handleToolbarAction(item.action),
    onMouseEnter: isCopyButton ? handleCopyMouseEnter : undefined,
    // When a specific box is selected and it's disabled, only allow Enable and Delete
    // actions to remain interactive. When enabled, only the Enable button is disabled.
    disabled: isDisabled,
    // Show divider only after every two icons — set by parent mapping index below
    dividerAfter: false,
    sx: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '22px',
      height: '22px',
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      borderRadius: '4px',
      transition: 'background-color 0.2s ease, opacity 0.2s ease',
      opacity: isDisabled ? 0.4 : 1,
      pointerEvents: isDisabled ? 'none' : 'auto',
      '&:hover': {
        backgroundColor: isDisabled ? 'transparent' : 'rgba(0, 0, 0, 0.04)'
      }
    }
    });
  });

  // Update dividerAfter so a divider is shown after every two icons
  for (let i = 0; i < toolbarComposerButtons.length; i++) {
    // show divider after index 1,3,5... (every two items)
    toolbarComposerButtons[i].dividerAfter = (i % 2 === 1) && (i < toolbarComposerButtons.length - 1);
  }

  // Ensure spacing between icons is 12px when no divider is present.
  // When a divider is present we keep the divider's margins (6px each)
  // so the visual gap remains 12px.
  for (let i = 0; i < toolbarComposerButtons.length; i++) {
    const isLast = i === toolbarComposerButtons.length - 1;
    const btn = toolbarComposerButtons[i];
    const hasDividerAfter = !!btn.dividerAfter;

    // normalize sx to an object and set marginRight appropriately
    const existingSx = (btn.sx || {});
    if (isLast) {
      btn.sx = { ...existingSx, marginRight: 0 };
    } else if (hasDividerAfter) {
      // divider will contribute spacing (6px left + 6px right)
      btn.sx = { ...existingSx, marginRight: 0 };
    } else {
      // no divider: give the button a 12px right margin
      btn.sx = { ...existingSx, marginRight: '12px' };
    }
  }

  // Right header icons (small set) converted to ButtonComposer buttons
  const rightHeaderComposerButtons: ComposerButton[] = [
    {
      id: 'search',
      variant: 'icon-only',
      // Small header icon: tooltip provided via composer, icon is lightweight
      tooltip: 'Search',
      tooltipPlacement: 'bottom',
      icon: <Search size={12} />,
      onClick: () => {},
      disabled: true,
      sx: {},
    },
    {
      id: 'add',
      variant: 'icon-only',
      // Icon mapped from assets; kept small for header use
      tooltip: 'Add',
      tooltipPlacement: 'bottom',
      icon: <img src="/icons/medical_services.svg" alt="Add" style={{ width: '16px', height: '16px' }} />,
      onClick: () => {},
      disabled: true,
      sx: {},
    },
    {
      id: 'paste',
      variant: 'icon-only',
      // Paste icon is mirrored for visual consistency
      tooltip: 'Paste',
      tooltipPlacement: 'bottom',
      icon: <img src="/icons/draft.svg" alt="Paste" style={{ width: '16px', height: '16px', transform: 'rotate(180deg) scaleX(-1)' }} />,
      onClick: () => {},
      disabled: true,
      sx: {},
    },
  ];

  // Ensure 12px gap between icons: set marginRight on all but last
  for (let i = 0; i < rightHeaderComposerButtons.length; i++) {
    const isLast = i === rightHeaderComposerButtons.length - 1;
    const existingSx = (rightHeaderComposerButtons[i].sx || {});
    // Base styles for small icon-only header buttons
    const baseIconSx = {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '22px',
      height: '22px',
      cursor: 'not-allowed',
      borderRadius: '4px',
      transition: 'background-color 0.2s ease, opacity 0.2s ease',
      opacity: 0.4,
      '&:hover': { backgroundColor: 'transparent' },
    };

    rightHeaderComposerButtons[i].sx = { ...baseIconSx, ...existingSx, marginRight: isLast ? 0 : '12px' };
  }

  return (
    <Box className="tab-navigation">
      {/* Title Section */}
      <Box className="tab-navigation-header">
        <Box
              sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
              height: '42px',
          }}
        >
          <Box sx={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0px',
                  marginBottom: 0,
                  minWidth: 0,
                  overflow: 'hidden',
                }}
              >
              <Typography
                component="h1"
                className="tab-navigation-title"
                  sx={{
                    color: hasBreadcrumbHierarchy ? "#5F6368" : "#006fe6",
                    fontSize: "14px",
                    fontWeight: 600,
                    position: "relative",
                      paddingBottom: "0px",
                        lineHeight: '42px',
                        margin: '10px',
                    textDecoration: "none",
                    cursor: hasBreadcrumbHierarchy ? 'pointer' : 'default',
                    transition: "color 0.2s ease",
                      '&:hover': {
                        color: "#006fe6",
                        textDecoration: 'none',
                      },
                    "&::after": !hasBreadcrumbHierarchy ? {
                      content: '""',
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      width: "100%",
                      height: "2px",
                      backgroundColor: "#006fe6",
                    } : {},
                  }}
                  // Only make the main title clickable if we have a breadcrumb hierarchy (indicating we're inside a process group and can navigate up). If no hierarchy, it's just a static title.
                onClick={() => hasBreadcrumbHierarchy && onBreadcrumbClick && onBreadcrumbClick(0)}
              >
                Data Management Flow
              </Typography>
              {/* Breadcrumbs: only show if we have a hierarchy and a click handler, indicating we're inside a process group and can navigate up. Map over the hierarchy to render each level with separators. The last item is the current group (blue and non-clickable), while previous items are clickable to navigate up. */}
              {onBreadcrumbClick && breadcrumb?.hierarchy && breadcrumb.hierarchy.length > 0 && breadcrumb.hierarchy.map((item, index) => (
                <React.Fragment key={item.id}>
                  <ChevronRight size={23} style={{ color: '#818586', marginTop: '-2px', strokeWidth:5  }} />
                  <Typography
                    sx={{
                      // For breadcrumbs, only the last item (current group) is non-clickable and blue. Previous items are clickable to navigate up and are gray. If there's no hierarchy, we don't render any breadcrumbs. This logic is determined by the presence of onBreadcrumbClick and the breadcrumb.hierarchy array. We also ensure that if an item is clickable, it has a pointer cursor and hover effect, while the current item does not. */}
                      color: index === breadcrumbLength - 1 ? "rgb(0, 111, 230)" : "#5F6368",
                      fontSize: "14px",
                      fontWeight: 600,
                      position: "relative",
                      paddingBottom: "0px",
                      lineHeight: '42px',
                      height: '42px',
                      display: 'flex',
                      alignItems: 'center',
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      maxWidth: "200px",
                      flexShrink: 1,
                      minWidth: 0,
                      // Only show pointer cursor and hover effect if this breadcrumb is clickable (i.e., not the last item in the hierarchy)
                      cursor: isBreadcrumbClickable(index) ? 'pointer' : 'default',
                      transition: "color 0.2s ease",
                      '&:hover': isBreadcrumbClickable(index) ? {
                        color: "#006fe6",
                        textDecoration: 'none',
                      } : {},
                      "&::after": index === breadcrumbLength - 1 ? {
                        content: '""',
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        width: "100%",
                        height: "2px",
                        backgroundColor: "#006fe6",
                      } : {},
                    }}
                    // When clicking a breadcrumb, we call onBreadcrumbClick with the index of the clicked breadcrumb. This allows the parent component to navigate to the appropriate level in the hierarchy. Only clickable if it's not the last item (current group).
                    onClick={() => isBreadcrumbClickable(index) && onBreadcrumbClick && onBreadcrumbClick(index + 1)}
                  >
                    {item.name}
                  </Typography>
                </React.Fragment>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Tab Container with Right Icons */}
      <Box className="tab-row">
        <Box className="tab-container">
          <ButtonComposer buttons={tabComposerButtons} showDividers={true} />
        </Box>

        {/* Right Header Icons (now rendered via ButtonComposer) */}
        <Box className="right-header-icons">
          <ButtonComposer buttons={rightHeaderComposerButtons} showDividers={false} />
        </Box>
      </Box>

      {/* Secondary Toolbar */}
      <Box className="secondary-toolbar" sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
        {/* Left side - Breadcrumb - Only show when NOT inside process group */}
        {!onBreadcrumbClick && breadcrumb?.flow && (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              marginLeft: '19px',
              marginRight: 'auto',
            }}
          >
            <span style={{ color: '#5B6061' }}>{breadcrumb.flow}</span>
            {breadcrumb.processGroup && (
              <>
                <span style={{ color: '#818586' }}>|</span>
                <span style={{ color: '#818586' }}>{breadcrumb.processGroup}</span>
              </>
            )}
            {breadcrumb.id && (
              <>
                <span style={{ color: '#A9ACAD' }}>|</span>
                <span style={{ color: '#A9ACAD' }}>{breadcrumb.id}</span>
              </>
            )}
          </Box>
        )}
        
        {/* Right side - Toolbar Icons */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: 'auto' }}>
          <ButtonComposer
            buttons={toolbarComposerButtons}
            showDividers={true}
            dividerSx={{
              width: '1px',
              minWidth: '1px',
              maxWidth: '1px',
              boxSizing: 'content-box',
              height: '16px',
              backgroundColor: '#e0e0e0',
              marginLeft: '12px',
              marginRight: '12px',
              alignSelf: 'center',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default TabNavigation;

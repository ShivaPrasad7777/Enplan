// Shared tab styling utility placed under common-app so it is processed by app build

const TAB_ACTIVE_COLOR = 'rgba(0, 111, 230, 1)';
const TAB_INACTIVE_COLOR = '#333333';
const TAB_UNDERLINE_HEIGHT = '2px';
// Position the underline a few pixels above the container's bottom border
// so it appears above the grey bottom border (not overlapping it).
const TAB_UNDERLINE_OFFSET = '-4px';

function buildBaseTabStyles(marginLeft: string) {
  return {
    cursor: 'pointer',
    padding: '5px 0',
    marginLeft,
    position: 'relative' as const,
    fontFamily:
      'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontWeight: 400,
    fontStyle: 'normal',
    fontSize: '12px',
    letterSpacing: 'normal',
    textAlign: 'center' as const,
    lineHeight: 'normal',
    textTransform: 'none' as const,
    textDecoration: 'none',
    transition: 'color 0.2s ease',
  };
}

export type CreateTabOptions = {
  hover?: boolean; // whether to add hover color behavior
  underlineUseWidth?: boolean; // whether to use `width: '100%'` for underline (vs left/right)
};

export const createTabStyles = (
  isActive: boolean,
  marginLeft: string,
  options: CreateTabOptions = {}
) => {
  const base = buildBaseTabStyles(marginLeft);

  const color = isActive ? TAB_ACTIVE_COLOR : TAB_INACTIVE_COLOR;
  const underlineColor = isActive ? TAB_ACTIVE_COLOR : 'transparent';

  const styles: any = {
    ...base,
    color,
  };

  if (options.hover) {
    styles['&:hover'] = {
      color: TAB_ACTIVE_COLOR,
    };
  }

  // underline implemented as pseudo element
  if (options.underlineUseWidth) {
    styles['&::after'] = {
      content: "''",
      position: 'absolute',
      left: 0,
      bottom: TAB_UNDERLINE_OFFSET,
      width: '100%',
      height: TAB_UNDERLINE_HEIGHT,
      background: underlineColor,
      transition: 'background 0.2s ease',
    } as any;
  } else {
    // When not using full-width underline we animate the left/right
    // boundaries so the underline expands/contracts smoothly.
    styles['&::after'] = {
      content: "''",
      position: 'absolute',
      bottom: TAB_UNDERLINE_OFFSET,
      height: TAB_UNDERLINE_HEIGHT,
      background: underlineColor,
      transition: 'left 0.2s ease, right 0.2s ease, background 0.2s ease',
      // set left/right so the pseudo-element has width when active
      left: isActive ? 0 : '50%',
      right: isActive ? 0 : '50%',
    } as any;
  }

  return styles;
};

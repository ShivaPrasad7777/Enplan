// Mock for commonApp/tabUtils

export type CreateTabOptions = {
  hover?: boolean;
  underlineUseWidth?: boolean;
};

export const createTabStyles = (
  isActive: boolean,
  marginLeft: string,
  options: CreateTabOptions = {}
) => {
  const TAB_ACTIVE_COLOR = 'rgba(0, 111, 230, 1)';
  const TAB_INACTIVE_COLOR = '#333333';
  
  const styles: any = {
    cursor: 'pointer',
    padding: '5px 0',
    marginLeft,
    position: 'relative',
    fontSize: '12px',
    color: isActive ? TAB_ACTIVE_COLOR : TAB_INACTIVE_COLOR,
  };

  if (options.hover) {
    styles['&:hover'] = {
      color: TAB_ACTIVE_COLOR,
    };
  }

  const underlineColor = isActive ? TAB_ACTIVE_COLOR : 'transparent';

  if (options.underlineUseWidth) {
    styles['&::after'] = {
      content: '""',
      position: 'absolute',
      bottom: '-5px',
      left: 0,
      width: '100%',
      height: '2px',
      backgroundColor: underlineColor,
      transition: 'background-color 0.2s ease',
    };
  } else {
    styles['&::after'] = {
      content: '""',
      position: 'absolute',
      bottom: '-5px',
      height: '2px',
      backgroundColor: underlineColor,
      transition: 'left 0.2s ease, right 0.2s ease, background-color 0.2s ease',
      left: isActive ? 0 : '50%',
      right: isActive ? 0 : '50%',
    };
  }

  return styles;
};

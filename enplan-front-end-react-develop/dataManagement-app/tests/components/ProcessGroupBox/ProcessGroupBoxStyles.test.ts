import {
  processGroupBoxContainerSx,
  headerSx,
  headerTitleSx,
  headerIconButtonSx,
  statsSectionSx,
  statsRowSx,
  statItemSx,
  configurationSliderSx,
  configurationHeaderSx,
  configurationContentSx,
  tabsSx,
  tabSx,
  formFieldContainerSx,
  formLabelSx,
  textFieldSx,
  primaryButtonSx,
  secondaryButtonSx,
  menuSx,
  menuItemSx,
  agGridContainerSx,
  popoverSx,
  valueDropdownPopoverSx,
  editParameterPanelSx,
  deleteWarningModalSx,
  arrowBoxSx,
  connectionLineSx,
  notificationSx,
  checkboxContainerSx,
  checkboxLabelSx,
  idCopyButtonSx,
  versionBadgeSx,
  statusIndicatorSx,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxStyles';

describe('ProcessGroupBoxStyles', () => {
  describe('processGroupBoxContainerSx', () => {
    it('should return styles for selected container', () => {
      const styles = processGroupBoxContainerSx(true, false, false, { x: 100, y: 200 });
      expect(styles).toHaveProperty('position', 'absolute');
      expect(styles).toHaveProperty('left', '100px');
      expect(styles).toHaveProperty('top', '200px');
      expect(styles).toHaveProperty('width', '380px');
      expect(styles).toHaveProperty('border', '2px solid #0066ee');
    });

    it('should return styles for non-selected container', () => {
      const styles = processGroupBoxContainerSx(false, false, false, { x: 50, y: 150 });
      expect(styles).toHaveProperty('border', '1px solid #d0d0d0');
    });

    it('should return styles for dragging container', () => {
      const styles = processGroupBoxContainerSx(false, true, false, { x: 100, y: 200 });
      expect(styles).toHaveProperty('cursor', 'grabbing');
    });

    it('should return styles for highlighted container', () => {
      const styles = processGroupBoxContainerSx(false, false, true, { x: 100, y: 200 });
      expect(styles).toHaveProperty('outline', '3px solid #4CAF50');
    });

    it('should include hover styles', () => {
      const styles = processGroupBoxContainerSx(false, false, false, { x: 100, y: 200 });
      expect(styles).toHaveProperty('&:hover');
    });
  });

  describe('headerSx', () => {
    it('should return header styles', () => {
      expect(headerSx).toHaveProperty('display', 'flex');
      expect(headerSx).toHaveProperty('alignItems', 'center');
      expect(headerSx).toHaveProperty('justifyContent', 'space-between');
      expect(headerSx).toHaveProperty('padding', '8px 12px');
      expect(headerSx).toHaveProperty('backgroundColor', '#f5f5f5');
      expect(headerSx).toHaveProperty('cursor', 'grab');
    });
  });

  describe('headerTitleSx', () => {
    it('should return header title styles', () => {
      expect(headerTitleSx).toHaveProperty('fontSize', '14px');
      expect(headerTitleSx).toHaveProperty('fontWeight', 600);
      expect(headerTitleSx).toHaveProperty('color', '#333');
    });
  });

  describe('headerIconButtonSx', () => {
    it('should return header icon button styles', () => {
      expect(headerIconButtonSx).toHaveProperty('padding', '4px');
      expect(headerIconButtonSx).toHaveProperty('&:hover');
    });
  });

  describe('statsSectionSx', () => {
    it('should return stats section styles', () => {
      expect(statsSectionSx).toHaveProperty('padding', '12px');
      expect(statsSectionSx).toHaveProperty('display', 'flex');
      expect(statsSectionSx).toHaveProperty('flexDirection', 'column');
    });
  });

  describe('statsRowSx', () => {
    it('should return stats row styles', () => {
      expect(statsRowSx).toHaveProperty('display', 'flex');
      expect(statsRowSx).toHaveProperty('justifyContent', 'space-between');
    });
  });

  describe('statItemSx', () => {
    it('should return stat item styles', () => {
      expect(statItemSx).toHaveProperty('fontSize', '12px');
      expect(statItemSx).toHaveProperty('color', '#666');
    });
  });

  describe('configurationSliderSx', () => {
    it('should return configuration slider styles', () => {
      expect(configurationSliderSx).toHaveProperty('position', 'fixed');
      expect(configurationSliderSx).toHaveProperty('right', 0);
      expect(configurationSliderSx).toHaveProperty('width', '550px');
      expect(configurationSliderSx).toHaveProperty('height', '100vh');
    });
  });

  describe('configurationHeaderSx', () => {
    it('should return configuration header styles', () => {
      expect(configurationHeaderSx).toHaveProperty('display', 'flex');
      expect(configurationHeaderSx).toHaveProperty('padding', '16px 20px');
    });
  });

  describe('configurationContentSx', () => {
    it('should return configuration content styles', () => {
      expect(configurationContentSx).toHaveProperty('flex', 1);
      expect(configurationContentSx).toHaveProperty('overflowY', 'auto');
    });
  });

  describe('tabsSx', () => {
    it('should return tabs styles', () => {
      expect(tabsSx).toHaveProperty('borderBottom', '1px solid #e0e0e0');
      expect(tabsSx).toHaveProperty('minHeight', '48px');
    });
  });

  describe('tabSx', () => {
    it('should return tab styles', () => {
      expect(tabSx).toHaveProperty('textTransform', 'none');
      expect(tabSx).toHaveProperty('fontSize', '13px');
    });
  });

  describe('formFieldContainerSx', () => {
    it('should return form field container styles', () => {
      expect(formFieldContainerSx).toHaveProperty('marginBottom', '16px');
    });
  });

  describe('formLabelSx', () => {
    it('should return form label styles', () => {
      expect(formLabelSx).toHaveProperty('fontSize', '12px');
      expect(formLabelSx).toHaveProperty('fontWeight', 600);
    });
  });

  describe('textFieldSx', () => {
    it('should return text field styles', () => {
      // ensure the expected keys exist on the text field sx
      expect(Object.keys(textFieldSx)).toEqual(expect.arrayContaining(['& .MuiOutlinedInput-root', '& .MuiOutlinedInput-input']));
    });
  });

  describe('primaryButtonSx', () => {
    it('should return primary button styles', () => {
      expect(primaryButtonSx).toHaveProperty('fontSize', '12px');
      expect(primaryButtonSx).toHaveProperty('backgroundColor', '#0066ee');
    });
  });

  describe('secondaryButtonSx', () => {
    it('should return secondary button styles', () => {
      expect(secondaryButtonSx).toHaveProperty('fontSize', '12px');
      expect(secondaryButtonSx).toHaveProperty('color', '#666');
    });
  });

  describe('menuSx', () => {
    it('should return menu styles', () => {
      expect(Object.keys(menuSx)).toEqual(expect.arrayContaining(['& .MuiPaper-root']));
    });
  });

  describe('menuItemSx', () => {
    it('should return menu item styles', () => {
      expect(menuItemSx).toHaveProperty('fontSize', '13px');
      expect(menuItemSx).toHaveProperty('padding', '8px 16px');
    });
  });

  describe('agGridContainerSx', () => {
    it('should return AG Grid container styles', () => {
      expect(agGridContainerSx).toHaveProperty('height', '400px');
      expect(agGridContainerSx).toHaveProperty('width', '100%');
    });
  });

  describe('popoverSx', () => {
    it('should return popover styles', () => {
      expect(Object.keys(popoverSx)).toEqual(expect.arrayContaining(['& .MuiPaper-root']));
    });
  });

  describe('valueDropdownPopoverSx', () => {
    it('should return value dropdown popover styles', () => {
      expect(Object.keys(valueDropdownPopoverSx)).toEqual(expect.arrayContaining(['& .MuiPaper-root']));
    });
  });

  describe('editParameterPanelSx', () => {
    it('should return edit parameter panel styles', () => {
      expect(editParameterPanelSx).toHaveProperty('padding', '0px');
      expect(editParameterPanelSx).toHaveProperty('display', 'flex');
    });
  });

  describe('deleteWarningModalSx', () => {
    it('should return delete warning modal styles', () => {
      expect(deleteWarningModalSx).toHaveProperty('position', 'absolute');
      expect(deleteWarningModalSx).toHaveProperty('width', 400);
    });
  });

  describe('arrowBoxSx', () => {
    it('should return arrow box styles', () => {
      expect(arrowBoxSx).toHaveProperty('position', 'absolute');
      expect(arrowBoxSx).toHaveProperty('width', '24px');
      expect(arrowBoxSx).toHaveProperty('height', '24px');
    });
  });

  describe('connectionLineSx', () => {
    it('should return connection line styles', () => {
      const styles = connectionLineSx(100, 200, 500, 300);
      expect(styles).toHaveProperty('position', 'fixed');
      expect(styles).toHaveProperty('pointerEvents', 'none');
      expect(styles).toHaveProperty('zIndex', 1000);
      expect(styles).toHaveProperty('stroke', '#0066ee');
    });
  });

  describe('notificationSx', () => {
    it('should return notification styles', () => {
      expect(Object.keys(notificationSx)).toEqual(expect.arrayContaining(['& .MuiAlert-root']));
    });
  });

  describe('checkboxContainerSx', () => {
    it('should return checkbox container styles', () => {
      expect(checkboxContainerSx).toHaveProperty('display', 'flex');
      expect(checkboxContainerSx).toHaveProperty('alignItems', 'center');
    });
  });

  describe('checkboxLabelSx', () => {
    it('should return checkbox label styles', () => {
      expect(checkboxLabelSx).toHaveProperty('fontSize', '12px');
      expect(checkboxLabelSx).toHaveProperty('color', '#4A4E52');
    });
  });

  describe('idCopyButtonSx', () => {
    it('should return ID copy button styles as a function', () => {
      // idCopyButtonSx returns an sx object where some values are functions
      expect(idCopyButtonSx).toHaveProperty('fontSize', '11px');
      expect(typeof (idCopyButtonSx as any).backgroundColor).toBe('function');
      expect(typeof (idCopyButtonSx as any)['&:hover'].backgroundColor).toBe('function');
    });
  });

  describe('versionBadgeSx', () => {
    it('should return version badge styles', () => {
      expect(versionBadgeSx).toHaveProperty('fontSize', '10px');
      expect(versionBadgeSx).toHaveProperty('padding', '2px 6px');
    });
  });

  describe('statusIndicatorSx', () => {
    it('should return green status indicator for Running', () => {
      const styles = statusIndicatorSx('Running');
      expect(styles).toHaveProperty('backgroundColor', '#4CAF50');
    });

    it('should return red status indicator for Stopped', () => {
      const styles = statusIndicatorSx('Stopped');
      expect(styles).toHaveProperty('backgroundColor', '#f44336');
    });

    it('should return orange status indicator for Invalid', () => {
      const styles = statusIndicatorSx('Invalid');
      expect(styles).toHaveProperty('backgroundColor', '#ff9800');
    });

    it('should return gray status indicator for unknown status', () => {
      const styles = statusIndicatorSx('Unknown');
      expect(styles).toHaveProperty('backgroundColor', '#9e9e9e');
    });

    it('should return correct size and shape', () => {
      const styles = statusIndicatorSx('Running');
      expect(styles).toHaveProperty('width', '8px');
      expect(styles).toHaveProperty('height', '8px');
      expect(styles).toHaveProperty('borderRadius', '50%');
    });
  });
});


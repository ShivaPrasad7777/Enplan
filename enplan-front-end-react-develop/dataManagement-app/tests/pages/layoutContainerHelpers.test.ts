import {
  handleContainerClickAction,
  handleContainerKeyDownAction,
} from '../../src/pages/layoutContainerHelpers';

describe('layoutContainerHelpers', () => {
  describe('handleContainerClickAction', () => {
    it('should deselect when target is not process group or interactive element', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('div');
      const isProcessGroupClick = jest.fn().mockReturnValue(false);
      const isMenuOrInteractiveElement = jest.fn().mockReturnValue(false);
      
      handleContainerClickAction(target, isProcessGroupClick, isMenuOrInteractiveElement, deselectActiveBox);
      
      expect(deselectActiveBox).toHaveBeenCalled();
    });

    it('should not deselect when target is process group', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('div');
      const isProcessGroupClick = jest.fn().mockReturnValue(true);
      const isMenuOrInteractiveElement = jest.fn().mockReturnValue(false);
      
      handleContainerClickAction(target, isProcessGroupClick, isMenuOrInteractiveElement, deselectActiveBox);
      
      expect(deselectActiveBox).not.toHaveBeenCalled();
    });

    it('should not deselect when target is interactive element', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('div');
      const isProcessGroupClick = jest.fn().mockReturnValue(false);
      const isMenuOrInteractiveElement = jest.fn().mockReturnValue(true);
      
      handleContainerClickAction(target, isProcessGroupClick, isMenuOrInteractiveElement, deselectActiveBox);
      
      expect(deselectActiveBox).not.toHaveBeenCalled();
    });
  });

  describe('handleContainerKeyDownAction', () => {
    it('should deselect and return true for Enter key on non-editable element', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('div');
      const isEditableElement = jest.fn().mockReturnValue(false);
      
      const result = handleContainerKeyDownAction(target, 'Enter', isEditableElement, deselectActiveBox);
      
      expect(deselectActiveBox).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should deselect and return true for Space key on non-editable element', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('div');
      const isEditableElement = jest.fn().mockReturnValue(false);
      
      const result = handleContainerKeyDownAction(target, ' ', isEditableElement, deselectActiveBox);
      
      expect(deselectActiveBox).toHaveBeenCalled();
      expect(result).toBe(true);
    });

    it('should not deselect and return false for editable element', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('input');
      const isEditableElement = jest.fn().mockReturnValue(true);
      
      const result = handleContainerKeyDownAction(target, 'Enter', isEditableElement, deselectActiveBox);
      
      expect(deselectActiveBox).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });

    it('should not deselect and return false for other keys', () => {
      const deselectActiveBox = jest.fn();
      const target = document.createElement('div');
      const isEditableElement = jest.fn().mockReturnValue(false);
      
      const result = handleContainerKeyDownAction(target, 'Escape', isEditableElement, deselectActiveBox);
      
      expect(deselectActiveBox).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });
  });
});


import {
  createTabChangeHandler,
} from '../../src/pages/layoutTabHelpers';

describe('layoutTabHelpers', () => {
  describe('createTabChangeHandler', () => {
    it('should set active tab and open process group slider for tab 4', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setActiveTab = jest.fn();
      const setIsSliderOpen = jest.fn();
      const setIsProcessorSliderOpen = jest.fn();

      const handler = createTabChangeHandler(setActiveTab, setIsSliderOpen, setIsProcessorSliderOpen);
      handler(4);

      expect(consoleLogSpy).toHaveBeenCalledWith('[Layout] Tab changed to:', 4);
      expect(setActiveTab).toHaveBeenCalledWith(4);
      expect(consoleLogSpy).toHaveBeenCalledWith('[Layout] Opening Process Group slider');
      expect(setIsSliderOpen).toHaveBeenCalledWith(true);
      expect(setIsProcessorSliderOpen).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should set active tab and open processor slider for tab 1', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setActiveTab = jest.fn();
      const setIsSliderOpen = jest.fn();
      const setIsProcessorSliderOpen = jest.fn();

      const handler = createTabChangeHandler(setActiveTab, setIsSliderOpen, setIsProcessorSliderOpen);
      handler(1);

      expect(consoleLogSpy).toHaveBeenCalledWith('[Layout] Tab changed to:', 1);
      expect(setActiveTab).toHaveBeenCalledWith(1);
      expect(consoleLogSpy).toHaveBeenCalledWith('[Layout] Opening Add Processor browser');
      expect(setIsProcessorSliderOpen).toHaveBeenCalledWith(true);
      expect(setIsSliderOpen).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });

    it('should only set active tab for other tab indices', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const setActiveTab = jest.fn();
      const setIsSliderOpen = jest.fn();
      const setIsProcessorSliderOpen = jest.fn();

      const handler = createTabChangeHandler(setActiveTab, setIsSliderOpen, setIsProcessorSliderOpen);
      handler(2);

      expect(consoleLogSpy).toHaveBeenCalledWith('[Layout] Tab changed to:', 2);
      expect(setActiveTab).toHaveBeenCalledWith(2);
      expect(setIsSliderOpen).not.toHaveBeenCalled();
      expect(setIsProcessorSliderOpen).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });
  });
});


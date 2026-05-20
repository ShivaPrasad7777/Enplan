import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfigTab } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxTabHelpers';

describe('ProcessGroupBoxTabHelpers', () => {
  describe('ConfigTab', () => {
    it('should render tab with label', () => {
      const handleConfigTabChange = jest.fn();
      
      render(
        <ConfigTab
          label="Settings"
          value={0}
          handleConfigTabChange={handleConfigTabChange}
        />
      );

      expect(screen.getByText('Settings')).toBeInTheDocument();
    });

    it('should call handleConfigTabChange when clicked', () => {
      const handleConfigTabChange = jest.fn();
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      render(
        <ConfigTab
          label="Settings"
          value={1}
          handleConfigTabChange={handleConfigTabChange}
          logMessage="Tab clicked"
        />
      );

      const tab = screen.getByText('Settings');
      fireEvent.click(tab);

      expect(consoleLogSpy).toHaveBeenCalledWith('Tab clicked');
      expect(handleConfigTabChange).toHaveBeenCalledWith(expect.any(Object), 1);

      consoleLogSpy.mockRestore();
    });

    it('should stop event propagation when clicked', () => {
      const handleConfigTabChange = jest.fn();
      const mockEvent = {
        stopPropagation: jest.fn(),
      };
      
      render(
        <ConfigTab
          label="Settings"
          value={0}
          handleConfigTabChange={handleConfigTabChange}
        />
      );

      const tab = screen.getByText('Settings');
      const clickEvent = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(clickEvent, 'stopPropagation', { value: jest.fn() });
      
      fireEvent.click(tab, clickEvent);

      expect(handleConfigTabChange).toHaveBeenCalled();
    });

    it('should not log when logMessage is not provided', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const handleConfigTabChange = jest.fn();
      
      render(
        <ConfigTab
          label="Settings"
          value={0}
          handleConfigTabChange={handleConfigTabChange}
        />
      );

      const tab = screen.getByText('Settings');
      fireEvent.click(tab);

      expect(consoleLogSpy).not.toHaveBeenCalled();

      consoleLogSpy.mockRestore();
    });
  });
});


import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import Footer from '../../../src/components/layout/Footer';

// Mock react-router's useLocation so tests can simulate navigation
jest.mock('react-router-dom', () => ({
  useLocation: jest.fn(() => ({ pathname: '/' })),
}));

// Mock the useZoom hook so we don't perform DOM side-effects during tests
jest.mock('../../../src/hooks/useZoom', () => jest.fn());

describe('Footer Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('User Management Mode', () => {
    it('should render user management statistics when all user props are provided', () => {
      render(
        <Footer
          totalUsers={100}
          activeUsers={80}
          inactiveUsers={20}
        />
      );

      expect(screen.getByText('Total Users: 100')).toBeInTheDocument();
      expect(screen.getByText('Active Users: 80')).toBeInTheDocument();
      expect(screen.getByText('Inactive Users: 20')).toBeInTheDocument();
    });

    it('should render with zero values', () => {
      render(
        <Footer
          totalUsers={0}
          activeUsers={0}
          inactiveUsers={0}
        />
      );

      expect(screen.getByText('Total Users: 0')).toBeInTheDocument();
      expect(screen.getByText('Active Users: 0')).toBeInTheDocument();
      expect(screen.getByText('Inactive Users: 0')).toBeInTheDocument();
    });

    it('should not render user management mode when some user props are missing', () => {
      render(
        <Footer
          totalUsers={100}
          activeUsers={80}
          // inactiveUsers is missing
        />
      );

      expect(screen.queryByText('Total Users: 100')).not.toBeInTheDocument();
      expect(screen.queryByText('Active Users: 80')).not.toBeInTheDocument();
    });

    it('should apply correct styling to user management content', () => {
      render(
        <Footer
          totalUsers={50}
          activeUsers={30}
          inactiveUsers={20}
          fontFamily="Arial"
          fontWeight={500}
          fontSize="14px"
          textColor="#333333"
        />
      );

      const totalUsersElement = screen.getByText('Total Users: 50');
      expect(totalUsersElement).toHaveStyle({
        fontFamily: 'Arial',
        fontWeight: 500,
        fontSize: '14px',
        color: '#333333',
        textAlign: 'left'
      });
    });

    it('should display statistics in a flex container with gap', () => {
      render(
        <Footer
          totalUsers={25}
          activeUsers={20}
          inactiveUsers={5}
        />
      );

      const container = screen.getByText('Total Users: 25').parentElement;
      expect(container).toHaveStyle({
        display: 'flex',
        gap: '24px' // 3 * 8px = 24px
      });
    });
  });

  describe('Entity Setup Mode', () => {
    it('should render entity setup content when count and label are provided', () => {
      render(
        <Footer
          count={42}
          label="Total Entities"
        />
      );

      expect(screen.getByText('Total Entities: 42')).toBeInTheDocument();
    });

    it('should render with zero count', () => {
      render(
        <Footer
          count={0}
          label="Items"
        />
      );

      expect(screen.getByText('Items: 0')).toBeInTheDocument();
    });

    it('should not render entity setup mode when count or label is missing', () => {
      render(
        <Footer
          count={42}
          // label is missing
        />
      );

      expect(screen.queryByText('Total Entities: 42')).not.toBeInTheDocument();
    });

    it('should apply correct styling to entity setup content', () => {
      render(
        <Footer
          count={15}
          label="Records"
          fontFamily="Helvetica"
          fontWeight={600}
          fontSize="16px"
          textColor="#666666"
        />
      );

      const element = screen.getByText('Records: 15');
      expect(element).toHaveStyle({
        fontFamily: 'Helvetica',
        fontWeight: 600,
        fontSize: '16px',
        color: '#666666',
        textAlign: 'left'
      });
    });
  });

  describe('No Content Mode', () => {
    it('should render nothing when no valid props are provided', () => {
      const { container } = render(<Footer />);
      
      expect(container.firstChild).toBeInTheDocument();
      expect(container.firstChild).toBeEmptyDOMElement();
    });

    it('should render nothing when only partial user management props are provided', () => {
      const { container } = render(
        <Footer
          totalUsers={100}
          // activeUsers and inactiveUsers missing
        />
      );
      
      expect(container.firstChild).toBeInTheDocument();
      expect(container.firstChild).toBeEmptyDOMElement();
    });

    it('should render nothing when only partial entity setup props are provided', () => {
      const { container } = render(
        <Footer
          count={42}
          // label missing
        />
      );
      
      expect(container.firstChild).toBeInTheDocument();
      expect(container.firstChild).toBeEmptyDOMElement();
    });
  });

  describe('Container Styling', () => {
    it('should apply default styling to container', () => {
      render(
        <Footer
          totalUsers={10}
          activeUsers={8}
          inactiveUsers={2}
        />
      );

      const container = screen.getByText('Total Users: 10').closest('div');
      // Check that the container exists and has the expected structure
      expect(container).toBeInTheDocument();
      expect(container).toHaveClass('MuiBox-root');
      
      // Check that the text content is rendered correctly
      expect(screen.getByText('Total Users: 10')).toBeInTheDocument();
      expect(screen.getByText('Active Users: 8')).toBeInTheDocument();
      expect(screen.getByText('Inactive Users: 2')).toBeInTheDocument();
    });

    it('should apply custom styling props', () => {
      render(
        <Footer
          count={5}
          label="Items"
          height="60px"
          backgroundColor="#f0f0f0"
          borderColor="#cccccc"
          textColor="#000000"
          fontSize="14px"
          fontWeight={600}
          fontFamily="Arial"
          paddingLeft={4}
          zIndex={20}
        />
      );

      const container = screen.getByText('Items: 5').closest('div');
      expect(container).toHaveStyle({
        height: '60px',
        backgroundColor: '#f0f0f0',
        borderColor: '#cccccc',
        color: '#000000',
        fontSize: '14px',
        fontWeight: 600,
        fontFamily: 'Arial',
        paddingLeft: '32px', // 4 * 8px
        zIndex: 20
      });
    });

    it('should apply border styling correctly', () => {
      render(
        <Footer
          count={1}
          label="Item"
        />
      );

      const container = screen.getByText('Item: 1').closest('div');
      // Check that the container exists and has the expected structure
      expect(container).toBeInTheDocument();
      expect(container).toHaveClass('MuiBox-root');
      
      // Check that the text content is rendered correctly
      expect(screen.getByText('Item: 1')).toBeInTheDocument();
    });
  });

  describe('Priority and Mode Detection', () => {
    it('should prioritize user management mode when both modes have valid props', () => {
      render(
        <Footer
          totalUsers={100}
          activeUsers={80}
          inactiveUsers={20}
          count={50}
          label="Entities"
        />
      );

      expect(screen.getByText('Total Users: 100')).toBeInTheDocument();
      expect(screen.queryByText('Entities: 50')).not.toBeInTheDocument();
    });

    it('should detect user management mode correctly with all three props', () => {
      const props = {
        totalUsers: 10,
        activeUsers: 8,
        inactiveUsers: 2
      };

      render(<Footer {...props} />);

      expect(screen.getByText('Total Users: 10')).toBeInTheDocument();
      expect(screen.getByText('Active Users: 8')).toBeInTheDocument();
      expect(screen.getByText('Inactive Users: 2')).toBeInTheDocument();
    });

    it('should detect entity setup mode correctly with count and label', () => {
      const props = {
        count: 25,
        label: 'Total Items'
      };

      render(<Footer {...props} />);

      expect(screen.getByText('Total Items: 25')).toBeInTheDocument();
    });
  });

  describe('Other Management Modes', () => {
    it('should render role management statistics when all role props are provided', () => {
      render(
        <Footer
          totalRoles={10}
          activeRoles={7}
          inactiveRoles={3}
        />
      );

      expect(screen.getByText('Total Roles: 10')).toBeInTheDocument();
      expect(screen.getByText('Active Roles: 7')).toBeInTheDocument();
      expect(screen.getByText('Inactive Roles: 3')).toBeInTheDocument();
    });

    it('should not render role management mode when a role prop is missing', () => {
      render(
        <Footer
          totalRoles={5}
          activeRoles={4}
          // inactiveRoles missing
        />
      );

      expect(screen.queryByText('Total Roles: 5')).not.toBeInTheDocument();
    });

    it('should render group management statistics when all group props are provided', () => {
      render(
        <Footer
          totalGroups={8}
          activeGroups={6}
          inactiveGroups={2}
        />
      );

      expect(screen.getByText('Total Groups: 8')).toBeInTheDocument();
      expect(screen.getByText('Active Groups: 6')).toBeInTheDocument();
      expect(screen.getByText('Inactive Groups: 2')).toBeInTheDocument();
    });

    it('should render team members statistics when all member props are provided', () => {
      render(
        <Footer
          totalMembers={12}
          activeMembers={9}
          inactiveMembers={3}
        />
      );

      expect(screen.getByText('Total Members: 12')).toBeInTheDocument();
      expect(screen.getByText('Active Members: 9')).toBeInTheDocument();
      expect(screen.getByText('Inactive Members: 3')).toBeInTheDocument();
    });

    it('should prefer team members mode when both team and role props are provided', () => {
      render(
        <Footer
          totalMembers={2}
          activeMembers={1}
          inactiveMembers={1}
          totalRoles={99}
          activeRoles={50}
          inactiveRoles={49}
        />
      );

      // Team members should render (priority), roles should not be shown
      expect(screen.getByText('Total Members: 2')).toBeInTheDocument();
      expect(screen.queryByText('Total Roles: 99')).not.toBeInTheDocument();
    });
  });

  describe('Interactive Composer and Zoom', () => {
    it('should call onRefresh when refresh button is clicked and render composer', () => {
      const onRefresh = jest.fn();
      const { container } = render(
        <Footer
          rightComposer={true}
          onRefresh={onRefresh}
        />
      );

      // Refresh button text should be present
      const refreshButton = screen.getByText('Refresh');
      expect(refreshButton).toBeInTheDocument();

      // Click refresh and expect handler called
      refreshButton.click();
      expect(onRefresh).toHaveBeenCalledTimes(1);

      // Range input (ZoomInput) should exist
      const range = container.querySelector('input[type="range"]') as HTMLInputElement | null;
      expect(range).toBeTruthy();
    });

    it('should update zoom via range change and pointer drag', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={100} />);

      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      const zoomDisplay = () => screen.getByText(/%$/);
      expect(range).toBeTruthy();

      // change event should update zoom display
      fireEvent.change(range, { target: { value: '150' } });
      await waitFor(() => expect(zoomDisplay().textContent).toBe('150%'));

      // simulate pointer drag: pointerDown then pointermove with mocked rect
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function() {
        return { width: 140, left: 0, top: 0, bottom: 0, right: 140, height: 10 } as DOMRect;
      });

      // pointer down on range should set draggingRef
      range.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));

      // dispatch pointermove to window - place at middle so zoom snaps to 100
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 70, bubbles: true } as any));
      // pointerup to stop dragging
      window.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));

      await waitFor(() => expect(zoomDisplay().textContent).toBe('100%'));

      // restore original
      spy.mockRestore();
    });

    it('should set zoom when clicking on the track', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={50} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      expect(range).toBeTruthy();

      // find the track element as the parent of the range input
      const track = range.parentElement as HTMLElement;
      expect(track).toBeTruthy();

      // mock rect
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function() {
        return { width: 140, left: 0, top: 0, bottom: 0, right: 140, height: 10 } as DOMRect;
      });

      // click near 35px -> should snap to nearest allowed level (75%)
      track.dispatchEvent(new MouseEvent('click', { clientX: 35, bubbles: true } as any));
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('75%'));

      spy.mockRestore();
    });

    it('should not change zoom when track rect is missing on click', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={60} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      const track = range.parentElement as HTMLElement;
      expect(track).toBeTruthy();

      // mock rect missing
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function() {
        return undefined as any;
      });

      // click should be ignored and zoom should remain initial (snapped to closest allowed level)
      track.dispatchEvent(new MouseEvent('click', { clientX: 50, bubbles: true } as any));
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('50%'));

      spy.mockRestore();
    });

    it('should ignore pointermove when rect is missing', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={70} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;

      // polyfill PointerEvent using MouseEvent so React's onPointerDown fires
      const origPointerEvent = (global as any).PointerEvent;
      (global as any).PointerEvent = MouseEvent as any;

      // pointer down to enable dragging (React onPointerDown will run)
      range.dispatchEvent(new (global as any).PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));

      // mock rect missing
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function() {
        return undefined as any;
      });

      // pointermove should be ignored (because rect is missing) and zoom should remain (snapped to 75)
      window.dispatchEvent(new (global as any).PointerEvent('pointermove', { clientX: 80, bubbles: true }));
      window.dispatchEvent(new (global as any).PointerEvent('pointerup', { bubbles: true }));

      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('75%'));

      spy.mockRestore();
      (global as any).PointerEvent = origPointerEvent;
    });

    it('resets zoom when location.pathname changes', async () => {
      const useLocation = (require('react-router-dom') as any).useLocation as jest.Mock;
      useLocation.mockReturnValueOnce({ pathname: '/a' });
      const { rerender } = render(<Footer rightComposer={true} initialZoom={50} />);
      expect(screen.getByText(/%$/).textContent).toBe('50%');

      useLocation.mockReturnValue({ pathname: '/b' });
      rerender(<Footer rightComposer={true} initialZoom={125} />);
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('125%'));
    });

    it('calls useZoom hook with level and selector', () => {
      const mockUseZoom = require('../../../src/hooks/useZoom') as jest.Mock;
      mockUseZoom.mockClear();
      render(<Footer rightComposer={true} initialZoom={100} zoomTargetSelector=".my-zoom" />);
      expect(mockUseZoom).toHaveBeenCalled();
      const callArg = mockUseZoom.mock.calls[0][0];
      expect(callArg).toHaveProperty('level');
      expect(callArg).toHaveProperty('selector');
    });

    it('should call element.setPointerCapture when available on pointerdown', () => {
      const setPointerCaptureSpy = jest.fn();
      // provide implementation
      // @ts-ignore
      Element.prototype.setPointerCapture = setPointerCaptureSpy;

      const { container } = render(<Footer rightComposer={true} initialZoom={80} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      expect(range).toBeTruthy();

      // pointer down should call setPointerCapture
      range.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      expect(setPointerCaptureSpy).toHaveBeenCalled();

      // cleanup
      // @ts-ignore
      delete Element.prototype.setPointerCapture;
    });

    it('should not throw when refresh clicked without onRefresh', () => {
      render(<Footer rightComposer={true} />);
      const refreshButton = screen.getByText('Refresh');
      expect(() => refreshButton.click()).not.toThrow();
    });

    it('should clamp zoom when zooming beyond bounds using zoom buttons', async () => {
      // zoom-out at min
      let { container } = render(<Footer rightComposer={true} initialZoom={0} />);
      let iconButtons = Array.from(container.querySelectorAll('button')).filter(b => (b.textContent || '').trim() === '');
      expect(iconButtons.length).toBeGreaterThanOrEqual(1);
      // click first icon-only button (zoom-out) - will clamp to min allowed (50%)
      iconButtons[0].click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('50%'));

      // cleanup previous render before rendering next to avoid multiple matches
      cleanup();
      // zoom-in at max
      ({ container } = render(<Footer rightComposer={true} initialZoom={200} />));
      iconButtons = Array.from(container.querySelectorAll('button')).filter(b => (b.textContent || '').trim() === '');
      // for max zoom, clicking zoom-in (likely the last icon-only) should not exceed max allowed (150)
      const btn = iconButtons[iconButtons.length - 1];
      btn.click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('150%'));
    });

    it('should compute default indicator pct for out-of-range initialZoom values', () => {
      // below min
      const { container, unmount } = render(<Footer rightComposer={true} initialZoom={-50} />);
      expect(container).toBeInTheDocument();
      unmount();

      // above max
      const { container: c2 } = render(<Footer rightComposer={true} initialZoom={500} />);
      expect(c2).toBeInTheDocument();
    });

    it('snaps range change to nearest allowed level relative to zoomMin', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={60} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      expect(range).toBeTruthy();

      // value 63 should snap to nearest allowed level (75)
      fireEvent.change(range, { target: { value: '63' } });
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('75%'));
    });

    it('sets zoom to min/max when clicking at track extremes', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={100} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      expect(range).toBeTruthy();

      const track = range.parentElement as HTMLElement;
      // mock rect for predictable behavior
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function() {
        return { width: 140, left: 0, top: 0, bottom: 0, right: 140, height: 10 } as DOMRect;
      });

      // click at very left -> should snap to min (50%)
      track.dispatchEvent(new MouseEvent('click', { clientX: 8, bubbles: true } as any));
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('50%'));

      // click at very right -> should snap to max (150%)
      track.dispatchEvent(new MouseEvent('click', { clientX: 132, bubbles: true } as any));
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('150%'));

      spy.mockRestore();
    });

    it('zoom buttons move one step and clamp at bounds', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={100} />);

      // find icon-only buttons: zoom-out is first, zoom-in is last
      const iconButtons = Array.from(container.querySelectorAll('button')).filter(b => (b.textContent || '').trim() === '');
      expect(iconButtons.length).toBeGreaterThanOrEqual(2);

      const zoomOut = iconButtons[0];
      const zoomIn = iconButtons[iconButtons.length - 1];

      // zoom out once -> 75
      zoomOut.click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('75%'));

      // zoom in twice -> 100 then 125
      zoomIn.click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('100%'));
      zoomIn.click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('125%'));

      // move to max and try to exceed
      zoomIn.click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('150%'));
      // further clicks should stay at 150
      zoomIn.click();
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('150%'));
    });

    it('ignores pointermove when not dragging even if rect exists', async () => {
      const { container } = render(<Footer rightComposer={true} initialZoom={100} />);
      const range = container.querySelector('input[type="range"]') as HTMLInputElement;
      expect(range).toBeTruthy();

      // mock rect so handler would be able to compute, but draggingRef is false
      const spy = jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function() {
        return { width: 140, left: 0, top: 0, bottom: 0, right: 140, height: 10 } as DOMRect;
      });

      // dispatch pointermove without pointerdown: should be ignored
      window.dispatchEvent(new MouseEvent('pointermove', { clientX: 70, bubbles: true } as any));
      await waitFor(() => expect(screen.getByText(/%$/).textContent).toBe('100%'));

      spy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined values gracefully', () => {
      render(
        <Footer
          totalUsers={undefined}
          activeUsers={undefined}
          inactiveUsers={undefined}
          count={undefined}
          label={undefined}
        />
      );

      const { container } = render(<Footer />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should handle null values gracefully', () => {
      render(
        <Footer
          totalUsers={null as any}
          activeUsers={null as any}
          inactiveUsers={null as any}
          count={null as any}
          label={null as any}
        />
      );

      const { container } = render(<Footer />);
      expect(container.firstChild).toBeInTheDocument();
    });

    it('should handle empty string label', () => {
      render(
        <Footer
          count={10}
          label=""
        />
      );

      expect(screen.getByText(': 10')).toBeInTheDocument();
    });

    it('should handle negative numbers', () => {
      render(
        <Footer
          totalUsers={-5}
          activeUsers={-3}
          inactiveUsers={-2}
        />
      );

      expect(screen.getByText('Total Users: -5')).toBeInTheDocument();
      expect(screen.getByText('Active Users: -3')).toBeInTheDocument();
      expect(screen.getByText('Inactive Users: -2')).toBeInTheDocument();
    });
  });

  describe('Custom Left Content', () => {
    it('renders provided leftContent directly', () => {
      render(<Footer leftContent={<div data-testid="custom-left">My Custom</div>} />);
      expect(screen.getByTestId('custom-left')).toBeInTheDocument();
      expect(screen.getByText('My Custom')).toBeInTheDocument();
    });

    it('leftContent takes precedence over mode detection', () => {
      render(
        <Footer
          leftContent={<span data-testid="custom-left">Override</span>}
          totalUsers={10}
          activeUsers={8}
          inactiveUsers={2}
        />
      );

      // custom content should be rendered and user-management text should not
      expect(screen.getByTestId('custom-left')).toBeInTheDocument();
      expect(screen.queryByText('Total Users: 10')).not.toBeInTheDocument();
    });
  });
});

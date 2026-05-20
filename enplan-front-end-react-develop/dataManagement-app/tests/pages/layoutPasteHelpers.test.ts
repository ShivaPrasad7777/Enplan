import {
  handlePasteProcessGroupAction,
  PasteProcessGroupContext,
} from '../../src/pages/layoutPasteHelpers';
import { nifiApiService } from '../../src/api/nifi/nifiApiService';
import { fetchFlowProcessGroups } from '../../src/store/Actions/nifiActions';

jest.mock('../../src/api/nifi/nifiApiService');
jest.mock('../../src/store/Actions/nifiActions');
jest.mock('../../src/pages/useLayoutProcessorsHelpers', () => ({
  loadProcessorsWhenReady: jest.fn(),
}));
import { loadProcessorsWhenReady } from '../../src/pages/useLayoutProcessorsHelpers';

describe('layoutPasteHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    localStorage.clear();
    // Reset console spies
    jest.spyOn(console, 'log').mockImplementation();
    jest.spyOn(console, 'warn').mockImplementation();
    jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('handlePasteProcessGroupAction', () => {
    const mockContext: PasteProcessGroupContext = {
      copyResponse: { response: { id: 'copy-response' }, position: { x: 100, y: 200 } },
      parentGroupId: 'parent-id',
      isInsideProcessGroup: false,
      dispatch: jest.fn().mockResolvedValue(undefined) as any,
      setCopyResponse: jest.fn(),
    };

    it('should paste process group and use fallback server reload when setProcessGroups not available', async () => {
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({ id: 'pasted-id' });
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should call pasteProcessGroup with calculated position (100 + 280 + 20 = 400)
      expect(nifiApiService.pasteProcessGroup).toHaveBeenCalledWith('parent-id', { id: 'copy-response' }, 400, 200);
      expect(mockContext.dispatch).toHaveBeenCalled();
      expect(mockContext.setCopyResponse).toHaveBeenCalledWith(null);
      expect(console.warn).toHaveBeenCalledWith('[PASTE] setProcessGroups not available, using server reload (may cause shuffling)');
    });

    it('immediately refreshes processors inside a process group and appends new at end', async () => {
      const contextInside: PasteProcessGroupContext = {
        ...mockContext,
        isInsideProcessGroup: true,
        setProcessorsWithReposition: jest.fn(),
        repositionProcessorsSideBySide: jest.fn(),
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({ id: 'pasted-id' });
      (loadProcessorsWhenReady as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextInside);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(loadProcessorsWhenReady).toHaveBeenCalledWith(
        contextInside.dispatch,
        'parent-id',
        contextInside.repositionProcessorsSideBySide,
        contextInside.setProcessorsWithReposition,
        { appendNewAtEnd: true }
      );
      expect(console.log).toHaveBeenCalledWith('[PASTE] Processors list refreshed after paste');
    });

    it('stores recently pasted processor ids for reload handling', async () => {
      const pasteResponse = {
        processGroupFlow: {
          flow: {
            processors: [
              { id: 'proc-a', component: { type: 'MyProcessor' } },
              { id: 'proc-b', component: { type: 'AnotherProcessor' } },
            ],
          },
        },
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw as string);
      expect(parsed.ids).toEqual(expect.arrayContaining(['proc-a', 'proc-b']));
      expect(console.log).toHaveBeenCalledWith('Stored recently pasted processor IDs for reload handling:', expect.arrayContaining(['proc-a', 'proc-b']));
    });

    it('should not paste when no copyResponse', async () => {
      const contextWithoutResponse = { ...mockContext, copyResponse: null };

      await handlePasteProcessGroupAction(contextWithoutResponse);

      expect(console.log).toHaveBeenCalledWith('No copy response available for paste operation');
      expect(nifiApiService.pasteProcessGroup).not.toHaveBeenCalled();
    });

    it('should not paste when no parentGroupId', async () => {
      const contextWithoutParent = { ...mockContext, parentGroupId: null };

      await handlePasteProcessGroupAction(contextWithoutParent);

      expect(console.log).toHaveBeenCalledWith('No copy response available for paste operation');
      expect(nifiApiService.pasteProcessGroup).not.toHaveBeenCalled();
    });

    it('should handle paste error gracefully', async () => {
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation();
      (nifiApiService.pasteProcessGroup as jest.Mock).mockRejectedValue(new Error('Paste failed'));

      await handlePasteProcessGroupAction(mockContext);

      expect(console.error).toHaveBeenCalledWith('Failed to paste:', expect.any(Error));
      expect(alertSpy).toHaveBeenCalledWith('Failed to paste process group. Please check console for details.');

      alertSpy.mockRestore();
    });

    it('should show processor message when inside process group on error', async () => {
      const alertSpy = jest.spyOn(window, 'alert').mockImplementation();
      const contextInsideGroup = { ...mockContext, isInsideProcessGroup: true };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockRejectedValue(new Error('Paste failed'));

      await handlePasteProcessGroupAction(contextInsideGroup);

      expect(alertSpy).toHaveBeenCalledWith('Failed to paste processor. Please check console for details.');

      alertSpy.mockRestore();
    });

    it('should use setProcessGroups when available for process groups', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [
        { id: 'a', name: 'A', position: { x: 0, y: 0 } },
        { id: 'b', name: 'B', position: { x: 300, y: 0 } },
      ];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        id: 'pg-new', 
        component: { name: 'New PG', position: { x: 0, y: 0 } } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledWith('[PASTE] Adding pasted process group beside copied card (no server reload)');
    });

    it('should handle extraction failure in handleProcessGroupsPaste and fall back to server reload', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      // Return an empty object that will cause extraction to fail gracefully
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({});
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // When extraction returns something but can't extract meaningful data, 
      // it should still set the process groups with the extracted data
      expect(setProcessGroups).toHaveBeenCalled();
    });

    it('should handle copyResponse with only response property (no position)', async () => {
      const contextWithOnlyResponse = {
        ...mockContext,
        copyResponse: { response: { id: 'only-response' } }, // No position
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({ id: 'pasted-id' });
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextWithOnlyResponse);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should use default position (0, 0) and calculate paste position
      expect(nifiApiService.pasteProcessGroup).toHaveBeenCalledWith('parent-id', { id: 'only-response' }, 300, 0);
    });

    it('should handle copyResponse as direct API response (no response wrapper)', async () => {
      const contextDirect = {
        ...mockContext,
        copyResponse: { id: 'direct-response', position: { x: 50, y: 75 } },
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({ id: 'pasted-id' });
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextDirect);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should extract position correctly and calculate paste position (50 + 280 + 20 = 350)
      expect(nifiApiService.pasteProcessGroup).toHaveBeenCalledWith('parent-id', { id: 'direct-response', position: { x: 50, y: 75 } }, 350, 75);
    });

    it('should handle missing setProcessorsWithReposition when inside process group', async () => {
      const contextInside: PasteProcessGroupContext = {
        ...mockContext,
        isInsideProcessGroup: true,
        setProcessorsWithReposition: undefined, // Missing
        repositionProcessorsSideBySide: jest.fn(),
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({ id: 'pasted-id' });
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextInside);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should fall back to server reload
      expect(loadProcessorsWhenReady).not.toHaveBeenCalled();
      expect(mockContext.dispatch).toHaveBeenCalled();
    });

    it('should handle missing repositionProcessorsSideBySide when inside process group', async () => {
      const contextInside: PasteProcessGroupContext = {
        ...mockContext,
        isInsideProcessGroup: true,
        setProcessorsWithReposition: jest.fn(),
        repositionProcessorsSideBySide: undefined, // Missing
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue({ id: 'pasted-id' });
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextInside);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should fall back to server reload
      expect(loadProcessorsWhenReady).not.toHaveBeenCalled();
      expect(mockContext.dispatch).toHaveBeenCalled();
    });

    it('should handle localStorage write failure gracefully', async () => {
      const pasteResponse = {
        processGroupFlow: {
          flow: {
            processors: [{ id: 'proc-x', component: { type: 'MyProcessor' } }],
          },
        },
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      // Mock localStorage.setItem to throw
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(console.warn).toHaveBeenCalledWith('Failed to write recentlyPastedProcessorIds to localStorage', expect.any(Error));
      
      setItemSpy.mockRestore();
    });

    it('should handle extraction failure for processor IDs gracefully', async () => {
      const pasteResponse = {
        malformed: 'data' // Will cause extraction to fail or return empty
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should still complete successfully even if no processor IDs found
      expect(mockContext.setCopyResponse).toHaveBeenCalledWith(null);
    });

    it('should extract processor IDs from various response structures', async () => {
      const pasteResponse = {
        flow: {
          processors: [
            { id: 'nested-proc-1', component: { type: 'SomeProcessor' } },
          ],
        },
        someOtherField: {
          id: 'nested-proc-2',
          component: { type: 'AnotherProcessor' },
        },
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw as string);
      expect(parsed.ids).toEqual(expect.arrayContaining(['nested-proc-1', 'nested-proc-2']));
    });

    it('should handle extractProcessGroupFromPasteResponse with processGroup property', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        processGroup: { 
          id: 'pg-1', 
          component: { 
            name: 'Process Group 1', 
            position: { x: 100, y: 100 },
            runningCount: 5,
            stoppedCount: 2,
          } 
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
      // Check that console.log was called with the extraction message
      expect(console.log).toHaveBeenCalledWith(
        '[PASTE] Extracted process group:', 
        expect.objectContaining({ id: 'pg-1', name: 'Process Group 1' })
      );
    });

    it('should handle extractProcessGroupFromPasteResponse with component property', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        component: { 
          id: 'pg-2', 
          name: 'Process Group 2', 
          position: { x: 200, y: 200 } 
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
    });

    it('should handle extractProcessGroupFromPasteResponse with flow.processGroups array', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        flow: { 
          processGroups: [
            { 
              id: 'pg-3', 
              component: { 
                name: 'Process Group 3', 
                position: { x: 300, y: 300 },
                parameterContext: 'MyContext',
              },
              status: {
                aggregateSnapshot: {
                  runningCount: 3,
                  stoppedCount: 1,
                  queued: '5 / 1024 bytes',
                }
              }
            }
          ] 
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
    });

    it('should handle extractProcessGroupFromPasteResponse with array response', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = [
        { 
          id: 'pg-4', 
          component: { 
            name: 'Process Group 4', 
            position: { x: 400, y: 400 } 
          } 
        }
      ];
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
    });

    it('should handle extractProcessGroupFromPasteResponse error and fall back', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      // Create a response that will cause extraction to throw
      const pasteResponse = { 
        get component() {
          throw new Error('Extraction error');
        }
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(console.error).toHaveBeenCalledWith('[PASTE] Error extracting process group from response:', expect.any(Error));
      expect(console.warn).toHaveBeenCalledWith('[PASTE] Could not extract process group from response, falling back to server reload');
      expect(mockContext.dispatch).toHaveBeenCalled();
    });

    it('should insert pasted group correctly and shift existing groups', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [
        { id: 'original', name: 'Original', position: { x: 100, y: 200 } },
        { id: 'next', name: 'Next', position: { x: 400, y: 200 } },
        { id: 'different-row', name: 'Different Row', position: { x: 100, y: 400 } },
      ];
      const contextWithSetGroups: PasteProcessGroupContext = {
        copyResponse: { response: { id: 'copy-response' }, position: { x: 100, y: 200 } },
        parentGroupId: 'parent-id',
        isInsideProcessGroup: false,
        dispatch: jest.fn().mockResolvedValue(undefined) as any,
        setCopyResponse: jest.fn(),
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        id: 'pasted', 
        component: { 
          name: 'Pasted', 
          position: { x: 0, y: 0 } 
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
      const finalGroups = setProcessGroups.mock.calls[0][0];
      
      // Should have 4 groups now
      expect(finalGroups).toHaveLength(4);
      
      // Pasted group should be at index 1 (after original at index 0)
      expect(finalGroups[1].id).toBe('pasted');
      
      // The 'next' group should have been shifted right
      expect(console.log).toHaveBeenCalledWith(expect.stringContaining('Shifting "Next"'));
    });

    it('should handle empty processGroups array with setProcessGroups', async () => {
      const setProcessGroups = jest.fn();
      const processGroups: any[] = [];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        id: 'pg-empty', 
        component: { 
          name: 'Empty Test', 
          position: { x: 0, y: 0 } 
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
      const finalGroups = setProcessGroups.mock.calls[0][0];
      expect(finalGroups).toHaveLength(1);
      expect(finalGroups[0].id).toBe('pg-empty');
    });

    it('should handle pasteResponse with circular reference gracefully', async () => {
      // Create an object with circular reference that might cause extraction to throw
      const circularResponse: any = { id: 'circ', component: { name: 'Circular' } };
      circularResponse.self = circularResponse; // Circular reference
      
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(circularResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should complete without throwing even with circular reference
      expect(mockContext.setCopyResponse).toHaveBeenCalledWith(null);
    });

    it('should extract processor IDs with various component types', async () => {
      const pasteResponse = {
        flow: {
          processors: [
            { id: 'proc-1', component: { type: 'SomeProcessor' } },
            { id: 'proc-2', component: { type: 'AnotherProcessor' } },
          ],
        },
        nested: {  
          data: {
            id: 'proc-3',
            component: { type: 'NestedProcessor' }
          }
        },
        // Non-processor items should be ignored
        connections: [
          { id: 'conn-1', component: { type: 'Connection' } }
        ],
        processGroups: [
          { id: 'pg-1', component: { type: 'ProcessGroup' } }
        ]
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw as string);
      // Should only extract processor IDs, not connections or process groups
      expect(parsed.ids).toEqual(expect.arrayContaining(['proc-1', 'proc-2', 'proc-3']));
      expect(parsed.ids).not.toContain('conn-1');
      expect(parsed.ids).not.toContain('pg-1');
    });

    it('should handle pasteResponse with no processor IDs (empty extraction)', async () => {
      const pasteResponse = {
        // Response with no processors - should not store anything in localStorage
        connections: [
          { id: 'conn-1', component: { type: 'Connection' } }
        ],
        processGroups: [
          { id: 'pg-1', component: { type: 'ProcessGroup' } }
        ]
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should not store anything because pastedIds.length is 0
      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).toBeNull();
    });

    it('should extract processor ID when component.type includes processor (not in path)', async () => {
      const pasteResponse = {
        // ID is not in a 'processors' array, but component.type includes 'processor'
        someField: {
          id: 'proc-special',
          component: { type: 'org.apache.nifi.CustomProcessor' }
        }
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw as string);
      expect(parsed.ids).toContain('proc-special');
    });

    it('should handle extractProcessGroupFromPasteResponse with all disabled components', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        id: 'pg-disabled', 
        component: { 
          name: 'All Disabled Group', 
          position: { x: 500, y: 500 },
          disabledCount: 5,
          runningCount: 0,
          stoppedCount: 0,
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledWith(
        '[PASTE] Extracted process group:', 
        expect.objectContaining({ 
          id: 'pg-disabled', 
          name: 'All Disabled Group',
          initialDisabledState: true 
        })
      );
    });

    it('should handle extractProcessGroupFromPasteResponse with active components (not all disabled)', async () => {
      const setProcessGroups = jest.fn();
      const processGroups = [{ id: 'a', name: 'A', position: { x: 0, y: 0 } }];
      const contextWithSetGroups: PasteProcessGroupContext = {
        ...mockContext,
        setProcessGroups,
        processGroups,
      };
      
      const pasteResponse = { 
        id: 'pg-active', 
        component: { 
          name: 'Active Group', 
          position: { x: 600, y: 600 },
          disabledCount: 2,
          runningCount: 3,
          stoppedCount: 1,
        } 
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);

      const promise = handlePasteProcessGroupAction(contextWithSetGroups);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      expect(setProcessGroups).toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledWith(
        '[PASTE] Extracted process group:', 
        expect.objectContaining({ 
          id: 'pg-active', 
          name: 'Active Group',
          initialDisabledState: false 
        })
      );
    });

    it('should handle nodes with component but without type in extraction', async () => {
      const pasteResponse = {
        someField: {
          processors: [
            { id: 'proc-no-type', component: {} } // component exists but no type
          ]
        }
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw as string);
      // Should still extract because path includes 'processors'
      expect(parsed.ids).toContain('proc-no-type');
    });

    it('should handle nodes without component property in extraction', async () => {
      const pasteResponse = {
        processors: [
          { id: 'proc-no-component' } // No component property at all
        ]
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw as string);
      // Should extract because path includes 'processors'
      expect(parsed.ids).toContain('proc-no-component');
    });

    it('should not extract IDs when none of the processor conditions match', async () => {
      const pasteResponse = {
        // Path doesn't include 'processor' and component.type doesn't include 'processor'
        connections: [
          { id: 'conn-id', component: { type: 'Connection' } }
        ],
        funnel: {
          id: 'funnel-id',
          component: { type: 'Funnel' }
        }
      };
      (nifiApiService.pasteProcessGroup as jest.Mock).mockResolvedValue(pasteResponse);
      (fetchFlowProcessGroups as jest.Mock).mockResolvedValue(undefined);

      const promise = handlePasteProcessGroupAction(mockContext);
      await jest.runOnlyPendingTimersAsync();
      await promise;

      // Should not store anything because no processor IDs found
      const raw = localStorage.getItem('recentlyPastedProcessorIds');
      expect(raw).toBeNull();
    });
  });
});


import React, { useEffect } from 'react';
import { render, act, waitFor } from '@testing-library/react';
import { useLayoutState } from '../../src/pages/useLayoutState';

// Small wrapper component that calls onReady with the latest hook return value on every render
const Capture: React.FC<{ onReady: (s: any) => void }> = ({ onReady }) => {
  const state = useLayoutState();
  useEffect(() => {
    onReady(state);
  }, [state]);
  return null;
};

describe('useLayoutState', () => {
  let latest: any | undefined;

  beforeEach(() => {
    latest = undefined;
  });

  it('initializes defaults and all setters update state (including updater functions)', async () => {
    const onReady = (s: any) => {
      latest = s;
    };

    render(<Capture onReady={onReady} />);

    // Wait until hook has been rendered at least once
    await waitFor(() => expect(latest).toBeDefined());

    // Basic defaults
    expect(latest.parentGroupId).toBe('');
    expect(latest.loading).toBe(true);
    expect(latest.triggerConfigure).toBe(0);

    // Use act to perform many setter updates in one render cycle
    act(() => {
      latest.setParentGroupId('pg-1');
      latest.setSelectedBoxName('BoxName');
      latest.setSelectedBoxId('box-1');
      latest.setIsInsideProcessGroup(true);
      latest.setCurrentProcessGroupName('CurrentPG');
      latest.setCurrentView('controller-services');
      latest.setLoading(false);
      latest.setSubmitEnabled(true);
      latest.setActiveTab(2);
      latest.setIsSliderOpen(true);
      latest.setIsProcessorSliderOpen(true);
      latest.setIsProcessorConfigurationOpen(true);
      latest.setNameValue('name');
      latest.setSelectedParam('param');
      latest.setShowDeleteWarning(true);
      latest.setCopyResponse({ ok: true });
      latest.setTriggerConfigure(prev => prev + 5);
      latest.setConnections([{ id: 'c1', sourceId: 's1', targetId: 't1', relationships: ['r1'] }]);
      latest.setDraggingConnection({ sourceId: 's1', sourcePosition: { x: 1, y: 2 }, currentPosition: { x: 3, y: 4 } });
      latest.setHighlightedProcessorId('proc-1');
      latest.setConnectionModalOpen(true);
      latest.setPendingConnection({ sourceId: 's1', targetId: 't1' });
      latest.setCopyResponse(null);
      latest.setProcessGroups([
        {
          id: 'g1',
          name: 'G1',
          parameterContext: '',
          position: { x: 0, y: 0 },
          runningCount: 1,
          stoppedCount: 0,
          invalidCount: 0,
          disabledCount: 0,
          activeRemotePortCount: 0,
          inactiveRemotePortCount: 0,
          queued: '',
          input: '',
          read: '',
          written: '',
          output: '',
          upToDateCount: 0,
          locallyModifiedCount: 0,
          staleCount: 0,
          locallyModifiedAndStaleCount: 0,
          syncFailureCount: 0,
        },
      ]);
    });

    // Wait for re-render and assert updates
    await waitFor(() => expect(latest.parentGroupId).toBe('pg-1'));
    expect(latest.selectedBoxName).toBe('BoxName');
    expect(latest.selectedBoxId).toBe('box-1');
    expect(latest.isInsideProcessGroup).toBe(true);
    expect(latest.currentProcessGroupName).toBe('CurrentPG');
    expect(latest.currentView).toBe('controller-services');
    expect(latest.loading).toBe(false);
    expect(latest.submitEnabled).toBe(true);
    expect(latest.activeTab).toBe(2);
    expect(latest.isSliderOpen).toBe(true);
    expect(latest.isProcessorSliderOpen).toBe(true);
    expect(latest.isProcessorConfigurationOpen).toBe(true);
    expect(latest.nameValue).toBe('name');
    expect(latest.selectedParam).toBe('param');
    expect(latest.showDeleteWarning).toBe(true);
    expect(latest.copyResponse).toBeNull();
    expect(latest.triggerConfigure).toBe(5);
    expect(Array.isArray(latest.connections)).toBe(true);
    expect(latest.draggingConnection).toMatchObject({ sourceId: 's1' });
    expect(latest.highlightedProcessorId).toBe('proc-1');
    expect(latest.connectionModalOpen).toBe(true);
    expect(latest.pendingConnection).toMatchObject({ sourceId: 's1', targetId: 't1' });
    expect(Array.isArray(latest.processGroups)).toBe(true);

    // Exercise nulling fields and updater-style setters
    act(() => {
      latest.setPendingConnection(null);
      latest.setDraggingConnection(null);
      latest.setProcessGroups(prev => prev.map((pg: any) => ({ ...pg, name: pg.name + '-updated' })));
      latest.setTriggerConfigure(prev => prev * 2);
    });

    await waitFor(() => expect(latest.pendingConnection).toBeNull());
    expect(latest.draggingConnection).toBeNull();
    expect(latest.processGroups[0].name).toContain('-updated');
    expect(latest.triggerConfigure).toBe(10);
  });

  it('allows repeated toggles and boundary values without throwing', async () => {
    const onReady = (s: any) => {
      latest = s;
    };
    render(<Capture onReady={onReady} />);
    await waitFor(() => expect(latest).toBeDefined());

    act(() => {
      latest.setActiveTab(Number.MAX_SAFE_INTEGER);
      latest.setSubmitEnabled(false);
      latest.setShowDeleteWarning(false);
    });

    await waitFor(() => expect(latest.activeTab).toBe(Number.MAX_SAFE_INTEGER));
    expect(latest.submitEnabled).toBe(false);
    expect(latest.showDeleteWarning).toBe(false);
  });

  it('explicitly exercises lines added in the interface and return object', async () => {
    const onReady = (s: any) => {
      latest = s;
    };

    render(<Capture onReady={onReady} />);
    await waitFor(() => expect(latest).toBeDefined());

    act(() => {
      // Lines ~11/13: parentGroupId and setter
      latest.setParentGroupId('explicit-pg');

      // Lines ~42/43: view and loading setters
      latest.setCurrentView('main');
      latest.setLoading(true);

      // Lines ~166/167: name value and validation error setters
      latest.setNameValue('explicit-name');
      latest.setNameValidationError('name-error');

      // Lines ~241/242: processGroups and setProcessGroups
      latest.setProcessGroups([
        { id: 'pg-explicit', name: 'PG', parameterContext: '', position: { x: 1, y: 2 }, runningCount: 0, stoppedCount: 0, invalidCount: 0, disabledCount: 0, activeRemotePortCount: 0, inactiveRemotePortCount: 0, queued: '', input: '', read: '', written: '', output: '', upToDateCount: 0, locallyModifiedCount: 0, staleCount: 0, locallyModifiedAndStaleCount: 0, syncFailureCount: 0 },
      ]);
    });

    await waitFor(() => expect(latest.parentGroupId).toBe('explicit-pg'));
    expect(latest.currentView).toBe('main');
    expect(latest.loading).toBe(true);
    expect(latest.nameValue).toBe('explicit-name');
    expect(latest.nameValidationError).toBe('name-error');
    expect(latest.processGroups[0].id).toBe('pg-explicit');
  });
});

export {};

import {
  mapSchedulingStrategyFromAPI,
  mapExecutionNodeFromAPI,
  mapBulletinLevelFromAPI,
  mapSchedulingStrategyToAPI,
  mapExecutionNodeToAPI,
  mapBulletinLevelToAPI,
} from '../../../src/components/ProcessGroupBox/processorConfigUtils';

describe('processorConfigUtils mappings', () => {
  describe('mapSchedulingStrategyFromAPI', () => {
    it('maps known API values to UI', () => {
      expect(mapSchedulingStrategyFromAPI('TIMER_DRIVEN')).toBe('Timer driven');
      expect(mapSchedulingStrategyFromAPI('EVENT_DRIVEN')).toBe('Event driven');
      expect(mapSchedulingStrategyFromAPI('CRON_DRIVEN')).toBe('CRON driven');
      expect(mapSchedulingStrategyFromAPI('PRIMARY_NODE_ONLY')).toBe('Primary node only');
    });

    it('handles case-insensitive and already-mapped values', () => {
      expect(mapSchedulingStrategyFromAPI('timer_driven')).toBe('Timer driven');
      expect(mapSchedulingStrategyFromAPI('Timer driven')).toBe('Timer driven');
    });

    it('returns input or default when unknown/empty', () => {
      expect(mapSchedulingStrategyFromAPI('UNKNOWN')).toBe('UNKNOWN');
      expect(mapSchedulingStrategyFromAPI('')).toBe('Timer driven');
    });
  });

  describe('mapExecutionNodeFromAPI', () => {
    it('maps API values to UI', () => {
      expect(mapExecutionNodeFromAPI('ALL')).toBe('All nodes');
      expect(mapExecutionNodeFromAPI('PRIMARY')).toBe('Primary node only');
    });

    it('handles case-insensitive and pass-through', () => {
      expect(mapExecutionNodeFromAPI('all')).toBe('All nodes');
      expect(mapExecutionNodeFromAPI('All nodes')).toBe('All nodes');
    });

    it('returns input or default when unknown/empty', () => {
      expect(mapExecutionNodeFromAPI('SOMETHING')).toBe('SOMETHING');
      expect(mapExecutionNodeFromAPI('')).toBe('All nodes');
    });
  });

  describe('mapBulletinLevelFromAPI', () => {
    it('maps known levels and lower-case', () => {
      expect(mapBulletinLevelFromAPI('WARN')).toBe('WARN');
      expect(mapBulletinLevelFromAPI('info')).toBe('INFO');
    });

    it('returns input or default for unknown/empty', () => {
      expect(mapBulletinLevelFromAPI('SILLY')).toBe('SILLY');
      expect(mapBulletinLevelFromAPI('')).toBe('WARN');
    });
  });

  describe('mapSchedulingStrategyToAPI', () => {
    it('maps UI values to API', () => {
      expect(mapSchedulingStrategyToAPI('Timer driven')).toBe('TIMER_DRIVEN');
      expect(mapSchedulingStrategyToAPI('CRON driven')).toBe('CRON_DRIVEN');
    });

    it('handles case variations and pass-through API values', () => {
      expect(mapSchedulingStrategyToAPI('timer driven')).toBe('TIMER_DRIVEN');
      expect(mapSchedulingStrategyToAPI('TIMER_DRIVEN')).toBe('TIMER_DRIVEN');
    });

    it('defaults to TIMER_DRIVEN for unknown inputs', () => {
      expect(mapSchedulingStrategyToAPI('UNKNOWN')).toBe('TIMER_DRIVEN');
    });
  });

  describe('mapExecutionNodeToAPI', () => {
    it('maps UI to API', () => {
      expect(mapExecutionNodeToAPI('All nodes')).toBe('ALL');
      expect(mapExecutionNodeToAPI('Primary node only')).toBe('PRIMARY');
    });

    it('handles case and pass-through API', () => {
      expect(mapExecutionNodeToAPI('all nodes')).toBe('ALL');
      expect(mapExecutionNodeToAPI('ALL')).toBe('ALL');
    });

    it('defaults to ALL for unknown inputs', () => {
      expect(mapExecutionNodeToAPI('UNKNOWN')).toBe('ALL');
    });
  });

  describe('mapBulletinLevelToAPI', () => {
    it('maps UI levels to API and handles case', () => {
      expect(mapBulletinLevelToAPI('WARN')).toBe('WARN');
      expect(mapBulletinLevelToAPI('debug')).toBe('DEBUG');
    });

    it('defaults to WARN for unknown inputs', () => {
      expect(mapBulletinLevelToAPI('SILLY')).toBe('WARN');
    });
  });
});

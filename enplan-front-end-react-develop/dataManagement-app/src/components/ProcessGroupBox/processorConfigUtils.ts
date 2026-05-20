/**
 * Utility functions for mapping processor configuration values
 * between API format and UI display format
 */

/**
 * Maps API scheduling strategy value to UI display format
 * API values: "TIMER_DRIVEN", "EVENT_DRIVEN", "CRON_DRIVEN", "PRIMARY_NODE_ONLY"
 * UI values: "Timer driven", "Event driven", "CRON driven", "Primary node only"
 */
export const mapSchedulingStrategyFromAPI = (apiValue: string): string => {
  const mapping: Record<string, string> = {
    'TIMER_DRIVEN': 'Timer driven',
    'EVENT_DRIVEN': 'Event driven',
    'CRON_DRIVEN': 'CRON driven',
    'PRIMARY_NODE_ONLY': 'Primary node only',
    // Handle case-insensitive variations
    'timer_driven': 'Timer driven',
    'event_driven': 'Event driven',
    'cron_driven': 'CRON driven',
    'primary_node_only': 'Primary node only',
    // Handle already mapped values (pass through)
    'Timer driven': 'Timer driven',
    'Event driven': 'Event driven',
    'CRON driven': 'CRON driven',
    'Primary node only': 'Primary node only',
  };

  return mapping[apiValue] || apiValue || 'Timer driven';
};

/**
 * Maps API execution node value to UI display format
 * API values: "ALL", "PRIMARY"
 * UI values: "All nodes", "Primary node only"
 */
export const mapExecutionNodeFromAPI = (apiValue: string): string => {
  const mapping: Record<string, string> = {
    'ALL': 'All nodes',
    'PRIMARY': 'Primary node only',
    // Handle case-insensitive variations
    'all': 'All nodes',
    'primary': 'Primary node only',
    // Handle already mapped values (pass through)
    'All nodes': 'All nodes',
    'Primary node only': 'Primary node only',
  };

  return mapping[apiValue] || apiValue || 'All nodes';
};

/**
 * Maps API bulletin level value to UI display format
 * API values: "WARN", "INFO", "DEBUG", "ERROR", "NONE"
 * UI values: "WARN", "INFO", "DEBUG", "ERROR", "NONE" (usually same)
 */
export const mapBulletinLevelFromAPI = (apiValue: string): string => {
  const mapping: Record<string, string> = {
    'WARN': 'WARN',
    'INFO': 'INFO',
    'DEBUG': 'DEBUG',
    'ERROR': 'ERROR',
    'NONE': 'NONE',
    // Handle case-insensitive variations
    'warn': 'WARN',
    'info': 'INFO',
    'debug': 'DEBUG',
    'error': 'ERROR',
    'none': 'NONE',
  };

  return mapping[apiValue] || apiValue || 'WARN';
};

/**
 * Maps UI scheduling strategy value to API format
 * UI values: "Timer driven", "Event driven", "CRON driven", "Primary node only"
 * API values: "TIMER_DRIVEN", "EVENT_DRIVEN", "CRON_DRIVEN", "PRIMARY_NODE_ONLY"
 */
export const mapSchedulingStrategyToAPI = (uiValue: string): string => {
  const mapping: Record<string, string> = {
    'Timer driven': 'TIMER_DRIVEN',
    'Event driven': 'EVENT_DRIVEN',
    'CRON driven': 'CRON_DRIVEN',
    'Primary node only': 'PRIMARY_NODE_ONLY',
    // Handle case variations
    'timer driven': 'TIMER_DRIVEN',
    'event driven': 'EVENT_DRIVEN',
    'cron driven': 'CRON_DRIVEN',
    'primary node only': 'PRIMARY_NODE_ONLY',
    // Handle API values (pass through)
    'TIMER_DRIVEN': 'TIMER_DRIVEN',
    'EVENT_DRIVEN': 'EVENT_DRIVEN',
    'CRON_DRIVEN': 'CRON_DRIVEN',
    'PRIMARY_NODE_ONLY': 'PRIMARY_NODE_ONLY',
  };

  return mapping[uiValue] || 'TIMER_DRIVEN';
};

/**
 * Maps UI execution node value to API format
 * UI values: "All nodes", "Primary node only"
 * API values: "ALL", "PRIMARY"
 */
export const mapExecutionNodeToAPI = (uiValue: string): string => {
  const mapping: Record<string, string> = {
    'All nodes': 'ALL',
    'Primary node only': 'PRIMARY',
    // Handle case variations
    'all nodes': 'ALL',
    'primary node only': 'PRIMARY',
    // Handle API values (pass through)
    'ALL': 'ALL',
    'PRIMARY': 'PRIMARY',
  };

  return mapping[uiValue] || 'ALL';
};

/**
 * Maps UI bulletin level value to API format
 * UI values: "WARN", "INFO", "DEBUG", "ERROR", "NONE"
 * API values: "WARN", "INFO", "DEBUG", "ERROR", "NONE" (usually same)
 */
export const mapBulletinLevelToAPI = (uiValue: string): string => {
  const mapping: Record<string, string> = {
    'WARN': 'WARN',
    'INFO': 'INFO',
    'DEBUG': 'DEBUG',
    'ERROR': 'ERROR',
    'NONE': 'NONE',
    // Handle case variations
    'warn': 'WARN',
    'info': 'INFO',
    'debug': 'DEBUG',
    'error': 'ERROR',
    'none': 'NONE',
  };

  return mapping[uiValue] || 'WARN';
};


export const ZOOM_STEPS = [0.5, 1] as const;
export const DEFAULT_ZOOM_INDEX = 1;
export const REACT_FLOW_CONFIG = {};
export const REACT_FLOW_CONTAINER_STYLES = {};
export const MAIN_CONTENT_STYLES = {};
export const ZOOM_CONTAINER_STYLES = (zoomSteps: readonly number[], zoomIndex: number) => ({ transform: `scale(${zoomSteps[zoomIndex] ?? 1})` });
export const CURSOR_OVERRIDE_STYLES = '';
export const fitViewToContainer = (instance: any) => { if (instance && typeof instance.fitView === 'function') instance.fitView(); };

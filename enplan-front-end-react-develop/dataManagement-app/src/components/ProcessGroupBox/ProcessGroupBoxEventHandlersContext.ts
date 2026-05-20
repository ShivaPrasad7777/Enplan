// Context interface for event handlers to reduce parameter count
export interface ProcessGroupBoxEventHandlersContext {
  isBoxDisabled: boolean;
  onClick: ((id: string, name: string) => void) | undefined;
  onDoubleClick: ((e: React.MouseEvent) => void) | undefined;
  onMouseDown: ((e: React.MouseEvent) => void) | undefined;
  id: string;
  name: string;
  isProcessor: boolean;
  onMouseEnterForConnection: ((id: string) => void) | undefined;
  onMouseLeaveForConnection: (() => void) | undefined;
}




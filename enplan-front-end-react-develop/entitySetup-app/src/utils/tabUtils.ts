// Delegates to shared tab styles implementation to avoid duplication
// @ts-ignore
import { createTabStyles as sharedCreateTabStyles } from 'commonApp/tabUtils';

export const createTabStyles = (isActive: boolean, marginLeft: string, options?: any) =>
  // Planning Entity Setup uses hover and `width: 100%` for the underline
  sharedCreateTabStyles(isActive, marginLeft, options || { hover: true, underlineUseWidth: true });

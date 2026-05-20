// Delegates to shared tab styles implementation to avoid duplication
import { createTabStyles as sharedCreateTabStyles } from 'commonApp/tabUtils';

export const createTabStyles = (isActive: boolean, marginLeft: string) =>
  // settingsAndConfig-app used hover and `width: 100%` for the underline
  sharedCreateTabStyles(isActive, marginLeft, { hover: true, underlineUseWidth: true });


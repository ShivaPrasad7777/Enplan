// Delegates to shared tab styles implementation to avoid duplication
import { createTabStyles as sharedCreateTabStyles } from 'commonApp/tabUtils';

export const createTabStyles = (isActive: boolean, marginLeft: string) => {
  // master-app prefers left/right underline positioning; enable hover to match header behavior
  const styles: any = sharedCreateTabStyles(isActive, marginLeft, { hover: true, underlineUseWidth: false });

  // Disable color transition so text color updates instantly when switching tabs
  // (header navigation changes color instantly; mirror that behavior here)
  if (styles && typeof styles === 'object') {
    styles.transition = 'none';
  }

  return styles;
};

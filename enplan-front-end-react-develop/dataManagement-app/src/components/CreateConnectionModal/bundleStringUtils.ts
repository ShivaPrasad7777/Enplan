// Utility function to safely format bundle strings - avoids ReDoS vulnerability
/**
 * Safely removes leading and trailing " - " patterns from a string.
 * Uses simple string operations instead of regex to avoid ReDoS vulnerability.
 * 
 * @param bundleGroup - The bundle group string (may be empty)
 * @param bundleArtifact - The bundle artifact string (may be empty)
 * @returns Formatted bundle string with leading/trailing " - " removed
 */
export const formatBundleString = (bundleGroup: string | undefined, bundleArtifact: string | undefined): string => {
  const group = bundleGroup ?? '';
  const artifact = bundleArtifact ?? '';
  
  // Combine with " - " separator
  let result = `${group} - ${artifact}`;
  
  // Safely remove leading " - " pattern using string operations (no regex to avoid ReDoS)
  // Remove leading whitespace, then dash, then whitespace
  result = result.trimStart();
  if (result.startsWith('-')) {
    result = result.substring(1).trimStart();
  }
  
  // Safely remove trailing " - " pattern using string operations (no regex to avoid ReDoS)
  // Remove trailing whitespace, then dash, then whitespace
  result = result.trimEnd();
  if (result.endsWith('-')) {
    result = result.substring(0, result.length - 1).trimEnd();
  }
  
  return result;
};


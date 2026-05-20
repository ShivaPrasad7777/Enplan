// Shared processor setters object to eliminate duplication in ProcessGroupBox.tsx
import { ProcessorSetters } from './ProcessGroupBoxSharedSetters';

/**
 * Create processor setters object
 * This eliminates duplication when passing setters to processor configuration functions
 */
export const createProcessorSetters = (
  setters: ProcessorSetters
): ProcessorSetters => {
  return setters;
};



/**
 * Slider logic utilities for financial year range selection with current year constraints
 * 
 * Requirements:
 * 1. Min of 1 year should be there for CY- (at least 1 year before current year must be included)
 * 2. Min of 2 years should be there for CY+ (at least 2 years after current year must be included)
 * 3. The CY- year cannot go beyond the history year (slider cannot go below historical data availability)
 * 4. Length must remain fixed when dragging (number of years is determined by spanning years selection)
 */

/**
 * Result of computing a feasible fixed-length slider range.
 */
export interface FeasibleRangeResult {
  /** The computed start year */
  start: number;
  /** The computed end year (start + fixedLength) */
  end: number;
  /** Whether dragging is allowed (true if constraints are feasible, false otherwise) */
  draggable: boolean;
}

/**
 * Computes a feasible fixed-length slider range that satisfies all constraints.
 * 
 * Constraints:
 * - Fixed length: end - start = fixedLength
 * - CY constraints: start ≤ CY - 1 AND end ≥ CY + 2
 * - History floor: start ≥ historyFloor (selected Historical Data Start FY)
 * - Global bounds: start ≥ globalMin AND end ≤ globalMax
 * 
 * @param currentYear - The current year (CY)
 * @param historyFloor - The selected Historical Data Start FY (user-selected minimum)
 * @param globalMin - The absolute minimum year (SLIDER_MIN)
 * @param globalMax - The absolute maximum year (SLIDER_MAX)
 * @param fixedLength - The required range length (spanningYears - 1)
 * @param preferredStart - The preferred start position (from distribution table or drag)
 * @returns Feasible range with start, end, and draggable flag
 */
export const computeFeasibleFixedLengthRange = (
  currentYear: number,
  historyFloor: number,
  globalMin: number,
  globalMax: number,
  fixedLength: number,
  preferredStart: number
): FeasibleRangeResult => {
  // Calculate the feasible interval for the start position
  // sLower: earliest valid start
  const sLower = Math.max(
    historyFloor,                    // Cannot start before selected history floor
    globalMin,                        // Cannot start before global minimum
    currentYear + 2 - fixedLength     // Must end at CY+2 or later
  );
  
  // sUpper: latest valid start
  const sUpper = Math.min(
    currentYear - 1,                  // Must start at CY-1 or earlier
    globalMax - fixedLength           // Cannot end beyond global maximum
  );
  
  // Check if constraints are feasible
  if (sLower > sUpper) {
    // Infeasible: place at best-effort position (closest to history floor)
    // Clamp to global bounds while maintaining fixed length
    let bestStart = Math.max(globalMin, historyFloor);
    let bestEnd = bestStart + fixedLength;
    
    if (bestEnd > globalMax) {
      bestEnd = globalMax;
      bestStart = bestEnd - fixedLength;
    }
    
    // Final clamp
    bestStart = Math.max(globalMin, Math.min(globalMax - fixedLength, bestStart));
    bestEnd = bestStart + fixedLength;
    
    return {
      start: bestStart,
      end: bestEnd,
      draggable: false
    };
  }
  
  // Feasible: clamp preferred start into valid interval
  const clampedStart = Math.max(sLower, Math.min(sUpper, preferredStart));
  
  return {
    start: clampedStart,
    end: clampedStart + fixedLength,
    draggable: true
  };
};

/**
 * Normalizes slider drag with fixed-length constraint.
 * Maintains constant range length while respecting CY, history floor, and global bounds.
 * 
 * Constraints enforced:
 * - Fixed length: end - start = fixedLength
 * - At least 1 year before CY must be included (start <= CY - 1)
 * - At least 2 years after CY must be included (end >= CY + 2)
 * - Range cannot go below historyFloor (selected Historical Data Start FY)
 * - Range cannot exceed global bounds [min, max]
 * 
 * @param value - The proposed [start, end] range from the slider
 * @param currentYear - The current year (CY marker position)
 * @param historyFloor - The selected Historical Data Start FY (minimum allowed start)
 * @param globalMin - Minimum allowed year (global slider minimum)
 * @param globalMax - Maximum allowed year (global slider maximum)
 * @param fixedLength - The required constant length of the range (spanningYears - 1)
 * @param activeThumb - Which thumb is being dragged (0 = left, 1 = right, undefined = programmatic)
 * @returns Normalized [start, end] range with fixed length
 */
export const normalizeFixedLength = (
  value: number | number[],
  currentYear: number,
  historyFloor: number,
  globalMin: number,
  globalMax: number,
  fixedLength: number,
  activeThumb?: number
): number[] => {
  const range = Array.isArray(value) ? value : [value, value];
  let [proposedStart, proposedEnd] = range;

  // Determine intended start based on which thumb moved
  let intendedStart: number;
  if (activeThumb === 1) {
    // Right thumb moved: infer start from end
    intendedStart = proposedEnd - fixedLength;
  } else {
    // Left thumb moved or programmatic: use start directly
    intendedStart = proposedStart;
  }

  // Use the feasibility helper to clamp within valid interval
  const result = computeFeasibleFixedLengthRange(
    currentYear,
    historyFloor,
    globalMin,
    globalMax,
    fixedLength,
    intendedStart
  );

  return [result.start, result.end];
};

/**
 * Calculates initial range based on spanning years distribution around current year.
 * Uses the distribution table to determine preferred placement, then applies
 * feasibility constraints via computeFeasibleFixedLengthRange.
 * 
 * @param spanningYears - Total number of years (5, 10, 15, 20, 25, or 30)
 * @param currentYear - The current year (CY)
 * @param distribution - Distribution table mapping spanning years to {before, after}
 * @param historyFloor - The selected Historical Data Start FY (minimum allowed start)
 * @param globalMin - Absolute minimum year (SLIDER_MIN)
 * @param globalMax - Absolute maximum year (SLIDER_MAX)
 * @returns Initial [start, end] range that satisfies all constraints
 */
export const calculateInitialRange = (
  spanningYears: number,
  currentYear: number,
  distribution: Record<number, { before: number; after: number }>,
  historyFloor: number,
  globalMin: number,
  globalMax: number
): number[] => {
  const config = distribution[spanningYears];
  const fixedLength = spanningYears - 1;
  
  // Determine preferred start from distribution table
  let preferredStart: number;
  if (!config) {
    // Fallback: distribute evenly
    const half = Math.floor(fixedLength / 2);
    preferredStart = currentYear - half;
  } else {
    preferredStart = currentYear - config.before;
  }
  
  // Apply feasibility constraints
  const result = computeFeasibleFixedLengthRange(
    currentYear,
    historyFloor,
    globalMin,
    globalMax,
    fixedLength,
    preferredStart
  );
  
  return [result.start, result.end];
};

/**
 * Calculates initial range and draggable state based on spanning years distribution.
 * This version returns both the range and whether dragging should be enabled.
 * 
 * @param spanningYears - Total number of years (5, 10, 15, 20, 25, or 30)
 * @param currentYear - The current year (CY)
 * @param distribution - Distribution table mapping spanning years to {before, after}
 * @param historyFloor - The selected Historical Data Start FY (minimum allowed start)
 * @param globalMin - Absolute minimum year (SLIDER_MIN)
 * @param globalMax - Absolute maximum year (SLIDER_MAX)
 * @returns Object with range [start, end] and draggable flag
 */
export const calculateInitialRangeWithDraggable = (
  spanningYears: number,
  currentYear: number,
  distribution: Record<number, { before: number; after: number }>,
  historyFloor: number,
  globalMin: number,
  globalMax: number
): { range: number[]; draggable: boolean } => {
  const config = distribution[spanningYears];
  const fixedLength = spanningYears - 1;
  
  // Determine preferred start from distribution table
  let preferredStart: number;
  if (!config) {
    // Fallback: distribute evenly
    const half = Math.floor(fixedLength / 2);
    preferredStart = currentYear - half;
  } else {
    preferredStart = currentYear - config.before;
  }
  
  // Apply feasibility constraints
  const result = computeFeasibleFixedLengthRange(
    currentYear,
    historyFloor,
    globalMin,
    globalMax,
    fixedLength,
    preferredStart
  );
  
  return {
    range: [result.start, result.end],
    draggable: result.draggable
  };
};

// Helper functions for MultiSelectField to reduce cognitive complexity


export function getSelectedValues(value: string[]): string[] {
  return Array.isArray(value)
    ? value.filter((v) => v !== '__select_all__' && v && v.trim() !== '' && v !== '[]')
    : [];
}

export function getMenuHeight(optionCount: number, maxDropdownHeight: number): number {
  const ROW_HEIGHT = 42;
  const SELECT_ALL_ROWS = optionCount > 0 ? 1 : 0;
  const DIVIDER_PX = optionCount > 0 ? 1 : 0;
  const EXTRA_CHROME_PX = 11;
  const totalRows = optionCount > 0 ? (optionCount + SELECT_ALL_ROWS) : 1;
  const calculatedHeight = totalRows * ROW_HEIGHT + DIVIDER_PX + EXTRA_CHROME_PX;
  return Math.min(calculatedHeight, maxDropdownHeight);
}

// Instead of selector booleans, provide explicit methods for each state and for error/computedError
export function getFinalErrorFromError(error: boolean): boolean {
  return error;
}

export function getFinalErrorFromComputedError(computedError: boolean): boolean {
  return computedError;
}

export function getFinalErrorDisabled(): boolean {
  return false;
}

export function getFinalErrorReadOnly(): boolean {
  return false;
}

export function getFinalErrorMessageErrorTrue(errorMessage?: string): string | undefined {
  return errorMessage;
}

export function getFinalErrorMessageErrorFalse(): string | undefined {
  return undefined;
}

export function getFinalErrorMessageComputedErrorTrue(computedErrorMessage?: string): string | undefined {
  return computedErrorMessage;
}

export function getFinalErrorMessageComputedErrorFalse(): string | undefined {
  return undefined;
}

export function getFinalErrorMessageDisabled(): string | undefined {
  return undefined;
}

export function getFinalErrorMessageReadOnly(): string | undefined {
  return undefined;
}

/* Custom test typings to smooth over test-suite TypeScript issues during refactor
   These augmentations provide broad typings for jest spies and common test helpers.
   They are intentionally permissive to avoid changing test semantics.
*/
declare namespace jest {
  // Broadly typed SpyInstance for legacy test code
  interface SpyInstance<T = any, Y extends any[] = any[]> {
    mockClear(): void;
    mockReset(): void;
    mockRestore(): void;
    mockImplementation(fn: (...args: Y) => T): this;
    mockImplementationOnce(fn: (...args: Y) => T): this;
    mockReturnValue(val: T): this;
    mockResolvedValue(val: T extends PromiseLike<infer U> ? U : T): this;
    mockResolvedValueOnce(val: T extends PromiseLike<infer U> ? U : T): this;
    mockRejectedValue(val: any): this;
    mockRejectedValueOnce(val: any): this;
  }
}

// Provide global helper to cast partial fixtures safely in tests
declare function asPartial<T>(obj: Partial<T>): T;

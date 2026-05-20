import {
  computeFeasibleFixedLengthRange,
  normalizeFixedLength,
  calculateInitialRange,
  calculateInitialRangeWithDraggable
} from '../../src/utils/sliderLogic';

describe('sliderLogic utilities (updated)', () => {
  describe('computeFeasibleFixedLengthRange', () => {
    it('returns clamped preferred start when feasible', () => {
      const currentYear = 2025;
      const historyFloor = 2015;
      const globalMin = 1995;
      const globalMax = 2060;
      const fixedLength = 4;
      const preferredStart = 2021; // will be clamped to sLower=2023

      const res = computeFeasibleFixedLengthRange(
        currentYear,
        historyFloor,
        globalMin,
        globalMax,
        fixedLength,
        preferredStart
      );

      expect(res.draggable).toBe(true);
      expect(res.start).toBeGreaterThanOrEqual(2023);
      expect(res.end - res.start).toBe(fixedLength);
    });

    it('returns best-effort placement and non-draggable when infeasible and end>max adjustment needed', () => {
      const currentYear = 2025;
      const historyFloor = 2050; // forces infeasible
      const globalMin = 1995;
      const globalMax = 2060;
      const fixedLength = 20;
      const preferredStart = 2000;

      const res = computeFeasibleFixedLengthRange(
        currentYear,
        historyFloor,
        globalMin,
        globalMax,
        fixedLength,
        preferredStart
      );

      // best effort should clamp end to globalMax
      expect(res.draggable).toBe(false);
      expect(res.end).toBeLessThanOrEqual(globalMax);
      expect(res.end - res.start).toBe(fixedLength);
    });

    it('clamps preferredStart to sUpper when preferred is too large', () => {
      const currentYear = 2025;
      const historyFloor = 1995;
      const globalMin = 1995;
      const globalMax = 2060;
      const fixedLength = 4;
      const preferredStart = 2040; // too large; sUpper will be <= 2024

      const res = computeFeasibleFixedLengthRange(
        currentYear,
        historyFloor,
        globalMin,
        globalMax,
        fixedLength,
        preferredStart
      );

      expect(res.draggable).toBe(true);
      expect(res.start).toBeLessThanOrEqual(currentYear - 1);
      expect(res.end - res.start).toBe(fixedLength);
    });
  });

  describe('normalizeFixedLength', () => {
    it('infers start from right thumb when activeThumb===1', () => {
      const currentYear = 2025;
      const historyFloor = 1995;
      const fixedLength = 10;
      const value = [2010, 2030];

      const res = normalizeFixedLength(value, currentYear, historyFloor, 1995, 2060, fixedLength, 1);
      // intended start should be 2030-10
      expect(res[0]).toBe(2020);
      expect(res[1] - res[0]).toBe(fixedLength);
    });

    it('uses left thumb proposed start when activeThumb!==1 and clamps to sUpper if needed', () => {
      const currentYear = 2025;
      const historyFloor = 1995;
      const fixedLength = 5;
      const value = [2030, 2035]; // proposedStart 2030 > sUpper (2024)

      const res = normalizeFixedLength(value, currentYear, historyFloor, 1995, 2060, fixedLength, 0);
      expect(res[0]).toBeLessThanOrEqual(currentYear - 1);
      expect(res[1] - res[0]).toBe(fixedLength);
    });
  });

  describe('calculateInitialRange and calculateInitialRangeWithDraggable', () => {
    it('calculateInitialRange uses distribution when provided', () => {
      const distribution = { 5: { before: 2, after: 2 } } as any;
      const res = calculateInitialRange(5, 2025, distribution, 2015, 1995, 2060);
      expect(res[0]).toBe(2023);
      expect(res[1] - res[0]).toBe(4);
    });

    it('calculateInitialRange falls back when distribution missing', () => {
      const res = calculateInitialRange(7, 2025, {} as any, 1995, 1995, 2060);
      // window length should be spanningYears-1
      expect(res[1] - res[0]).toBe(6);
    });

    it('calculateInitialRangeWithDraggable returns non-draggable when infeasible', () => {
      const distribution = { 30: { before: 5, after: 24 } } as any;
      // pick a historyFloor that makes constraints infeasible
      const { range, draggable } = calculateInitialRangeWithDraggable(30, 2025, distribution, 2050, 1995, 2060);
      expect(draggable).toBe(false);
      expect(range[1] - range[0]).toBe(29);
    });

    it('calculateInitialRangeWithDraggable fallback preferredStart (no config) and returns draggable true when feasible', () => {
      const distribution = {} as any;
      // spanningYears 7 => fixedLength = 6, half = 3, preferredStart = CY - 3
      const { range, draggable } = calculateInitialRangeWithDraggable(7, 2025, distribution, 1995, 1995, 2060);
      expect(draggable).toBe(true);
      expect(range[1] - range[0]).toBe(6);
    });
  });
});

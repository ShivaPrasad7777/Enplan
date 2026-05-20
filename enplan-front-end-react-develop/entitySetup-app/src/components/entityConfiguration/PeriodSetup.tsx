import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store/configureStore';
import WeekNameFormatPanel from '../common/WeekNameFormatPanel/WeekNameFormatPanel';
import FinancialYearSection from './FinancialYearSection';
import WeekSetupSection from './WeekSetupSection';
import { 
  MONTHS,
  DEFAULT_PERIOD_SETUP_DATA,
  DEFAULT_FINANCIAL_YEAR_FORMAT,
  DEFAULT_WEEK_NAME_FORMAT,
  SLIDER_MIN,
  SLIDER_MAX,
  SPANNING_YEARS_DISTRIBUTION
  ,
  HISTORICAL_DATA_YEARS
} from '../../constants/periodSetupConstants';
import { 
  generateFinancialYearName, 
  generateWeekName, 
  calculateFinancialYearYears
} from 'commonApp/formatUtils';
import { normalizeFixedLength, calculateInitialRangeWithDraggable, computeFeasibleFixedLengthRange } from 'commonApp/sliderLogic';
import { 
  updatePeriodSetupData,
  fetchPeriodSetup
} from '../../store/Actions/periodSetupActions';
import './PeriodSetup.scss';

interface PeriodSetupProps {
  entityId: string;
  isEditMode: boolean;
  onDataChange?: (hasChanges: boolean) => void;
}

const PeriodSetup: React.FC<PeriodSetupProps> = ({ 
  entityId, 
  isEditMode, 
  onDataChange
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const periodSetupState = useSelector((state: RootState) => state.periodSetup[entityId]);
  
  // Local state for UI
  const [sliderValue, setSliderValue] = useState<number[]>([2015, 2020]);
  const [isDragDisabled, setIsDragDisabled] = useState<boolean>(false);
  const [isWeekFormatPanelOpen, setIsWeekFormatPanelOpen] = useState<boolean>(false);
  
  // Track previous values to detect actual changes (not re-renders)
  const prevSpanningYearsRef = useRef<string | undefined>(undefined);
  const prevHistoricalDataRef = useRef<string | undefined>(undefined);

  // Function to detect format from existing name
  const detectFormatFromName = (name: string): string => {
    if (!name) return DEFAULT_FINANCIAL_YEAR_FORMAT;
    
    // Check for FY {yyyy} - {yyyy} format (FY 2025 - 2026)
    if (/FY \d{4} - \d{4}/.exec(name)) {
      return 'FY {yyyy} - {yyyy}';
    }
    // Check for FY {yyyy} - {yy} format (FY 2019 - 20 or FY 2019 - 19)
    if (/FY \d{4} - \d{2}/.exec(name)) {
      return 'FY {yyyy} - {yy}';
    }
    // Check for FY {yy} - {yy} format (FY 25 - 26)
    if (/FY \d{2} - \d{2}/.exec(name)) {
      return 'FY {yy} - {yy}';
    }
    // Check for FY {yyyy} format (FY 2025)
    if (/FY \d{4}$/.exec(name)) {
      return 'FY {yyyy}';
    }
    // Check for FY {yy} format (FY 25)
    if (/FY \d{2}$/.exec(name)) {
      return 'FY {yy}';
    }
    
    return DEFAULT_FINANCIAL_YEAR_FORMAT;
  };

  // Function to detect week format from existing name
  const detectWeekFormatFromName = (name: string): string => {
    if (!name) return DEFAULT_WEEK_NAME_FORMAT;
    
    // Check for W{ww}-{YY} format (W01-25 or W1-25)
    if (/^W\d{1,2}-\d{2}$/.exec(name)) {
      return 'W{ww}-{YY}';
    }
    // Check for W{ww} format (W01 or W1)
    if (/^W\d{1,2}$/.exec(name)) {
      return 'W{ww}';
    }
    // Check for Week {ww}, {yyyy} format (Week 01, 2025 or Week 1, 2025)
    if (/^Week \d{1,2}, \d{4}$/.exec(name)) {
      return 'Week {ww}, {yyyy}';
    }
    // Check for {yyyy}-W{ww} format (2025-W01 or 2025-W1)
    if (/^\d{4}-W\d{1,2}$/.exec(name)) {
      return '{yyyy}-W{ww}';
    }
    
    return DEFAULT_WEEK_NAME_FORMAT;
  };

  // Get data from Redux state or use defaults
  const financialYearData = periodSetupState?.data?.financialYear ?? {};
  const detectedFormat = detectFormatFromName(financialYearData.name);
  
  const financialYear = {
    ...DEFAULT_PERIOD_SETUP_DATA.financialYear,
    ...financialYearData,
    format: financialYearData.format ?? detectedFormat
  };

  // Note: slider start is stored separately in `userViewStartFY`

  // Get week setup data and detect format
  const weekSetupData = periodSetupState?.data?.weekSetup ?? {};
  const detectedWeekFormat = detectWeekFormatFromName(weekSetupData.name);
  
  const weekSetup = {
    ...DEFAULT_PERIOD_SETUP_DATA.weekSetup,
    ...weekSetupData,
    format: weekSetupData.format ?? detectedWeekFormat
  };

  // Store detected format in Redux when component loads (only once)
  useEffect(() => {
    if (financialYearData.name && !financialYearData.format && detectedFormat !== DEFAULT_FINANCIAL_YEAR_FORMAT) {
      dispatch(updatePeriodSetupData(entityId, 'financialYear.format', detectedFormat) as any);
    }
  }, [entityId]); // Only run when entityId changes (component mount)

  // Store detected week format in Redux when component loads (only once)
  useEffect(() => {
    if (weekSetupData.name && !weekSetupData.format && detectedWeekFormat !== DEFAULT_WEEK_NAME_FORMAT) {
      dispatch(updatePeriodSetupData(entityId, 'weekSetup.format', detectedWeekFormat) as any);
    }
  }, [entityId]); // Only run when entityId changes (component mount)

  // Form validation - removed unused function

  // Check if form has changes
  const hasFormChanges = useCallback(() => {
    if (!periodSetupState?.originalData) return false;
    return JSON.stringify(periodSetupState.data) !== JSON.stringify(periodSetupState.originalData);
  }, [periodSetupState]);

  // Load data when component mounts or entityId changes
  useEffect(() => {
    if (entityId) {
      dispatch(fetchPeriodSetup(entityId) as any);
    }
  }, [entityId, dispatch]);

  // When switching to edit mode, ensure we have the latest saved data
  useEffect(() => {
    if (isEditMode && entityId) {
      // This effect ensures we have the latest saved data when entering edit mode
      // The data is already loaded by the parent component, so no action needed here
    }
  }, [isEditMode, entityId, periodSetupState, financialYear, weekSetup]);

  // Notify parent about data changes
  useEffect(() => {
    if (onDataChange) {
      onDataChange(hasFormChanges());
    }
  }, [hasFormChanges, onDataChange]);

  // Recalculate `userViewStartFY` only when spanningYears or historicalDataStartFY actually CHANGE.
  // This ensures the slider position updates correctly when the user changes spanning years,
  // but preserves manually dragged positions (which only update userViewStartFY).
  useEffect(() => {
    const currentSpanningYears = financialYear.spanningYears;
    const currentHistoricalData = financialYear.historicalDataStartFY;
    
    // Determine if this is the initial mount or an actual value change
    const isInitialMount = prevSpanningYearsRef.current === undefined;
    const spanningYearsChanged = !isInitialMount && prevSpanningYearsRef.current !== currentSpanningYears;
    const historicalDataChanged = !isInitialMount && prevHistoricalDataRef.current !== currentHistoricalData;
    
    // Calculate userViewStartFY if:
    // 1. Initial mount AND userViewStartFY doesn't exist yet (first time setup)
    // 2. Spanning years actually changed (user changed the dropdown)
    // 3. Historical data actually changed (user changed the dropdown)
    const shouldCalculate = 
      currentSpanningYears &&
      currentHistoricalData &&
      (
        (isInitialMount && !financialYear.userViewStartFY) ||
        spanningYearsChanged ||
        historicalDataChanged
      );
    
    if (shouldCalculate) {
      const spanYears = parseInt(currentSpanningYears.split(' ')[0]);
      const currentYear = new Date().getFullYear();

      const historyFloor = parseInt(currentHistoricalData);

      // Calculate initial range using distribution table and persist only the slider start
      const { range } = calculateInitialRangeWithDraggable(
        spanYears,
        currentYear,
        SPANNING_YEARS_DISTRIBUTION,
        historyFloor,
        SLIDER_MIN,
        SLIDER_MAX
      );

      // Persist the computed start as the userViewStartFY (do NOT touch historicalDataStartFY)
      dispatch(updatePeriodSetupData(entityId, 'financialYear.userViewStartFY', range[0].toString()) as any);
    }
    
    // Update refs to current values for next comparison (do this regardless of whether we calculated)
    prevSpanningYearsRef.current = currentSpanningYears;
    prevHistoricalDataRef.current = currentHistoricalData;
  }, [financialYear.spanningYears, financialYear.historicalDataStartFY, financialYear.userViewStartFY, entityId, dispatch]);

  // Sync slider display with Redux state (Historical Data Start FY + Spanning Years)
  // The slider range represents which years will be available in dropdowns across the system
  // The slider is draggable and updates Redux on release (for save) but not the dropdown display
  useEffect(() => {
    const spanStr = financialYear.spanningYears;
    const currentYear = new Date().getFullYear();

    // Preferred start is userViewStartFY if present (non-null/undefined), otherwise fall back to historicalDataStartFY
    const preferredStartStr = financialYear.userViewStartFY ?? financialYear.historicalDataStartFY;

    if (preferredStartStr && spanStr) {
      const spanYears = parseInt(spanStr.split(' ')[0]);
      const desiredStart = parseInt(preferredStartStr);

      if (!isNaN(desiredStart) && !isNaN(spanYears)) {
        const fixedLength = spanYears - 1;
        // Use the selected Historical Data Start FY as the history floor constraint
        const historyFloorConstraint = financialYear.historicalDataStartFY
          ? parseInt(financialYear.historicalDataStartFY)
          : getHistoryFloorFallback();

        const result = computeFeasibleFixedLengthRange(
          currentYear,
          historyFloorConstraint,
          SLIDER_MIN,
          SLIDER_MAX,
          fixedLength,
          desiredStart
        );

        setSliderValue([result.start, result.end]);
        setIsDragDisabled(!result.draggable);
      }
    } else if (!preferredStartStr && !spanStr) {
      // Reset slider if no inputs selected
      setSliderValue([SLIDER_MIN, SLIDER_MIN]);
      setIsDragDisabled(true);
    }
  }, [financialYear.userViewStartFY, financialYear.historicalDataStartFY, financialYear.spanningYears]);

  // Handle financial year changes with auto-generation
  const handleFinancialYearChange = (field: string, value: string) => {
    dispatch(updatePeriodSetupData(entityId, `financialYear.${field}`, value) as any);
    
    // Auto-fill end month when start month changes
    if (field === 'startMonth') {
      const startIndex = MONTHS.indexOf(value);
      const endIndex = (startIndex + 11) % 12;
      const endMonth = MONTHS[endIndex];
      dispatch(updatePeriodSetupData(entityId, 'financialYear.endMonth', endMonth) as any);
      
      // Always regenerate name when months change, using the current format
      const { financialYearStart, financialYearEnd } = calculateFinancialYearYears(
        value, 
        endMonth, 
        MONTHS
      );
      
      const generatedName = generateFinancialYearName(financialYear.format, financialYearStart, financialYearEnd);
      dispatch(updatePeriodSetupData(entityId, 'financialYear.name', generatedName) as any);
    } else if (field === 'endMonth') {
      // Always regenerate name when end month changes, using the current format
      if (financialYear.startMonth) {
        const { financialYearStart, financialYearEnd } = calculateFinancialYearYears(
          financialYear.startMonth, 
          value, 
          MONTHS
        );
        const generatedName = generateFinancialYearName(financialYear.format, financialYearStart, financialYearEnd);
        dispatch(updatePeriodSetupData(entityId, 'financialYear.name', generatedName) as any);
      }
    }
  };

  // Handle week setup changes with auto-generation
  const handleWeekSetupChange = (field: string, value: string) => {
    dispatch(updatePeriodSetupData(entityId, `weekSetup.${field}`, value) as any);
    
    // Only regenerate name if there's no existing name (new record) or if format was explicitly changed
    if ((field === 'monthForWeekOne' || field === 'startingDayOfWeek') && !weekSetup.name) {
      const monthForWeekOne = field === 'monthForWeekOne' ? value : weekSetup.monthForWeekOne;
      const startingDayOfWeek = field === 'startingDayOfWeek' ? value : weekSetup.startingDayOfWeek;
      
      if (monthForWeekOne && startingDayOfWeek) {
        const generatedName = generateWeekName(weekSetup.format);
        dispatch(updatePeriodSetupData(entityId, 'weekSetup.name', generatedName) as any);
      }
    }
  };

  // Helper: parse spanning years string like "10 years" -> 10
  const parseSpanYears = (spanStr?: string) => {
    if (!spanStr) return NaN;
    return parseInt(spanStr.split(' ')[0]);
  };

  // Helper: compute the history floor fallback
  const getHistoryFloorFallback = () => (HISTORICAL_DATA_YEARS.length > 0 ? parseInt(HISTORICAL_DATA_YEARS[0]) : SLIDER_MIN);

  // Helper: normalize value using current financialYear context
  const normalizeForValue = (value: number | number[], activeThumb?: number) => {
    const currentYear = new Date().getFullYear();
    const spanYears = parseSpanYears(financialYear.spanningYears);
    if (isNaN(spanYears)) return Array.isArray(value) ? value : [value, value];
    const fixedLength = spanYears - 1;
    const historyFloorConstraint = financialYear.historicalDataStartFY
      ? parseInt(financialYear.historicalDataStartFY)
      : getHistoryFloorFallback();

    return normalizeFixedLength(
      value,
      currentYear,
      historyFloorConstraint,
      SLIDER_MIN,
      SLIDER_MAX,
      fixedLength,
      activeThumb
    );
  };

  // Handle slider drag - provides visual feedback during interaction
  // This updates local state only for immediate visual feedback
  const handleSliderChange = (event: Event & { activeThumb?: number }, newValue: number | number[]) => {
    // Normalize using shared helper (preserves history floor and fixed length rules)
    const activeThumb = event?.activeThumb;
    const normalizedValue = normalizeForValue(newValue, activeThumb);

    // Update local slider state for immediate visual feedback during drag
    setSliderValue(normalizedValue);
  };

  // Handle slider release - updates Redux immediately so save will use the dragged value
  // This updates the underlying data but does NOT trigger dropdown re-render in FinancialYearSection
  const handleSliderCommit = (event: Event & { activeThumb?: number }, newValue: number | number[]) => {
    const activeThumb = event?.activeThumb;
    const normalizedValue = normalizeForValue(newValue, activeThumb);

    // Persist only the slider's start into userViewStartFY (do NOT change historicalDataStartFY)
    dispatch(updatePeriodSetupData(entityId, 'financialYear.userViewStartFY', normalizedValue[0].toString()) as any);
  };

  // Handle format panel open/close
  const handleWeekFormatLinkClick = () => {
    setIsWeekFormatPanelOpen(true);
  };

  // Handle week format save
  const handleWeekFormatSave = (format: string) => {
    dispatch(updatePeriodSetupData(entityId, 'weekSetup.format', format) as any);
    
    // Regenerate week name with new format
    if (weekSetup.monthForWeekOne && weekSetup.startingDayOfWeek) {
      const generatedName = generateWeekName(format);
      dispatch(updatePeriodSetupData(entityId, 'weekSetup.name', generatedName) as any);
    }
    
    setIsWeekFormatPanelOpen(false);
  };

  return (
    <Box className="period-setup">
      {/* Financial Year Setup Section */}
      <FinancialYearSection
        financialYear={financialYear}
        sliderValue={sliderValue}
        isDragDisabled={isDragDisabled}
        onFinancialYearChange={handleFinancialYearChange}
        onSliderChange={handleSliderChange}
        onSliderCommit={handleSliderCommit}
        isEditMode={isEditMode}
      />

      {/* Divider */}
      <Box className="period-setup__divider" />

      {/* Week Setup Section */}
      <WeekSetupSection
        weekSetup={weekSetup}
        onWeekSetupChange={handleWeekSetupChange}
        onFormatLinkClick={handleWeekFormatLinkClick}
        isEditMode={isEditMode}
      />

      {/* Week Name Format Panel */}
      <WeekNameFormatPanel
        isOpen={isWeekFormatPanelOpen}
        onClose={() => setIsWeekFormatPanelOpen(false)}
        onSave={handleWeekFormatSave}
        currentFormat={weekSetup.format}
        hasAutoGeneratedContent={!!weekSetup.name}
      />
    </Box>
  );
};

export default PeriodSetup;
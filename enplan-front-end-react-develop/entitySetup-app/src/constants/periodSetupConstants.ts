import { PeriodSetupData } from '../services/periodSetupService';

// Period Setup Constants
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const WEEK_DAYS = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export const SPANNING_YEARS_OPTIONS = [
  '5 years', '10 years', '15 years', '20 years', '25 years', '30 years'
];

export const HISTORICAL_DATA_YEARS = Array.from({ length: 11 }, (_, i) => (2015 + i).toString());

// Slider constants
export const SLIDER_MIN = 1995;
export const SLIDER_MAX = 2060;
export const SLIDER_RAIL_WIDTH = 370; // Increased to provide a longer rail/track for better spacing

// Spanning years distribution table (CY− / CY / CY+)
// Defines initial slider positioning around current year based on selected spanning years
// This determines which years are available in dropdowns across the system
// 
// Requirements:
// - Progress bar should update initially according to this table
// - User can drag the progress bar, but its length should remain unchanged
// - Min of 1 year for CY- (at least 1 year before current year)
// - Min of 2 years for CY+ (at least 2 years after current year)
//
// Format: spanningYears => { before: years before CY, after: years after CY }
// Total = before + 1 (CY itself) + after
export const SPANNING_YEARS_DISTRIBUTION: Record<number, { before: number; after: number }> = {
  5: { before: 2, after: 2 },    // CY-2, CY, CY+2   (2+1+2=5)
  10: { before: 2, after: 7 },   // CY-2, CY, CY+7   (2+1+7=10)
  15: { before: 3, after: 11 },  // CY-3, CY, CY+11  (3+1+11=15)
  20: { before: 5, after: 14 },  // CY-5, CY, CY+14  (5+1+14=20)
  25: { before: 5, after: 19 },  // CY-5, CY, CY+19  (5+1+19=25)
  30: { before: 5, after: 24 },  // CY-5, CY, CY+24  (5+1+24=30)
};

// Default formats
export const DEFAULT_FINANCIAL_YEAR_FORMAT = 'FY {yy} - {yy}';
export const DEFAULT_WEEK_NAME_FORMAT = 'W{ww}-{YY}';

// Default state for period setup
export const DEFAULT_PERIOD_SETUP_DATA: PeriodSetupData = {
  financialYear: {
    name: '',
    startMonth: '',
    endMonth: '',
    historicalDataStartFY: '',
    spanningYears: '',
    format: DEFAULT_FINANCIAL_YEAR_FORMAT,
  },
  weekSetup: {
    name: '',
    monthForWeekOne: '',
    startingDayOfWeek: '',
    format: DEFAULT_WEEK_NAME_FORMAT,
  }
};

// Default state for period setup entity
export const DEFAULT_PERIOD_SETUP_ENTITY_STATE = {
  data: DEFAULT_PERIOD_SETUP_DATA,
  originalData: DEFAULT_PERIOD_SETUP_DATA,
  isDataModified: false,
  isDataSaved: false,
  loading: false,
  error: null,
};

// Financial Year Format Options
export const FINANCIAL_YEAR_FORMAT_OPTIONS = [
  { value: 'FY {yy} - {yy}', label: 'FY {yy} - {yy}', isDefault: true },
  { value: 'FY {yyyy} - {yy}', label: 'FY {yyyy} - {yy}', isDefault: false },
  { value: 'FY {yyyy} - {yyyy}', label: 'FY {yyyy} - {yyyy}', isDefault: false },
  { value: 'FY {yyyy}', label: 'FY {yyyy}', isDefault: false },
  { value: 'FY {yy}', label: 'FY {yy}', isDefault: false },
];

// Week Name Format Options
export const WEEK_NAME_FORMAT_OPTIONS = [
  { value: 'W{ww}-{YY}', label: 'W{ww}-{YY}', isDefault: true },
  { value: 'W{ww}', label: 'W{ww}' },
  { value: 'Week {ww}, {yyyy}', label: 'Week {ww}, {yyyy}' },
  { value: '{yyyy}-W{ww}', label: '{yyyy}-W{ww}' },
];
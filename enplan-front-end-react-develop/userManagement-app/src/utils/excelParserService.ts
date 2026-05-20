import * as XLSX from 'xlsx';
import { UserFormData } from '../services/userSaveService';

/**
 * Interface for parsed Excel row data
 */
export interface ParsedUserRow {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role: string;
  department: string;
  emailId: string;
  selfReporting: boolean;
  reportingManager: string;
  dottedLineManager: string;
  regions: string[];
  countries: string[];
  divisions: string[];
  groups: string[];
  permissionDepartments: string[];
  classes: string[];
  subClasses: string[];
}

/**
 * Validation error interface
 */
export interface ValidationError {
  row: number;
  field: string;
  message: string;
}

/**
 * Parse comma-separated string to array
 */
const parseCommaSeparated = (value: string | undefined | null): string[] => {
  if (!value || typeof value !== 'string') {
    return [];
  }
  return value
    .split(',')
    .map(item => item.trim())
    .filter(item => item.length > 0);
};

/**
 * Parse boolean value (Yes/No, True/False, 1/0, etc.)
 */
const parseBoolean = (value: string | undefined | null): boolean => {
  if (!value) return false;
  const str = String(value).trim().toLowerCase();
  return str === 'yes' || str === 'true' || str === '1' || str === 'y';
};

/**
 * Safe email validation without using complex regex to avoid ReDoS.
 * Keeps semantics similar to previous check: no spaces, contains single '@',
 * has a dot in the domain part, and basic length checks.
 */
const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  if (email.indexOf(' ') !== -1) return false;
  const atIndex = email.indexOf('@');
  if (atIndex <= 0) return false;
  if (email.indexOf('@', atIndex + 1) !== -1) return false;
  const domain = email.slice(atIndex + 1);
  if (domain.length < 3) return false;
  const dotIndex = domain.indexOf('.');
  if (dotIndex <= 0 || dotIndex === domain.length - 1) return false;
  return true;
};

/**
 * Normalize field names from Excel headers
 */
const normalizeFieldName = (header: string): string => {
  let normalized = header.trim().toLowerCase();
  // Normalize multiple spaces to single space
  normalized = normalized.replace(/\s+/g, ' ');
  // Special handling for "Permissions Departments" - normalize variations
  normalized = normalized.replace(/permissions\s+departments?/i, 'permissions departments');
  return normalized;
};

/**
 * Validate required headers exist in the file
 */
const validateRequiredHeaders = (headerMap: { [key: string]: number }): string[] => {
  const requiredHeaders = [
    'First Name',
    'Last Name',
    'Email ID',
    'Phone Number',
    'Role',
    'Department',
    'Regions',
    'Countries',
    'Divisions',
    'Groups',
    'Permissions Departments',
    'Classes',
    'SubClasses'
  ];

  const missingHeaders: string[] = [];
  requiredHeaders.forEach((headerName) => {
    const normalizedName = normalizeFieldName(headerName);
    if (headerName === 'Email ID') {
      const emailIdNormalized = normalizeFieldName('Email ID');
      const emailIdAltNormalized = normalizeFieldName('Email Id');
      const hasEmailId = (emailIdNormalized in headerMap) || (emailIdAltNormalized in headerMap);
      if (!hasEmailId) {
        missingHeaders.push(headerName);
      }
    } else {
      const hasHeader = normalizedName in headerMap;
      if (!hasHeader) {
        missingHeaders.push(headerName);
      }
    }
  });

  return missingHeaders;
};

/**
 * Validate a single row and collect errors
 */
const validateRow = (rowData: {
  firstName: string;
  lastName: string;
  emailId: string;
  phoneNumber: string;
  role: string;
  department: string;
  regions: string[];
  countries: string[];
  divisions: string[];
  groups: string[];
  permissionDepartments: string[];
  classes: string[];
  subClasses: string[];
}, rowNumber: number): ValidationError[] => {
  const errors: ValidationError[] = [];

  if (!rowData.firstName) {
    errors.push({ row: rowNumber, field: 'First Name', message: 'First Name is required' });
  }
  if (!rowData.lastName) {
    errors.push({ row: rowNumber, field: 'Last Name', message: 'Last Name is required' });
  }
  if (!rowData.emailId) {
    errors.push({ row: rowNumber, field: 'Email ID', message: 'Email Id is required' });
    errors.push({ row: rowNumber, field: 'Email ID', message: 'Email Id is required' });
    errors.push({ row: rowNumber, field: 'Email ID', message: 'Email Id is required' });
  }
  if (!rowData.phoneNumber) {
    errors.push({ row: rowNumber, field: 'Phone Number', message: 'Phone Number is required' });
  }
  if (!rowData.role) {
    errors.push({ row: rowNumber, field: 'Role', message: 'Role is required' });
  }
  if (!rowData.department) {
    errors.push({ row: rowNumber, field: 'Department', message: 'Department is required' });
  }
  if (rowData.regions.length === 0) {
    errors.push({ row: rowNumber, field: 'Regions', message: 'Regions is required' });
  }
  if (rowData.countries.length === 0) {
    errors.push({ row: rowNumber, field: 'Countries', message: 'Countries is required' });
  }
  if (rowData.divisions.length === 0) {
    errors.push({ row: rowNumber, field: 'Divisions', message: 'Divisions is required' });
  }
  if (rowData.groups.length === 0) {
    errors.push({ row: rowNumber, field: 'Groups', message: 'Groups is required' });
  }
  if (rowData.permissionDepartments.length === 0) {
    errors.push({ row: rowNumber, field: 'Permissions Departments', message: 'Permissions Departments is required' });
  }
  if (rowData.classes.length === 0) {
    errors.push({ row: rowNumber, field: 'Classes', message: 'Classes is required' });
  }
  if (rowData.subClasses.length === 0) {
    errors.push({ row: rowNumber, field: 'SubClasses', message: 'SubClasses is required' });
  }

  return errors;
};

/**
 * Helper function to delay execution to allow UI updates
 */
const delay = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Validate email for a single row: presence, format, uniqueness.
 * Returns an object with either `errors` (to report) or `lower` (normalized email).
 */
const validateEmailForRow = (
  getValue: (fieldName: string) => string,
  rowNumber: number,
  existingSet: Set<string>,
  seenEmails: Set<string>
): { errors?: ValidationError[]; lower?: string } => {
  const email = (getValue('Email ID') || getValue('Email Id') || '').trim();
  if (!email) {
    return { errors: [{ row: rowNumber, field: 'Missing Fields', message: 'Some mandatory fields are missing. Please check and re-upload the file.' }] };
  }
  if (!isValidEmail(email)) {
    return { errors: [{ row: rowNumber, field: 'Email ID', message: 'Please enter a valid email address' }] };
  }

  const lower = email.toLowerCase();
  if (existingSet.has(lower) || seenEmails.has(lower)) {
    return { errors: [{ row: rowNumber, field: 'Email ID', message: 'Email already exists' }] };
  }

  return { lower };
};

/**
 * Parse workbook from array buffer
 */
const parseWorkbook = (data: ArrayBuffer): { jsonData: unknown[][]; headers: string[]; existingEmails: string[] } => {
  const uint8Array = new Uint8Array(data);
  const workbook = XLSX.read(uint8Array, { type: 'array' });
  const sheetName = workbook.SheetNames.find(name => name.toLowerCase().includes('user') || name.toLowerCase().includes('template')) ?? workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData: unknown[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '', raw: false });
  if (jsonData.length < 2) throw new Error('Excel file must contain at least a header row and one data row');
  const headers = jsonData[0].map((h: unknown) => String(h ?? '').trim());
  let existingEmails: string[] = [];
  // Match common variations for the existing-emails sheet name (case-insensitive):

  const existingSheetName = workbook.SheetNames.find(n => {
    // Normalize the sheet name for comparison
    const name = String(n || '').toLowerCase().replace(/[\s_-]/g, '');
    return name === 'existingemails' || name.includes('existingemail');
  });
  if (existingSheetName) {
    try {
      const exSheet = workbook.Sheets[existingSheetName];
      const exData: unknown[][] = XLSX.utils.sheet_to_json(exSheet, { header: 1, defval: '' });
      // Flatten column A starting from row 2 using optional chaining to avoid verbose checks
      existingEmails = (exData || []).slice(1).map(r => String(r?.[0] ?? '').trim()).filter(s => s.length > 0);
    } catch (e) {
      existingEmails = [];
    }
  }

  return { jsonData, headers, existingEmails };
};

/**
 * Create header map from headers array
 */
const createHeaderMap = (headers: string[]): { [key: string]: number } => {
  const headerMap: { [key: string]: number } = {};
  headers.forEach((header, index) => {
    if (header && String(header).trim()) {
      const normalized = normalizeFieldName(String(header));
      headerMap[normalized] = index;
    }
  });
  return headerMap;
};

/**
 * Create value getter function for a row
 */
const createValueGetter = (headerMap: { [key: string]: number }, row: unknown[]): (fieldName: string) => string => {
  return (fieldName: string): string => {
    const normalizedName = normalizeFieldName(fieldName);
    let index = headerMap[normalizedName];
    if (index === undefined && fieldName === 'Email ID') {
      index = headerMap[normalizeFieldName('Email Id')];
    }
    if (index === undefined || index >= row.length) {
      return '';
    }
    const value = row[index];
    return value ? String(value).trim() : '';
  };
};

/**
 * Extract row data from Excel row
 */
const extractRowData = (getValue: (fieldName: string) => string): {
  firstName: string;
  lastName: string;
  emailId: string;
  role: string;
  phoneNumber: string;
  department: string;
  regions: string[];
  countries: string[];
  divisions: string[];
  groups: string[];
  permissionDepartments: string[];
  classes: string[];
  subClasses: string[];
} => {
  return {
    firstName: getValue('First Name'),
    lastName: getValue('Last Name'),
    emailId: getValue('Email ID') || getValue('Email Id'),
    role: getValue('Role'),
    phoneNumber: getValue('Phone Number'),
    department: getValue('Department'),
    regions: parseCommaSeparated(getValue('Regions')),
    countries: parseCommaSeparated(getValue('Countries')),
    divisions: parseCommaSeparated(getValue('Divisions')),
    groups: parseCommaSeparated(getValue('Groups')),
    permissionDepartments: parseCommaSeparated(getValue('Permissions Departments')),
    classes: parseCommaSeparated(getValue('Classes')),
    subClasses: parseCommaSeparated(getValue('SubClasses')),
  };
};

/**
 * Create parsed user from row data
 */
const createParsedUser = (rowData: ReturnType<typeof extractRowData>, getValue: (fieldName: string) => string): ParsedUserRow => {
  return {
    firstName: rowData.firstName,
    lastName: rowData.lastName,
    phoneNumber: rowData.phoneNumber,
    role: rowData.role,
    department: rowData.department,
    emailId: rowData.emailId,
    selfReporting: parseBoolean(getValue('Self Reporting')),
    reportingManager: getValue('Reporting Manager'),
    dottedLineManager: getValue('Dotted Line Manager'),
    regions: rowData.regions,
    countries: rowData.countries,
    divisions: rowData.divisions,
    groups: rowData.groups,
    permissionDepartments: rowData.permissionDepartments,
    classes: rowData.classes,
    subClasses: rowData.subClasses,
  };
};

/**
 * Process a single row and return parsed user or errors
 */
const processRow = (
  row: unknown[],
  rowNumber: number,
  headerMap: { [key: string]: number }
): { user: ParsedUserRow | null; errors: ValidationError[] } => {
  // Skip empty rows
  if (row.every((cell: unknown) => !cell || String(cell).trim() === '')) {
    return { user: null, errors: [] };
  }

  const getValue = createValueGetter(headerMap, row);
  const rowData = extractRowData(getValue);
  const rowErrors = validateRow(rowData, rowNumber);

  if (rowErrors.length > 0) {
    return { user: null, errors: rowErrors };
  }

  const parsedUser = createParsedUser(rowData, getValue);
  return { user: parsedUser, errors: [] };
};

/**
 * Process all data rows
 */
const processAllRows = async (
  jsonData: unknown[][],
  headerMap: { [key: string]: number },
  existingEmails: string[],
  onProgress?: (progress: number) => void
): Promise<{ users: ParsedUserRow[]; errors: ValidationError[] }> => {
  const users: ParsedUserRow[] = [];
  const errors: ValidationError[] = [];
  const totalRows = jsonData.length - 1;
  const updateFrequency = totalRows <= 50 ? 1 : Math.max(1, Math.floor(totalRows / 50));
  let processedRows = 0;

  const updateProgressHelper = async (currentProcessed: number, total: number) => {
    if (onProgress && total > 0) {
      const baseProgress = 15;
      const progressRange = 80; // 15% to 95%
      const calculatedProgress = baseProgress + (currentProcessed / total) * progressRange;
      const progress = Math.min(95, Math.max(15, Math.round(calculatedProgress)));
      onProgress(progress);
      await delay(30);
    }
  };

  const existingSet = new Set<string>((existingEmails || []).map(e => String(e).toLowerCase()));
  const seenEmails = new Set<string>();
  const isEmptyRow = (r: unknown): boolean => Array.isArray(r) && r.every((cell: unknown) => !cell || String(cell).trim() === '');

  const finishRowAndMaybeUpdate = async (addedErrors?: ValidationError[] | null) => {
    if (addedErrors && addedErrors.length > 0) {
      errors.push(...addedErrors);
    }
    processedRows++;
    if (processedRows % updateFrequency === 0) {
      await updateProgressHelper(processedRows, totalRows);
    }
  };

  const handleRowSync = (
    row: unknown[],
    rowNumber: number,
    headerMapInner: { [key: string]: number },
    existingSetInner: Set<string>,
    seenEmailsInner: Set<string>
  ): { user?: ParsedUserRow | null; addedErrors?: ValidationError[] | null } => {
    const getValue = createValueGetter(headerMapInner, row);
    const { lower, errors: emailValidationErrors } = validateEmailForRow(getValue, rowNumber, existingSetInner, seenEmailsInner);
    if (emailValidationErrors) {
      return { user: null, addedErrors: emailValidationErrors };
    }

    if (lower) seenEmailsInner.add(lower);
    const { user, errors: otherRowErrors } = processRow(row, rowNumber, headerMapInner);
    if (otherRowErrors && otherRowErrors.length > 0) {
      return {
        user: null,
        addedErrors: [{ row: rowNumber, field: 'Missing Fields', message: 'Some mandatory fields are missing. Please check and re-upload the file.' }]
      };
    }
    return { user };
  };

  for (let i = 1; i < jsonData.length; i++) {
    const row = jsonData[i];
    const rowNumber = i + 1;

    if (isEmptyRow(row)) {
      await finishRowAndMaybeUpdate(null);
      continue;
    }

    const { user, addedErrors } = handleRowSync(row, rowNumber, headerMap, existingSet, seenEmails);
    if (addedErrors) {
      await finishRowAndMaybeUpdate(addedErrors);
      continue;
    }

    if (user) {
      users.push(user);
    }

    await finishRowAndMaybeUpdate(null);
  }

  if (onProgress && processedRows > 0 && processedRows % updateFrequency !== 0) {
    await updateProgressHelper(processedRows, totalRows);
  }

  return { users, errors };
};

/**
 * Parse Excel file and extract user data
 * @param file - The Excel file to parse
 * @param onProgress - Optional callback to report progress (0-100)
 */
export const parseExcelFile = async (
  file: File,
  onProgress?: (progress: number) => void
): Promise<{
  users: ParsedUserRow[];
  errors: ValidationError[];
}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      try {
        // Report initial progress (file reading is complete)
        if (onProgress) {
          onProgress(5);
          await delay(20);
        }

        const { jsonData, headers, existingEmails } = parseWorkbook(e.target?.result as ArrayBuffer);

        // Report progress after reading file structure
        if (onProgress) {
          onProgress(10);
          await delay(20);
        }

        const headerMap = createHeaderMap(headers);

        // Validate that all required column headers exist
        const missingHeaders = validateRequiredHeaders(headerMap);
        if (missingHeaders.length > 0) {
          const errors: ValidationError[] = [{
            row: 1, // Header row
            field: 'File Format',
            message: 'The contents in the file doesn\'t match the expected format.',
          }];
          resolve({ users: [], errors });
          return;
        }

        // Report progress after header validation
        if (onProgress) {
          onProgress(15);
          await delay(20);
        }

        const { users, errors } = await processAllRows(jsonData, headerMap, existingEmails, onProgress);

        // Report near-completion progress
        if (onProgress) {
          onProgress(98);
          await delay(20);
        }

        // If there are validation errors, resolve with errors instead of rejecting
        if (errors.length > 0) {
          if (onProgress) {
            onProgress(100);
          }
          resolve({ users, errors });
          return;
        }

        // If no users and no errors, it means the file was empty or had no valid rows
        if (users.length === 0) {
          reject(new Error('No valid user data found in Excel file'));
          return;
        }

        // Report completion
        if (onProgress) {
          onProgress(100);
        }

        resolve({ users, errors });
      } catch (error) {
        reject(new Error(`Failed to parse Excel file: ${error}`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsArrayBuffer(file);
  });
};

/**
 * Convert parsed user row to UserFormData format for API
 */
export const convertToUserFormData = (parsedUser: ParsedUserRow): UserFormData => {
  return {
    firstname: parsedUser.firstName,
    lastname: parsedUser.lastName,
    phonenumber: parsedUser.phoneNumber || undefined,
    role: parsedUser.role,
    department: parsedUser.department || undefined,
    emailid: parsedUser.emailId,
    reportingmanager: parsedUser.reportingManager || (parsedUser.selfReporting ? 'Self' : undefined),
    dottedorprojectmanager: parsedUser.dottedLineManager || undefined,
    selfreporting: parsedUser.selfReporting,
    regions: parsedUser.regions.length > 0 ? parsedUser.regions : undefined,
    countries: parsedUser.countries.length > 0 ? parsedUser.countries : undefined,
    divisions: parsedUser.divisions.length > 0 ? parsedUser.divisions : undefined,
    groups: parsedUser.groups.length > 0 ? parsedUser.groups : undefined,
    departments: parsedUser.permissionDepartments.length > 0 ? parsedUser.permissionDepartments : undefined,
    class: parsedUser.classes.length > 0 ? parsedUser.classes : undefined,
    subClass: parsedUser.subClasses.length > 0 ? parsedUser.subClasses : undefined,
    permissions: undefined, // Permissions would need to be handled separately if needed
    status: 'Active',
    isenabled: true,
    createdby: 'Admin', // You can change this to actual user or leave as Admin
  };
};


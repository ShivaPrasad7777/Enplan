import * as XLSX from "xlsx";
import ExcelJS from 'exceljs';

/**
 * Template column definitions for Reporting Structure bulk upload
 * These columns focus on reporting relationships and user hierarchy management
 */
export const REPORTING_TEMPLATE_COLUMNS = [
  "User Name",        // Dropdown with users who need reporting setup
  "Email",           // Auto-filled when user is selected (read-only)
  "Self Reporting",   // Yes/No dropdown
  "Reporting Manager", // Dropdown with all users except current user
  "Dotted Line Manager" // Dropdown with all users except current user
];

export interface UserData {
  id: string | number;
  fullName: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  emailid?: string;
  selfReporting?: boolean;
  reportingManager?: string;
  dottedLineManager?: string;
}

// Module-level helpers to keep parsing functions shallow and reusable
const normalizeString = (s: any) => (s ?? '').toString().toLowerCase().replace(/\s+/g, ' ').trim();

const createUserMaps = (users: UserData[]) => {
  const userNameMap = new Map<string, any>();
  const userEmailMap = new Map<string, any>();
  const normalizedNames: Array<{ key: string; user: any }> = [];

  users.forEach(user => {
    const display = user.fullName ?? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() ?? user.emailid ?? user.email ?? 'Unknown User';
    const nameKey = normalizeString(display);
    userNameMap.set(nameKey, user);
    normalizedNames.push({ key: nameKey, user });

    const email = (user.emailid ?? user.email ?? '').toString().toLowerCase().trim();
    if (email) userEmailMap.set(email, user);
  });

  return { userNameMap, userEmailMap, normalizedNames };
};

const findUserByLabel = (label: string, maps: { userNameMap: Map<string, any>; userEmailMap: Map<string, any>; normalizedNames: Array<{ key: string; user: any }>; }) => {
  if (!label) return null;
  const raw = label.toString().trim();
  const lower = raw.toLowerCase();

  // Try email lookup first
  if (lower.includes('@')) {
    const byEmail = maps.userEmailMap.get(lower);
    if (byEmail) return byEmail;
  }

  // Try exact name match
  const norm = normalizeString(raw);
  const exactMatch = maps.userNameMap.get(norm);
  if (exactMatch) return exactMatch;

  // Try token-based matching
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length > 0) {
    for (const entry of maps.normalizedNames) {
      const candidate = entry.key;
      const allTokensMatch = tokens.every(token => candidate.includes(token));
      if (allTokensMatch) return entry.user;
    }
  }

  // Try partial name matching
  for (const entry of maps.normalizedNames) {
    if (entry.key.includes(norm) || norm.includes(entry.key)) return entry.user;
  }

  return null;
};

const getCellValue = (row: any[], headerIndex: Record<string, number>, key: string) => {
  const idx = headerIndex[key];
  if (typeof idx === 'number') {
    return (row[idx] ?? '').toString().trim();
  }
  return '';
};

const parseSelfReportingCell = (selfReportingCell: string, rowNum: number, errors: string[]) => {
  const sr = selfReportingCell ?? '';
  if (sr) {
    const srl = sr.toString().toLowerCase().trim();
    if (!['yes','no','y','n','true','false','1','0'].includes(srl)) {
      errors.push(`Row ${rowNum}: Self Reporting must be 'Yes' or 'No', got "${sr}"`);
      return { value: false, hasError: true };
    }
    return { value: ['yes','y','true','1'].includes(srl), hasError: false };
  }
  return { value: false, hasError: false };
};

const resolveEmailFromRow = (emailCell: string, userNameCell: string, maps: any) => {
  if (emailCell) {
    return emailCell.toLowerCase();
  }
  if (userNameCell) {
    const found = findUserByLabel(userNameCell, maps);
    if (found && (found.emailid ?? found.email)) {
      return (found.emailid ?? found.email ?? '').toString().toLowerCase().trim();
    }
  }
  return '';
};

const resolveManagerFieldValue = (managerCell: string) => {
  if (!managerCell) return '';
  const manager = managerCell.toString().trim();
  if (manager.toLowerCase().includes('@')) return manager.toLowerCase();
  return manager; // preserve exact cell value for non-emails
};

const validateRowData = (rowData: any, selfReportingCell: string, reportingManagerCell: string, dottedLineCell: string, rowNum: number, errors: string[], maps: any) => {
  // Try to resolve email if missing
  if (!rowData.email || rowData.email === '') {
    if (rowData.userName) {
      const f = findUserByLabel(rowData.userName, maps);
      if (f && (f.emailid ?? f.email)) {
        rowData.email = (f.emailid ?? f.email ?? '').toString().toLowerCase().trim();
      }
    }
  }

  // Only require email if we have other data to update
  if ((!rowData.email || rowData.email === '') && (selfReportingCell || reportingManagerCell || dottedLineCell)) {
    errors.push(`Row ${rowNum}: Email is required when updating reporting data`);
    return true;
  }
  return false;
};
/**
 * Creates Excel file with dropdown validations for Reporting Structure bulk upload
 * @param users - Array of user data for dropdowns
 */
export const downloadReportingStructureTemplate = (users: UserData[]): void => {
  try {
    console.log('Creating Reporting Structure template with users:', users.length);

    // Helper to build a consistent display name (prefer firstName+lastName, then fullName, then email)
    const getDisplayName = (u: any) => {
      const fn = (u.firstName ?? u.firstname ?? '').toString().trim();
      const ln = (u.lastName ?? u.lastname ?? '').toString().trim();
      const combined = `${fn} ${ln}`.trim();
      if (combined) return combined;
      if (u.fullName?.toString().trim()) return u.fullName.toString().trim();
      if (u.emailid?.toString().trim()) return u.emailid.toString().trim();
      if (u.email?.toString().trim()) return u.email.toString().trim();
      return 'Unknown User';
    };

    // Helpers to support multiple possible property casing/keys and truthy values
    const getReportingManagerField = (u: any) => (u.reportingManager ?? u.reportingmanager ?? u.reporting_manager ?? u.reportingManagerName ?? u.reportingmanagername ?? '').toString();
    const getDottedLineManagerField = (u: any) => (u.dottedLineManager ?? u.dottedlinemanager ?? u.dotted_line_manager ?? u.dottedLineManagerName ?? '').toString();
    const isSelfReportingTrue = (u: any) => {
      const v = u.selfReporting ?? u.selfreporting ?? u.self_reporting ?? false;
      if (typeof v === 'boolean') return v === true;
      const s = String(v).toLowerCase().trim();
      return ['true', '1', 'yes', 'y'].includes(s);
    };

    // Filter users who need reporting structure setup (those without complete reporting info)
    const usersNeedingSetup = users.filter(user => {
      const hasReportingManager = getReportingManagerField(user).trim() !== '';
      const isSelfReporting = isSelfReportingTrue(user);
      const hasDottedLineManager = getDottedLineManagerField(user).trim() !== '';

      // Include users who are missing all three: no reporting manager, not self-reporting, and no dotted line manager
      return !hasReportingManager && !isSelfReporting && !hasDottedLineManager;
    });

    console.log('Users needing setup:', usersNeedingSetup.length);

    // Try to use ExcelJS to create a file with proper data validation (ExcelJS supports dataValidation in a way Excel recognizes)
    try {
      const workbook = new ExcelJS.Workbook();
      const mainSheet = workbook.addWorksheet('Reporting Structure');
      const userNamesSheet = workbook.addWorksheet('UserNames');
      const allUsersSheet = workbook.addWorksheet('AllUsers');
      const selfReportingSheet = workbook.addWorksheet('SelfReporting');
      const userEmailSheet = workbook.addWorksheet('UserEmails');

      // Header row
      mainSheet.addRow(REPORTING_TEMPLATE_COLUMNS);

      const usersNeedingSetupNames = usersNeedingSetup.map(u => getDisplayName(u));
      const allUserNames = users.map(u => getDisplayName(u));
      const selfReportingOptions = ['Yes', 'No'];

      // Fill supporting sheets
      userNamesSheet.addRow(['Available Users']);
      usersNeedingSetupNames.forEach(name => userNamesSheet.addRow([name]));

      allUsersSheet.addRow(['All Users']);
      allUserNames.forEach(name => allUsersSheet.addRow([name]));

      selfReportingSheet.addRow(['Self Reporting Options']);
      selfReportingOptions.forEach(opt => selfReportingSheet.addRow([opt]));

      userEmailSheet.addRow(['User Name', 'Email']);
      users.forEach(u => {
        const userName = getDisplayName(u);
        const email = u.emailid ?? u.email ?? '';
        userEmailSheet.addRow([userName, email]);
      });

      // Add empty rows in main sheet for data entry
      const rowCount = Math.max(10, usersNeedingSetupNames.length);
      for (let r = 0; r < rowCount; r++) {
        mainSheet.addRow(['', '', '', '', '']);
      }

      // Set column widths
      mainSheet.columns = [
        { width: 30 },
        { width: 40 },
        { width: 18 },
        { width: 30 },
        { width: 30 }
      ];

      // Apply data validation and formulas per row
      const userNamesLastRow = usersNeedingSetupNames.length + 1; // header + entries
      const allUsersLastRow = allUserNames.length + 1;

      for (let i = 2; i <= rowCount + 1; i++) {
        // User Name dropdown (column A)
        const a = mainSheet.getCell(`A${i}`);
        a.dataValidation = {
          type: 'list',
          allowBlank: true,
          showInputMessage: true,
          formulae: [`=UserNames!$A$2:$A$${userNamesLastRow}`]
        } as any;

        // Email auto-fill using VLOOKUP formula
        const b = mainSheet.getCell(`B${i}`);
        b.value = { formula: `IF(A${i}="","",VLOOKUP(A${i},UserEmails!A:B,2,FALSE))`, result: '' } as any;

        // Self Reporting dropdown (column C)
        const c = mainSheet.getCell(`C${i}`);
        c.dataValidation = {
          type: 'list',
          allowBlank: true,
          showInputMessage: true,
          formulae: [`=SelfReporting!$A$2:$A$3`]
        } as any;

        // Reporting Manager dropdown (column D)
        const d = mainSheet.getCell(`D${i}`);
        d.dataValidation = {
          type: 'list',
          allowBlank: true,
          showInputMessage: true,
          formulae: [`=AllUsers!$A$2:$A$${allUsersLastRow}`]
        } as any;

        // Dotted Line Manager dropdown (column E)
        const e = mainSheet.getCell(`E${i}`);
        e.dataValidation = {
          type: 'list',
          allowBlank: true,
          showInputMessage: true,
          formulae: [`=AllUsers!$A$2:$A$${allUsersLastRow}`]
        } as any;
      }

      // Generate filename and trigger download via browser (fixed name)
      const fileName = 'Reporting_Structure_Template.xlsx';

      workbook.xlsx.writeBuffer().then((buffer: any) => {
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      });

      console.log("Reporting Structure template downloaded successfully:", fileName);
      return; // success via ExcelJS
    } catch (excelJsError) {
      console.warn('ExcelJS generation failed, falling back to XLSX method:', excelJsError);
      // fall through to XLSX fallback below
    }

    // Fallback: use XLSX if ExcelJS path failed
    // `usersNeedingSetup` is computed above and reused here for the fallback path

    // Create workbook (XLSX fallback)
    const workbook = XLSX.utils.book_new();

    // Create main worksheet with headers
    const mainSheetData = [
      REPORTING_TEMPLATE_COLUMNS,
      // Add empty rows for data entry
      ...Array(Math.max(10, usersNeedingSetup.length)).fill(Array(REPORTING_TEMPLATE_COLUMNS.length).fill(''))
    ];

    const mainWorksheet = XLSX.utils.aoa_to_sheet(mainSheetData);

    // Set column widths
    const columnWidths = [
      { wch: 25 }, // User Name
      { wch: 30 }, // Email  
      { wch: 15 }, // Self Reporting
      { wch: 25 }, // Reporting Manager
      { wch: 25 }  // Dotted Line Manager
    ];
    mainWorksheet["!cols"] = columnWidths;

    // Prepare user data for dropdowns
    const allUserNames = users.map(user => getDisplayName(user));

    const usersNeedingSetupNames = usersNeedingSetup.map(user => getDisplayName(user));

    const selfReportingOptions = ['Yes', 'No'];

    // Create separate sheets for dropdown data
    const userNamesSheet = XLSX.utils.aoa_to_sheet([['Available Users'], ...usersNeedingSetupNames.map(name => [name])]);
    const allUsersSheet = XLSX.utils.aoa_to_sheet([['All Users'], ...allUserNames.map(name => [name])]);
    const selfReportingSheet = XLSX.utils.aoa_to_sheet([['Self Reporting Options'], ...selfReportingOptions.map(opt => [opt])]);

    // User email mapping sheet (for lookup)
    const userEmailData = [
      ['User Name', 'Email'],
      ...users.map(user => {
        const userName = getDisplayName(user);
        const email = user.emailid ?? user.email ?? '';
        return [userName, email];
      })
    ];
    const userEmailSheet = XLSX.utils.aoa_to_sheet(userEmailData);

    // Add all sheets to workbook
    XLSX.utils.book_append_sheet(workbook, mainWorksheet, "Reporting Structure");
    XLSX.utils.book_append_sheet(workbook, userNamesSheet, "UserNames");
    XLSX.utils.book_append_sheet(workbook, allUsersSheet, "AllUsers");
    XLSX.utils.book_append_sheet(workbook, selfReportingSheet, "SelfReporting");
    XLSX.utils.book_append_sheet(workbook, userEmailSheet, "UserEmails");

    // Add data validation rules (Excel will recognize these)
    const rowCount = Math.max(10, usersNeedingSetup.length);
    
    // Prepare validations. For User Name and Self Reporting we can use static ranges.
    const validations: any[] = [];
    validations.push({
      ref: `A2:A${rowCount + 1}`,
      type: 'list',
      formula1: `=UserNames!$A$2:$A$${usersNeedingSetupNames.length + 1}`
    });

    // Self Reporting dropdown (C2:C[rowCount+1])
    validations.push({
      ref: `C2:C${rowCount + 1}`,
      type: 'list',
      formula1: `=SelfReporting!$A$2:$A$3`
    });

    // For Reporting Manager and Dotted Line Manager use the full AllUsers range
    validations.push({
      ref: `D2:D${rowCount + 1}`,
      type: 'list',
      formula1: `=AllUsers!$A$2:$A$${allUserNames.length + 1}`
    });
    validations.push({
      ref: `E2:E${rowCount + 1}`,
      type: 'list',
      formula1: `=AllUsers!$A$2:$A$${allUserNames.length + 1}`
    });

    // Add email auto-fill formulas (B2:B[rowCount+1])
    for (let i = 2; i <= rowCount + 1; i++) {
      const cellRef = `B${i}`;
      if (!mainWorksheet[cellRef]) {
        mainWorksheet[cellRef] = { t: 'str', v: '' };
      }
      // VLOOKUP to find email based on user name
      mainWorksheet[cellRef].f = `IF(A${i}="","",VLOOKUP(A${i},UserEmails!A:B,2,FALSE))`;
    }

    // Apply validations to worksheet
    if (validations.length > 0) {
      mainWorksheet['!dataValidation'] = validations;
    }

    // Mark email column as protected/formula-based (light gray background for indication)
    for (let i = 2; i <= rowCount + 1; i++) {
      const cellRef = `B${i}`;
      if (!mainWorksheet[cellRef]) {
        mainWorksheet[cellRef] = { t: 'str', v: '' };
      }
      // Add style information (basic styling support)
      mainWorksheet[cellRef].s = {
        fill: { fgColor: { rgb: "F5F5F5" } }, // Light gray background
        locked: false // Allow editing but indicate it's auto-filled
      };
    }

    // Generate filename with fixed name (no timestamp)
    const fileName = 'Reporting_Structure_Template.xlsx';

    // Download file
    XLSX.writeFile(workbook, fileName);

    console.log("Reporting Structure template downloaded successfully:", fileName);
  } catch (error) {
    console.error("Error creating Reporting Structure template:", error);
    throw new Error("Failed to generate Reporting Structure template");
  }
};

/**
 * Parses uploaded Reporting Structure Excel file and validates data
 * @param file - The uploaded Excel file
 * @param users - Available users for validation
 * @returns Promise with parsed and validated data
 */
// Helper to read File as ArrayBuffer using Promise to avoid nested callbacks
const readFileAsArrayBuffer = (file: File): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        resolve(e.target?.result as ArrayBuffer);
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsArrayBuffer(file);
  });
};

// Process workbook and return parsed results (keeps logic in a single function)
const processWorkbook = (workbook: XLSX.WorkBook, users: UserData[]) => {
  // Read the main worksheet
  const mainSheetName = workbook.SheetNames[0] || 'Reporting Structure';
  const worksheet = workbook.Sheets[mainSheetName];

  if (!worksheet) {
    throw new Error('No valid worksheet found');
  }

  // Parse data to JSON
  const jsonData = XLSX.utils.sheet_to_json(worksheet, {
    header: 1,
    defval: '',
    raw: false
  });

  // Remove empty rows and get headers
  const filteredData = jsonData.filter((row: any) =>
    row && Array.isArray(row) && row.some((cell: any) => cell && cell.toString().trim() !== '')
  );

  if (filteredData.length < 2) {
    throw new Error('File must contain headers and at least one data row');
  }

  const headers = filteredData[0];
  // Normalize headers to be more forgiving to casing/spacing differences
  const normalizeHeader = (h: any) => (h ?? '').toString().toLowerCase().replace(/\s+/g, ' ').trim();
  const normalizedHeaders = headers.map(normalizeHeader);
  const dataRows = filteredData.slice(1);

  // More lenient header validation - allow partial matches
  const hasEmailCol = normalizedHeaders.some((h: string) => h.includes('email'));
  const hasUserNameCol = normalizedHeaders.some((h: string) => h.includes('user') && h.includes('name'));

  if (!hasEmailCol && !hasUserNameCol) {
    throw new Error('Uploaded file must include at least an Email or User Name column');
  }

  // Build header index map with flexible matching
  const headerIndex: Record<string, number> = {};
  const emailIdx = normalizedHeaders.findIndex((h: string) => h.includes('email'));
  if (emailIdx >= 0) headerIndex.email = emailIdx;
  const userNameIdx = normalizedHeaders.findIndex((h: string) => h.includes('user') && h.includes('name'));
  if (userNameIdx >= 0) headerIndex.userName = userNameIdx;
  const selfReportingIdx = normalizedHeaders.findIndex((h: string) => h.includes('self') && h.includes('reporting'));
  if (selfReportingIdx >= 0) headerIndex.selfReporting = selfReportingIdx;
  const reportingManagerIdx = normalizedHeaders.findIndex((h: string) => h.includes('reporting') && h.includes('manager'));
  if (reportingManagerIdx >= 0) headerIndex.reportingManager = reportingManagerIdx;
  const dottedLineIdx = normalizedHeaders.findIndex((h: string) => h.includes('dotted') && h.includes('line'));
  if (dottedLineIdx >= 0) headerIndex.dottedLineManager = dottedLineIdx;

  const processedData: any[] = [];
  const errors: string[] = [];
  const validationErrors: any[] = [];

  // Prepare user lookup maps using module-level helper
  const maps = createUserMaps(users);

  dataRows.forEach((row: any, index: number) => {
    const rowNum = index + 2; // Excel row number (header is row 1)
    if (!row || !Array.isArray(row) || !row.some((cell: any) => cell && cell.toString().trim() !== '')) {
      console.log(`Skipping empty row ${rowNum}`);
      return;
    }

    const rowData: any = {};

    // Read raw values by header indices (if present)
    const emailCell = getCellValue(row, headerIndex, 'email');
    const userNameCell = getCellValue(row, headerIndex, 'userName');
    const selfReportingCell = getCellValue(row, headerIndex, 'selfReporting');
    const reportingManagerCell = getCellValue(row, headerIndex, 'reportingManager');
    const dottedLineCell = getCellValue(row, headerIndex, 'dottedLineManager');

    // Resolve email (uses user maps)
    const resolvedEmail = resolveEmailFromRow(emailCell, userNameCell, maps);

    rowData.userName = userNameCell ?? '';
    rowData.email = resolvedEmail;

    // Parse self reporting
    const selfReportingResult = parseSelfReportingCell(selfReportingCell, rowNum, errors);
    let hasError = selfReportingResult.hasError;
    rowData.selfReporting = selfReportingResult.value;

    // Resolve manager fields (preserve raw cell values for non-emails)
    rowData.reportingManager = resolveManagerFieldValue(reportingManagerCell);
    rowData.dottedLineManager = resolveManagerFieldValue(dottedLineCell);

    // Validate row data (may attempt to resolve missing email using maps)
    if (!hasError) {
      hasError = validateRowData(rowData, selfReportingCell, reportingManagerCell, dottedLineCell, rowNum, errors, maps);
    }

    if (!hasError && rowData.email) {
      processedData.push({
        ...rowData,
        rowNumber: rowNum
      });
    } else {
      validationErrors.push({ row: rowNum, data: rowData });
    }
  });

  return {
    data: processedData,
    errors,
    validationErrors
  };
};

export const parseReportingStructureFile = async (
  file: File,
  users: UserData[]
): Promise<{
  data: any[];
  errors: string[];
  validationErrors: any[];
}> => {
  try {
    const buffer = await readFileAsArrayBuffer(file);
    const data = new Uint8Array(buffer);
    const workbook = XLSX.read(data, { type: 'array' });
    return processWorkbook(workbook, users);
  } catch (err: any) {
    throw new Error(`Failed to parse Excel file: ${err}`);
  }
};
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { userService } from '../services/userService';
import { fetchRegionCountryFromApi, transformRegionCountryToDropdownOptions } from '../services/regionCountryService';

/**
 * Fetch all users from the system by first getting the total count,
 * then fetching all users in a single request.
 * This ensures we capture ALL existing users regardless of the total number.
 */
const fetchAllUsers = async () => {
  try {
    // First, get a small batch to determine the total count
    const initialResponse = await userService.getUsers({ page: 1, limit: 1 });
    const totalCount = initialResponse.totalCount || 0;
    
    if (totalCount === 0) {
      return { users: [] };
    }
    
    // Now fetch all users with the exact total count as the limit
    const allUsersResponse = await userService.getUsers({ page: 1, limit: totalCount });
    return allUsersResponse;
  } catch (error) {
    console.warn('fetchAllUsers failed:', error);
    return { users: [] };
  }
};

/**
 * Template column definitions for bulk user upload
 */
export const TEMPLATE_COLUMNS = [
  'First Name',
  'Last Name',
  'Phone Number',
  'Role',
  'Department',
  'Email ID',
  'Self Reporting',
  'Reporting Manager',
  'Dotted Line Manager',
  'Regions',
  'Countries',
  'Divisions',
  'Groups',
  'Permissions Departments',
  'Classes',
  'SubClasses',
];

export const downloadUserTemplate = (debugMessages?: string[]): void => {
  try {
    const workbook = XLSX.utils.book_new();
    const worksheetData = [TEMPLATE_COLUMNS];
    const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
    worksheet['!cols'] = TEMPLATE_COLUMNS.map(() => ({ wch: 25 }));
    XLSX.utils.book_append_sheet(workbook, worksheet, 'User Template');
    const fileName = 'Employee_Upload_Sheet.xlsx';
    XLSX.writeFile(workbook, fileName);
    console.log('Template downloaded successfully:', fileName);
  } catch (error) {
    console.error('Error downloading template:', error);
    throw error;
  }
};

export const downloadUserTemplateWithDropdowns = async (opts?: {
  roles?: { value: string; label: string }[];
  departments?: { value: string; label: string }[];
  reportingUsers?: { value: string; label: string }[];
  regionCountryData?: any[];
}): Promise<void> => {
  try {
    const providedRoles = opts?.roles;
    const providedDepartments = opts?.departments;
    const providedReportingUsers = opts?.reportingUsers;
    const providedRegionCountryData = opts?.regionCountryData;

    const [
      roles,
      departments,
      reportingUsers,
      regionCountryData,
      allUsersResponse,
    ] = await Promise.all([
      providedRoles ? Promise.resolve(providedRoles) : userService.getRoles(),
      providedDepartments ? Promise.resolve(providedDepartments) : userService.getDepartments(),
      providedReportingUsers ? Promise.resolve(providedReportingUsers) : userService.getUsersForReporting(),
      providedRegionCountryData
        ? Promise.resolve(providedRegionCountryData)
        : fetchRegionCountryFromApi().catch((e) => {
            console.warn('fetchRegionCountryFromApi failed:', e);
            return [];
          }),
      // Always fetch all users to get the most accurate list of existing emails
      fetchAllUsers(),
    ]);

    const regionOptions = transformRegionCountryToDropdownOptions(regionCountryData as any);
    const workbook = new ExcelJS.Workbook();
    const mainSheet = workbook.addWorksheet('User Template');
    mainSheet.addRow(TEMPLATE_COLUMNS);

    const rolesSheet = workbook.addWorksheet('Roles');
    const deptsSheet = workbook.addWorksheet('Departments');
    const allUsersSheet = workbook.addWorksheet('AllUsers');
    const existingEmailsSheet = workbook.addWorksheet('ExistingEmails');
    const selfReportingSheet = workbook.addWorksheet('SelfReporting');
    const regionsSheet = workbook.addWorksheet('Regions');
    const countriesSheet = workbook.addWorksheet('Countries');
    const divisionsSheet = workbook.addWorksheet('Divisions');
    const groupsSheet = workbook.addWorksheet('Groups');
    const permDeptsSheet = workbook.addWorksheet('PermissionsDepartments');
    const classesSheet = workbook.addWorksheet('Classes');
    const subClassesSheet = workbook.addWorksheet('SubClasses');

    const getLabel = (item: any): string => {
      if (item == null) return '';
      if (typeof item === 'string') return item;
      if (typeof item === 'number') return String(item);
      if (item.label) return String(item.label);
      if (item.value) return String(item.value);
      if (item.rolename) return String(item.rolename);
      const fn = String(item.firstname ?? item.firstName ?? '').trim();
      const ln = String(item.lastname ?? item.firstName ?? item.lastName ?? '').trim();
      const combined = `${fn} ${ln}`.trim();
      if (combined) return combined;
      if ((item.firstname === undefined && item.firstName === undefined) && item.emailid) return String(item.emailid);
      try {
        return String(item.label ?? item.value ?? JSON.stringify(item));
      } catch {
        return String(item);
      }
    };

    rolesSheet.addRow(['Roles']);
    const roleLabels = (roles || []).map(getLabel);
    roleLabels.forEach((lbl) => rolesSheet.addRow([lbl]));

    deptsSheet.addRow(['Departments']);
    const deptLabels = (departments || []).map(getLabel);
    deptLabels.forEach((lbl) => deptsSheet.addRow([lbl]));

    allUsersSheet.addRow(['All Users']);
    const userLabels = (reportingUsers || []).map(getLabel);
    userLabels.forEach((lbl) => allUsersSheet.addRow([lbl]));

    existingEmailsSheet.addRow(['Existing Emails']);
    const allUsers = allUsersResponse?.users ?? [];
    const extractEmail = (item: any): string => {
      if (!item) return '';
      if (item.emailid) return String(item.emailid);
      if (item.email) return String(item.email);
      if (item.emailId) return String(item.emailId);
      return '';
    };
    const existingEmails = allUsers.map(extractEmail).filter((e) => !!e);
    if (existingEmails.length === 0) {
      (reportingUsers || [])
        .map((u: any) => extractEmail(u))
        .filter((e: string) => !!e)
        .forEach((e) => existingEmailsSheet.addRow([e]));
    } else {
      existingEmails.forEach((e) => existingEmailsSheet.addRow([e]));
    }

    selfReportingSheet.addRow(['Self Reporting Options']);
    ['Yes', 'No'].forEach((s) => selfReportingSheet.addRow([s]));

    regionsSheet.addRow(['Regions']);
    (regionOptions.regions || []).forEach((r) => regionsSheet.addRow([r]));
    countriesSheet.addRow(['Countries']);
    (regionOptions.countries || []).forEach((c) => countriesSheet.addRow([c]));
    divisionsSheet.addRow(['Divisions']);
    (regionOptions.divisions || []).forEach((d) => divisionsSheet.addRow([d]));
    groupsSheet.addRow(['Groups']);
    (regionOptions.groups || []).forEach((g) => groupsSheet.addRow([g]));
    permDeptsSheet.addRow(['Permissions Departments']);
    (regionOptions.departments || []).forEach((d) => permDeptsSheet.addRow([d]));
    classesSheet.addRow(['Classes']);
    (regionOptions.classes || []).forEach((c) => classesSheet.addRow([c]));
    subClassesSheet.addRow(['SubClasses']);
    (regionOptions.subClasses || []).forEach((s) => subClassesSheet.addRow([s]));

    const rowCount = Math.max(10, (reportingUsers || []).length || 0);
    for (let i = 0; i < rowCount; i++) {
      mainSheet.addRow(Array(TEMPLATE_COLUMNS.length).fill(''));
    }

    const rolesLast = Math.max(2, roleLabels.length + 1);
    const deptsLast = Math.max(2, deptLabels.length + 1);
    const usersLast = Math.max(2, userLabels.length + 1);
    const regionsLast = Math.max(2, (regionOptions.regions || []).length + 1);
    const countriesLast = Math.max(2, (regionOptions.countries || []).length + 1);
    const divisionsLast = Math.max(2, (regionOptions.divisions || []).length + 1);
    const groupsLast = Math.max(2, (regionOptions.groups || []).length + 1);
    const permDeptsLast = Math.max(2, (regionOptions.departments || []).length + 1);
    const classesLast = Math.max(2, (regionOptions.classes || []).length + 1);
    const subClassesLast = Math.max(2, (regionOptions.subClasses || []).length + 1);

    for (let r = 2; r <= rowCount + 1; r++) {
      mainSheet.getCell(`D${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`=Roles!$A$2:$A$${rolesLast}`],
        showErrorMessage: false,
      } as any;
      mainSheet.getCell(`E${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`=Departments!$A$2:$A$${deptsLast}`],
        showErrorMessage: false,
      } as any;
      mainSheet.getCell(`G${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`=SelfReporting!$A$2:$A$3`],
        showErrorMessage: false,
      } as any;
      mainSheet.getCell(`H${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`=AllUsers!$A$2:$A$${usersLast}`],
        showErrorMessage: false,
      } as any;
      mainSheet.getCell(`I${r}`).dataValidation = {
        type: 'list',
        allowBlank: true,
        formulae: [`=AllUsers!$A$2:$A$${usersLast}`],
        showErrorMessage: false,
      } as any;

      mainSheet.getCell(`J${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=Regions!$A$2:$A$${regionsLast}`], showErrorMessage: false } as any;
      mainSheet.getCell(`K${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=Countries!$A$2:$A$${countriesLast}`], showErrorMessage: false } as any;
      mainSheet.getCell(`L${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=Divisions!$A$2:$A$${divisionsLast}`], showErrorMessage: false } as any;
      mainSheet.getCell(`M${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=Groups!$A$2:$A$${groupsLast}`], showErrorMessage: false } as any;
      mainSheet.getCell(`N${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=PermissionsDepartments!$A$2:$A$${permDeptsLast}`], showErrorMessage: false } as any;
      mainSheet.getCell(`O${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=Classes!$A$2:$A$${classesLast}`], showErrorMessage: false } as any;
      mainSheet.getCell(`P${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`=SubClasses!$A$2:$A$${subClassesLast}`], showErrorMessage: false } as any;
    }

    const colWidths = [25, 25, 20, 25, 25, 30, 15, 25, 25, 30, 30, 25, 25, 30, 20, 20];
    mainSheet.columns = colWidths.map((w) => ({ width: w }));

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Employee_Upload_Sheet.xlsx';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return;
  } catch (err) {
    console.error('downloadUserTemplateWithDropdowns failed:', err);
    throw err;
  }
};

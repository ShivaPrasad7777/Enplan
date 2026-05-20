import { quoteString } from '../utils/saveServiceUtils';
import { makeSaveApiCall } from './serviceUtils';

export interface ReportingStructureData {
  userId: string | number;
  userName: string;
  email: string;
  selfReporting: boolean;
  reportingManager?: string;
  dottedLineManager?: string;
  rowNumber?: number;
}

/**
 * Updates reporting structure for multiple users
 * @param reportingData Array of reporting structure updates
 * @returns Promise with save results
 */
export async function saveReportingStructure(
  reportingData: ReportingStructureData[]
): Promise<{
  success: boolean;
  savedCount: number;
  message: string;
  errors?: Array<{ user: string; error: string }>;
}> {
  if (reportingData.length === 0) {
    throw new Error('No reporting structure data to save');
  }
  try {
    console.log(`Saving reporting structure for ${reportingData.length} users via SaveData API...`);

    // Build CSV rows for SaveData API
    // Use DB column names used in userSaveService: emailid, selfreporting, reportingmanager, dottedorprojectmanager
    const headers = '_ops|emailid|selfreporting|reportingmanager|dottedorprojectmanager';

    const rows = reportingData.map(d => {
      const emailVal = quoteString(d.email || '');
      const selfReportingVal = d.selfReporting ? 'true' : 'false';
      let reportingManagerVal: string;
      let dottedVal: string;
      if (d.selfReporting) {
        // When self reporting is enabled, set reporting manager to literal 'Self' in DB
        reportingManagerVal = quoteString('Self');
        dottedVal = 'NULL';
      } else {
        reportingManagerVal = d.reportingManager ? quoteString(d.reportingManager) : 'NULL';
        dottedVal = d.dottedLineManager ? quoteString(d.dottedLineManager) : 'NULL';
      }
      // operation 'u' for update
      return `u|${emailVal}|${selfReportingVal}|${reportingManagerVal}|${dottedVal}`;
    });

    const csvData = [headers, ...rows];

    const body = {
      tableName: 'user_management',
      csvData,
      hasHeaders: true,
      uniqueColumn: 'emailid'
    };

    console.log('SaveData request body sample:', { tableName: body.tableName, rows: Math.min(5, rows.length) });

    await makeSaveApiCall(body, 'Save Reporting Structure');

    // makeSaveApiCall will throw on error; assume success if it returns
    return {
      success: true,
      savedCount: reportingData.length,
      message: 'Reporting structure updated successfully'
    };
  } catch (error: any) {
    console.error('Error updating reporting structure:', {
      message: error?.message,
      response: error?.responseData ?? error?.originalError?.response ?? null,
      status: error?.status ?? error?.originalError?.response?.status,
      updateCount: reportingData.length,
    });

    // Re-throw a user-friendly error
    throw new Error(error?.message ?? 'Failed to save reporting structure');
  }
}

/**
 * Validates reporting structure data before saving
 * @param reportingData Array of reporting structure data to validate
 * @returns Array of validation errors
 */
export function validateReportingStructureData(
  reportingData: ReportingStructureData[]
): Array<{ user: string; error: string }> {
  const errors: Array<{ user: string; error: string }> = [];

  reportingData.forEach((data) => {
    const userIdentifier = data.email || data.userName || `User ${data.userId || 'unknown'}`;

    // Basic required field validation: Email is required and is the authoritative identifier
    if (!data.email?.toString().trim()) {
      errors.push({ user: userIdentifier, error: 'Email is required' });
    }

    // Business logic validation
    if (!data.selfReporting) {
      if (!data.reportingManager?.toString().trim()) {
        errors.push({ user: userIdentifier, error: 'Reporting manager is required when self reporting is disabled' });
      }
    }

    // Self-reference validation: compare emails when possible, otherwise compare names/strings
    const userEmail = data.email?.toString().toLowerCase().trim() ?? '';
    const rm = data.reportingManager?.toString().toLowerCase().trim() ?? '';
    const dm = data.dottedLineManager?.toString().toLowerCase().trim() ?? '';
    const userName = data.userName?.toString().toLowerCase().trim() ?? '';

    // Check for self-reference in reporting manager
    if (rm && ((userEmail && rm === userEmail) || (userName && rm === userName))) {
      errors.push({ user: userIdentifier, error: 'User cannot be their own reporting manager' });
    }

    // Check for self-reference in dotted line manager
    if (dm && ((userEmail && dm === userEmail) || (userName && dm === userName))) {
      errors.push({ user: userIdentifier, error: 'User cannot be their own dotted line manager' });
    }
  });

  return errors;
}
import {
  createSaveApiBody,
  makeSaveApiCall,
  logOperationStart,
  logCsvData,
  logOperationEnd,
  logSaveSuccess
} from './serviceUtils';

/**
 * Toggle is_active field for SMTP provider
 * Note: Using is_active for toggle state since smtp_config table doesn't have is_enable column
 */
export async function toggleSmtpProviderEnable(
  providerId: string,
  isEnabled: boolean
) {
  logOperationStart('TOGGLE SMTP PROVIDER ENABLE', {
    'Provider ID': providerId,
    'New is_active': isEnabled
  });

  // Build headers and row for is_active update
  const headers = '_ops|id|is_active';
  const row = `u|${providerId}|${isEnabled ? 'true' : 'false'}`;

  logCsvData(headers, row);
  logOperationEnd(31);

  const body = createSaveApiBody(headers, row, 'smtp_config', 'id');
  const response = await makeSaveApiCall(body, 'Toggle SMTP Provider Enable');
  
  logSaveSuccess('SMTP provider toggle', providerId, {
    'Provider ID': providerId,
    'Is Active': isEnabled
  });
  
  return response;
}


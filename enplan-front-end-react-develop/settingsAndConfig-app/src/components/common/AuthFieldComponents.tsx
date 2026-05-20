/**
 * Common form field components
 * Eliminates duplication of authentication field rendering patterns
 */

import React from 'react';
import { Box } from '@mui/material';
import FieldWithHelpIcon from '../settingsAndConfig/FieldWithHelpIcon';
import PasswordField from '../settingsAndConfig/PasswordField';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';

const TextField = React.lazy(() => import('commonApp/TextField'));

export interface AuthFieldsProps {
  formData: Record<string, any>;
  validationErrors: Record<string, string>;
  handleInputChange: (field: string, value: string) => void;
  fieldNamePrefix?: string;
}

/**
 * Common Twilio authentication fields component
 */
export const TwilioAuthFields: React.FC<AuthFieldsProps> = ({
  formData,
  validationErrors,
  handleInputChange,
  fieldNamePrefix = ''
}) => (
  <>
    <Box sx={ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText="Enter the Account SID used to authenticate API requests.">
        <TextField
          label="Account SID"
          value={formData.accountSid || ''}
          onChange={(value: string) => handleInputChange('accountSid', value)}
          placeholder="Enter Account SID"
          required={true}
          error={!!validationErrors.accountSid}
          errorMessage={validationErrors.accountSid}
        />
      </FieldWithHelpIcon>
    </Box>
    <Box sx={ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText="Enter the authentication token provided by your service provider.">
        <PasswordField
          label="Auth Token"
          value={formData.authToken || ''}
          onChange={(value) => handleInputChange('authToken', value)}
          placeholder="Enter Auth Token"
          required={true}
          error={!!validationErrors.authToken}
          errorMessage={validationErrors.authToken}
          allowCopyPaste={true}
          inputName={`${fieldNamePrefix}auth-token`}
          inputId={`${fieldNamePrefix}auth-token`}
        />
      </FieldWithHelpIcon>
    </Box>
    <Box sx={ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText="Enter the registered business phone number to send notifications.">
        <TextField
          label="Phone Number"
          value={formData.phoneNumber || ''}
          onChange={(value: string) => handleInputChange('phoneNumber', value)}
          placeholder="Enter Phone Number"
          required={true}
          error={!!validationErrors.phoneNumber}
          errorMessage={validationErrors.phoneNumber}
        />
      </FieldWithHelpIcon>
    </Box>
  </>
);

/**
 * Common Nexmo/Vonage authentication fields component
 */
export const NexmoAuthFields: React.FC<AuthFieldsProps> = ({
  formData,
  validationErrors,
  handleInputChange,
  fieldNamePrefix = ''
}) => (
  <>
    <Box sx={ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText="Enter the Nexmo (Vonage) API Key for authentication.">
        <TextField
          label="API Key"
          value={formData.apiKey || ''}
          onChange={(value: string) => handleInputChange('apiKey', value)}
          placeholder="Enter API Key"
          required={true}
          error={!!validationErrors.apiKey}
          errorMessage={validationErrors.apiKey}
        />
      </FieldWithHelpIcon>
    </Box>
    <Box sx={ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText="Enter the Nexmo API Secret for secure communication.">
        <PasswordField
          label="API Secret"
          value={formData.apiSecret || ''}
          onChange={(value) => handleInputChange('apiSecret', value)}
          placeholder="Enter API Secret"
          required={true}
          error={!!validationErrors.apiSecret}
          errorMessage={validationErrors.apiSecret}
          allowCopyPaste={false}
          allowCopyPasteOnMobile={true}
          inputName={`${fieldNamePrefix}nexmo-api-secret`}
          inputId={`${fieldNamePrefix}nexmo-api-secret`}
        />
      </FieldWithHelpIcon>
    </Box>
    <Box sx={ssoConfigurationStyles.formField}>
      <FieldWithHelpIcon tooltipText="Enter the brand name to display in SMS messages for user recognition.">
        <TextField
          label="Brand Name"
          value={formData.brandName || ''}
          onChange={(value: string) => handleInputChange('brandName', value)}
          placeholder="Enter Brand Name"
          required={true}
          error={!!validationErrors.brandName}
          errorMessage={validationErrors.brandName}
        />
      </FieldWithHelpIcon>
    </Box>
  </>
);
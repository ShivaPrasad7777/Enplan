import React from 'react';
import FormFieldWrapper from './FormFieldWrapper';
// Module Federation imports (TextField is remote)
const TextField = React.lazy(() => import('commonApp/TextField'));
// Use local PasswordField to avoid depending on remote container availability
import PasswordField from './PasswordField';

interface Props {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  onChange: (field: 'accountSid' | 'authToken' | 'phoneNumber', value: string) => void;
  validationErrors: any;
  authTokenInputName?: string;
  authTokenInputId?: string;
}

const AuthPhoneFields: React.FC<Props> = ({ accountSid, authToken, phoneNumber, onChange, validationErrors, authTokenInputName, authTokenInputId }) => {
  return (
    <>
      <FormFieldWrapper tooltipText="Enter the Account SID used to authenticate API requests.">
        <React.Suspense fallback={<div/>}>
          <TextField
            label="Account SID"
            value={accountSid}
            onChange={(value: string) => onChange('accountSid', value)}
            placeholder="Enter Account SIDs"
            required={true}
            error={!!validationErrors.accountSid}
            errorMessage={validationErrors.accountSid}
          />
        </React.Suspense>
      </FormFieldWrapper>

      <FormFieldWrapper tooltipText="Enter the authentication token provided by your service provider.">
        <React.Suspense fallback={<div/>}>
          <PasswordField
            label="Auth Token"
            value={authToken}
            onChange={(value: any) => onChange('authToken', typeof value === 'string' ? value : (value?.target?.value ?? ''))}
            placeholder="Enter Auth Token"
            required={true}
            error={!!validationErrors.authToken}
            errorMessage={validationErrors.authToken}
            allowCopyPaste={true}
            inputName={authTokenInputName}
            inputId={authTokenInputId}
          />
        </React.Suspense>
      </FormFieldWrapper>

      <FormFieldWrapper tooltipText="Enter the registered business phone number to send notifications.">
        <React.Suspense fallback={<div/>}>
          <TextField
            label="Phone Number"
            value={phoneNumber}
            onChange={(value: string) => onChange('phoneNumber', value)}
            placeholder="Enter Phone Number"
            required={true}
            error={!!validationErrors.phoneNumber}
            errorMessage={validationErrors.phoneNumber}
          />
        </React.Suspense>
      </FormFieldWrapper>
    </>
  );
};

export default AuthPhoneFields;

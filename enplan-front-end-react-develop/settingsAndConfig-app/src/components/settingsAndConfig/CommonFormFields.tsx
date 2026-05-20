import React from 'react';
import { Box } from '@mui/material';
import FieldWithHelpIcon from './FieldWithHelpIcon';
import PasswordField from './PasswordField';
import type { ComponentType } from 'react';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';

type FieldDescriptor = {
  key: string;
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  tooltip?: string;
  required?: boolean;
  error?: boolean;
  errorMessage?: string;
  type?: 'text' | 'password';
  allowCopyPaste?: boolean;
  inputName?: string;
  inputId?: string;
  readOnly?: boolean;
  disabled?: boolean;
};

const ConditionalField = React.lazy(() => import('commonApp/ConditionalField'));

const CommonFormFields: React.FC<{ fields: FieldDescriptor[]; TextFieldComponent?: ComponentType<any> }> = ({ fields, TextFieldComponent }) => {
  const renderField = (f: FieldDescriptor) => {
    const finalRequired = f.readOnly ? false : !!f.required;

    const commonProps = {
      label: f.label,
      value: f.value ?? '',
      placeholder: f.placeholder,
      required: finalRequired,
      error: !!f.error,
      errorMessage: f.errorMessage,
      readOnly: !!f.readOnly,
      disabled: !!f.disabled,
    };

    if (f.type === 'password') {
      return (
        <PasswordField
          {...commonProps}
          value={f.value ?? ''}
          onChange={(v: any) => {
            if (typeof v === 'string') f.onChange(v);
            else if (v?.target) f.onChange(v.target?.value ?? '');
          }}
          allowCopyPaste={!!f.allowCopyPaste}
          inputName={f.inputName}
          inputId={f.inputId}
        />
      );
    }

    if (TextFieldComponent) {
      return React.createElement(ConditionalField, {
        ...commonProps,
        EditableComponent: TextFieldComponent,
        onChange: (v: any) => {
          if (typeof v === 'string') f.onChange(v);
          else if (v?.target) f.onChange(v.target?.value ?? '');
        }
      });
    }

    return React.createElement('input', {
      value: f.value ?? '',
      onChange: (e: any) => f.onChange(e?.target?.value ?? ''),
    });
  };

  return (
    <>
      {fields.map(f => (
        <Box sx={ssoConfigurationStyles.formField} key={f.key}>
          <FieldWithHelpIcon tooltipText={f.tooltip ?? ''}>
            {renderField(f)}
          </FieldWithHelpIcon>
        </Box>
      ))}
    </>
  );
};

export default CommonFormFields;

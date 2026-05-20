import React, { useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import TextField from 'commonApp/TextField';
import PasswordStrengthIndicator from './PasswordStrengthIndicator';
import ActionButton from './ActionButton';

type PasswordFormProps = {
  buttonText: string;
  onSubmitService: (email: string, password: string) => Promise<any>;
  validate?: (password: string, email: string) => boolean;
  successNavigate?: string;
  buttonVariant?: 'validate' | 'setup' | 'prototype';
  buttonHeight?: number;
  buttonTextColor?: string;
};

const PasswordForm: React.FC<PasswordFormProps> = ({
  buttonText,
  onSubmitService,
  validate,
  successNavigate,
  buttonVariant = 'prototype',
  buttonHeight = 30,
  buttonTextColor = '#D0F0FF',
}) => {
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const emailFromUrl = useMemo(() => {
    try {
      const params = new URLSearchParams(location.search);
      return params.get('email') ?? '';
    } catch (e) {
      return '';
    }
  }, [location.search]);

  const isValid = validate ? validate(password, emailFromUrl) : (password.length > 0 && emailFromUrl.length > 0);

  return (
    <>
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', textAlign: 'left' }}>
        <Box sx={{ width: 'min(360px, 100%)' }}>
          <TextField
            label="Choose Password"
            placeholder="Password"
            value={password}
            onChange={(val: string) => setPassword(val)}
            type="password"
            withVisibilityToggle
            width={360}
          />
        </Box>
      </Box>

      <Box sx={{ width: 'min(360px, 100%)' }}>
        <PasswordStrengthIndicator password={password} />
      </Box>

      <Box sx={{ width: 'min(360px, 100%)', mt: 2 }}>
        <ActionButton
          text={buttonText}
          onClick={async () => {
            if (!isValid || submitting) return;
            setSubmitting(true);
            const resp = await onSubmitService(emailFromUrl, password);
            setSubmitting(false);
            if (resp?.success) {
              if (successNavigate) {
                navigate(successNavigate);
              }
            } else {
              console.error('PasswordForm submit failed', resp?.error ?? resp?.data);
            }
          }}
          variant={buttonVariant}
          height={buttonHeight}
          textColor={buttonTextColor}
          disabled={!isValid || submitting}
        />
      </Box>
    </>
  );
};

export default PasswordForm;

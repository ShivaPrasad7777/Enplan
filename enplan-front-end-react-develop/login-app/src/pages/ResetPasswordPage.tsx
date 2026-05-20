import React from 'react';
import { Password } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import { updatePasswordForEmail } from '../services/passwordSetupService';
import SharedAuthLayout from '../components/SharedAuthLayout';
import PasswordFieldBlock from '../components/PasswordFieldBlock';
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator';
import PasswordActionButton from '../components/PasswordActionButton';
import usePasswordForm from '../hooks/usePasswordForm';
import { Box } from '@mui/material';

const ResetPasswordPage: React.FC = () => {
  const passwordIcon = <Password className="enp-password-icon" />;

  const navigate = useNavigate();
  const {
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    submitting,
    setSubmitting,
    emailFromUrl,
    confirmError,
    passwordValid,
  } = usePasswordForm();

  const isValid = !confirmError && passwordValid;

  return (
    <SharedAuthLayout icon={passwordIcon} iconClassName="enp-password-icon" title="Set New Password" logoOffsetX={20}>
      <PasswordFieldBlock
        password={password}
        onPasswordChange={setPassword}
        confirmPassword={confirmPassword}
        onConfirmChange={setConfirmPassword}
        error={confirmError}
      />

      <Box sx={{ width: 'min(360px, 100%)' }}>
        <PasswordStrengthIndicator password={password} />
      </Box>

      <PasswordActionButton
        text="Set New Password"
        onClick={async () => {
          if (!isValid) return;
          setSubmitting(true);
          const resp = await updatePasswordForEmail(emailFromUrl, password);
          setSubmitting(false);
          if (resp?.success) {
            navigate('/login/reset-done');
          } else {
            console.error('Failed to reset password', resp?.error ?? resp?.data);
          }
        }}
        height={36}
        disabled={!isValid || submitting}
      />
    </SharedAuthLayout>
  );
};

export default ResetPasswordPage;

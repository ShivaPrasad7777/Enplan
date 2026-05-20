import React from 'react';
import { FingerprintRecognition } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import { saveEmailAndPassword } from '../services/passwordSetupService';
import SharedAuthLayout from '../components/SharedAuthLayout';
import PasswordFieldBlock from '../components/PasswordFieldBlock';
import PasswordStrengthIndicator from '../components/PasswordStrengthIndicator';
import PasswordActionButton from '../components/PasswordActionButton';
import usePasswordForm from '../hooks/usePasswordForm';
import { Box } from '@mui/material';

const SetPasswordPage: React.FC = () => {
  // Render Fingerprint icon with a custom class (SharedAuthLayout will apply GlobalStyles)
  const fingerprintIcon = <FingerprintRecognition className="enp-fingerprint-icon" />;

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

  // Button should enable once password rules are satisfied and confirmation matches.
  // Do not require `emailFromUrl` to be present for the button to become enabled,
  // keep `submitting` handled by the `disabled` prop so the button can show enabled
  // immediately when the password is valid and confirmation (if present) matches.
  const isValid = !confirmError && passwordValid;

  return (
    <SharedAuthLayout
      icon={fingerprintIcon}
      iconClassName="enp-fingerprint-icon"
      title="Create Password"
      logoOffsetX={20}
      subtitle={
        <>
          {"You're almost ready to start using "}
          <span style={{ fontFamily: '"Inter-Bold", "Inter Bold", "Inter", sans-serif', fontWeight: 700 }}>{'ENPLAN'}</span>
          {".\n\n"}
          <span style={{ whiteSpace: 'nowrap' }}>{'Please create a secure password to activate your account.'}</span>
        </>
      }
    >
      {/* Inputs (treated as inputs by SharedAuthLayout) */}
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

      {/* Action (last child - anchored at bottom by SharedAuthLayout) */}
      <PasswordActionButton
        text="SetUp Password"
        onClick={async () => {
          if (!isValid) return;
          setSubmitting(true);
          const resp = await saveEmailAndPassword(emailFromUrl, password);
          setSubmitting(false);
          if (resp?.success) {
            navigate('/login/done');
          } else {
            console.error('Failed to save password', resp?.error ?? resp?.data);
          }
        }}
        variant="prototype"
        height={30}
        textColor="#D0F0FF"
        disabled={!isValid || submitting}
      />
    </SharedAuthLayout>
  );
};

export default SetPasswordPage;

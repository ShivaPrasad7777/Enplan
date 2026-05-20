import React, { useState } from 'react';
import TextField from 'commonApp/TextField';
import { fetchUserByEmail } from '../services/userFetchService';
import ActionButton from 'commonApp/ActionButton';
import { useNavigate } from 'react-router-dom';
import { FingerprintRecognition } from '@carbon/icons-react';
import smtpTestService from '../services/smtpTestService';
import SharedAuthLayout from '../components/SharedAuthLayout';

const ForgotPasswordPage: React.FC = () => {
  const fingerprintIcon = <FingerprintRecognition className="enp-fingerprint-icon" />;
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  return (
    <SharedAuthLayout
      icon={fingerprintIcon}
      iconClassName="enp-fingerprint-icon"
      title="Forgot Password?"
      subtitle={"Please enter your email for instructions"}
      logoOffsetX={20}
    >
      <TextField
        label="Email"
        placeholder="Email"
        value={email}
        onChange={(val: string) => {
          setEmail(val);
          if (error) setError('');
        }}
        onBlur={async () => {
          if (!email) return;
          setLoading(true);
          try {
            const user = await fetchUserByEmail(email);
            if (!user) setError('Invalid email address');
            else setError('');
          } catch (err) {
            console.error('Error validating email', err);
            setError('Invalid email address');
          } finally {
            setLoading(false);
          }
        }}
        type="email"
        width={360}
        required={false}
        error={Boolean(error)}
        errorMessage={error}
      />

      <ActionButton
        text="Send Verification Code"
        onClick={async () => {
          if (!email) {
            setError('Invalid email address');
            return;
          }
          setLoading(true);
          try {
            const user = await fetchUserByEmail(email);
            if (!user) {
              setError('Invalid email address');
              return;
            }

            // Fetch SMTP config and send test email
            const smtpConfig = await smtpTestService.fetchSmtpConfigByEmail(email);
            if (!smtpConfig) {
              setError('SMTP configuration not found');
              return;
            }

            const provider = smtpConfig.provider || smtpConfig.Provider || '';
            const resp = await smtpTestService.sendSmtpTest(provider, email);
            if (resp?.success) {
              // Navigate to email OTP page and pass email in state
              navigate('/login/email-otp', { state: { email } });
              return;
            }

            setError(resp?.message || 'Failed to send test email');
          } catch (err) {
            console.error('Error sending test SMTP email', err);
            setError('Failed to send test email');
          } finally {
            setLoading(false);
          }
        }}
        variant="prototype"
        height={36}
        sx={{
          display: 'block',
          margin: 0,
          width: 'min(360px, 100%)',
          height: 36,
          backgroundColor: (loading || !email.trim() || Boolean(error)) ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
          borderRadius: '8px',
          filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
          px: 0,
          '&:hover': { backgroundColor: (loading || !email.trim() || Boolean(error)) ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)' }
        }}
        textSx={{ fontSize: '14px', fontWeight: 400, lineHeight: '20px', color: '#FFFFFF' }}
        contentSx={{ height: '100%' }}
        disabled={loading || !email.trim() || Boolean(error)}
      />
    </SharedAuthLayout>
  );
};

export default ForgotPasswordPage;

import React from 'react';
import { Email } from '@carbon/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import smtpTestService from '../services/smtpTestService';
import OtpVerification from '../components/OtpVerification';

const EmailOtpPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const query = location.state ?? {};
  const email = query.email ?? new URLSearchParams(window.location.search).get('email') ?? '';

  const emailIcon = <Email size={24} aria-hidden={false} />;

  const subtitleText = email ? (
    <span>
      {`We sent a code to `}
      <span style={{ fontFamily: '"Inter-SemiBold", "Inter Semi Bold", "Inter", sans-serif', fontWeight: 650, color: '#373D3F' }}>{email}</span>
    </span>
  ) : (
    <span>{'We sent a code to your email'}</span>
  );

  const verify = async (otp: string) => {
    const resp = await smtpTestService.validateOtp(email, otp);
    if (resp?.success) {
      const q = email ? `?email=${encodeURIComponent(email)}` : '';
      navigate(`/login/reset-password${q}`);
      return { success: true };
    }
    return resp;
  };

  const onResend = async () => {
    if (!email) return { success: false, message: 'Missing email address' };
    // Re-fetch smtp config to obtain provider
    const smtpConfig = await smtpTestService.fetchSmtpConfigByEmail(email);
    const provider = smtpConfig?.provider ?? smtpConfig?.Provider ?? '';
    if (!provider) return { success: false, message: 'SMTP provider configuration not found' };
    const resp = await smtpTestService.sendSmtpTest(provider, email);
    return resp;
  };

  return (
    <OtpVerification
      icon={emailIcon}
      iconClassName="enp-email-icon"
      title="Enter your code"
      subtitle={subtitleText}
      logoOffsetX={20}
      name="email-otp"
      verify={verify}
      onResend={onResend}
      errorPlacement="info"
    />
  );
};

export default EmailOtpPage;

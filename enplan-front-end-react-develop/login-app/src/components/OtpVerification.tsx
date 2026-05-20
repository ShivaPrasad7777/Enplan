import React, { useCallback, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import SharedAuthLayout from '../components/SharedAuthLayout';
import ActionButton from 'commonApp/ActionButton';
import OtpField from 'commonApp/OtpField';

type VerifyResult = { success?: boolean; message?: string } | void;

type Props = {
  icon: React.ReactNode;
  iconClassName?: string;
  title: string;
  subtitle: React.ReactNode | string;
  logoOffsetX?: number;
  name?: string;
  verify: (otp: string) => Promise<VerifyResult>;
  onResend?: () => Promise<VerifyResult>;
  errorPlacement?: 'otp' | 'info';
};

const OtpVerification: React.FC<Props> = ({ icon, iconClassName = '', title, subtitle, logoOffsetX = 20, name = 'otp', verify, onResend, errorPlacement = 'otp' }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sx = useMemo(() => ({
    row3Container: { width: '100%', display: 'flex', justifyContent: 'center', textAlign: 'left', flexDirection: 'column', alignItems: 'center' },
    otpBox: { width: 'min(360px, 100%)', position: 'relative', height: 64 },
    infoBox: { width: 'min(360px, 100%)', mt: 1, textAlign: 'center' },
    infoText: { fontSize: '13px', color: '#5B6061' },
    resendButton: { cursor: 'pointer', display: 'inline-block', fontStyle: 'normal', fontSize: '13px', textAlign: 'center', fontFamily: '"Inter-Medium", "Inter Medium", "Inter", sans-serif', fontWeight: 500, textDecoration: 'underline', color: '#373D3F' }
  }), []);

  const onOtpChange = useCallback((v: string) => { setOtp(v); if (error) setError(''); }, [error]);

  const handleVerify = useCallback(async () => {
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter a 6-digit numeric code');
      return;
    }
    setLoading(true);
    try {
      const resp = await verify(otp);
      if (resp?.success) {
        return;
      }
      setError(resp?.message ?? 'OTP is invalid or expired. Please try again.');
    } catch (e) {
      setError('Failed to validate code');
    } finally {
      setLoading(false);
    }
  }, [otp, verify]);

  const handleResend = useCallback(async () => {
    if (!onResend) return;
    setError('');
    setLoading(true);
    try {
      const resp = await onResend();
      if (resp?.success) {
        setOtp('');
      } else {
        setError(resp?.message ?? 'Failed to resend code');
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Resend OTP failed', e);
      setError('Failed to resend code');
    } finally {
      setLoading(false);
    }
  }, [onResend]);

  return (
    <SharedAuthLayout
      icon={icon}
      iconClassName={iconClassName}
      title={title}
      subtitle={subtitle}
      logoOffsetX={logoOffsetX}
    >
      <Box sx={sx.row3Container}>
        <Box sx={sx.otpBox}>
          <OtpField length={6} value={otp} onChange={onOtpChange} autoFocus name={name} />
        </Box>

        {errorPlacement === 'otp' && error && <Box sx={{ color: 'red', mt: 1 }}>{error}</Box>}

        {onResend && (
          <Box sx={sx.infoBox}>
            <Box sx={sx.infoText}>
              Didn’t receive the code?{' '}
              <Box
                component="button"
                type="button"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => { e.preventDefault(); void handleResend(); }}
                sx={{ ...sx.resendButton, border: 'none', background: 'none', padding: 0, margin: 0 }}
                aria-label="Resend code"
              >
                Click to resend
              </Box>
            </Box>
          </Box>
        )}

        {errorPlacement === 'info' && error && <Box sx={{ color: 'red', mt: 1 }}>{error}</Box>}
      </Box>

      <Box sx={{ width: 'min(360px, 100%)' }}>
        <ActionButton
          text="Verify"
          onClick={handleVerify}
          disabled={!/^\d{6}$/.test(otp) || loading}
          height={36}
          variant="prototype"
          sx={{
            display: 'block',
            margin: 0,
            width: '100%',
            height: 36,
            backgroundColor: (!/^\d{6}$/.test(otp) || loading) ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 111, 230, 1)',
            borderRadius: '8px',
            filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
            px: 0,
            '&:hover': { backgroundColor: (!/^\d{6}$/.test(otp) || loading) ? 'rgba(120, 172, 244, 1)' : 'rgba(0, 81, 171, 1)' }
          }}
          textSx={{ fontSize: '14px', fontWeight: 400, lineHeight: '20px', color: '#FFFFFF' }}
          contentSx={{ height: '100%' }}
        />
      </Box>
    </SharedAuthLayout>
  );
};

export default OtpVerification;

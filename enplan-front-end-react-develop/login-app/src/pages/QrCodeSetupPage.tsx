import React, { useEffect } from 'react';
import { Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import SharedAuthLayout from '../components/SharedAuthLayout';
import { FingerprintRecognition } from '@carbon/icons-react';
import ActionButton from 'commonApp/ActionButton';

interface LocationState {
  qrUrl?: string;
  email?: string;
}

const QrCodeSetupPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? {}) as LocationState;
  const qr = state.qrUrl ?? '';
  const email = state.email ?? '';

  const fingerprintIcon = <FingerprintRecognition size={24} aria-hidden={false} />;

  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search);
      if (params.has('session_state')) {
        params.delete('session_state');
        const search = params.toString();
        const newPath = location.pathname + (search ? '?' + search : '');
        navigate(newPath, { replace: true, state: location.state });
      }
    } catch (e) {
      // ignore malformed search
    }
  }, [location.search, location.pathname, location.state, navigate]);
  return (
    <SharedAuthLayout
      icon={fingerprintIcon}
      iconClassName="enp-fingerprint-icon"
      avoidSpaceBetween={true}
      title="Set Up Your Authenticator App"
      subtitle={"Scan the QR code below with Microsoft Authenticator to complete setup."}
      logoOffsetX={20}
    >
      {/* QR image area (inputs region) - mirrors SetPasswordPage input box sizing */}
      <Box sx={{ width: 'min(360px, 100%)', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', height: 180 }}>
        {qr ? (
          <img src={qr} alt="Authenticator QR code" style={{ maxWidth: '100%', maxHeight: 230, borderRadius: 4,marginTop:34 }} />
        ) : (
          <Box sx={{ color: '#999', textAlign: 'center' }}>
            QR code not available.{' '}
            <Box component="button" onClick={() => navigate('/login')} sx={{ background: 'transparent', border: 0, color: '#006fe6' }}>
              Return
            </Box>
          </Box>
        )}
      </Box>



      {/* Action (last child) - matches SetPasswordPage action styling */}
      <Box sx={{ width: 'min(360px, 100%)' }}>
        <ActionButton
          text="Next"
          onClick={() => navigate('/login/2fa-verify', { state: { email } })}
          variant="prototype"
          textColor="#ffffff"
          height={36}
          textSx={{ fontSize: '14px', lineHeight: '20px' }}
          sx={{
            display: 'block',
            margin: 0,
            width: '100%',
            height: 36,
            backgroundColor: 'rgba(0, 111, 230, 1)',
            borderRadius: '8px',
            filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
            px: 0,
            '&:hover': { backgroundColor: 'rgba(0, 81, 171, 1)' }
          }}
        />
      </Box>
    </SharedAuthLayout>
  );
};

export default QrCodeSetupPage;

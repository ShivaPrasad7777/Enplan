import React from 'react';
import { Locked } from '@carbon/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import OtpVerification from '../components/OtpVerification';
import { validateTotpCode } from '../services/twoFactorService';
import { redirectToAdmin } from '../utils/authUtils';
import { fetchUserByEmail } from '../services/userFetchService';
import sessionUser from '../utils/sessionUser';
import permissionsService from '../services/modulePermissionsService';
import userPermissionsService from '../services/userPermissionsService';

const AuthenticatorOtpPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const query = location.state ?? {};
  const email = query.email ?? '';

  const verify = async (otp: string) => {
    const resp = await validateTotpCode(email, otp);
    if (resp?.success) {
      try {
        const user = await fetchUserByEmail(email).catch(() => null);
        if (user) {
          const first = user.firstname ?? user.firstName ?? '';
          const last = user.lastname ?? user.lastName ?? '';
          sessionUser.saveSessionUser(first, last, email ?? '');
        }
      } catch (e) { /* ignore */ }
      
      try {
        // Ensure permissions are loaded into session (match password/SSO flows)
        await permissionsService.fetchActiveModulePermissions().catch(() => null);
        await userPermissionsService.fetchUserPermissionsByEmail(email).catch(() => null);
      } catch (e) { /* ignore */ }
      try {
        redirectToAdmin(navigate as any);
        return { success: true };
      } catch (e) {
        navigate('/');
        return { success: true };
      }
    }
    return resp;
  };

  return (
    <OtpVerification
      icon={<Locked size={24} aria-hidden={false} />}
      iconClassName=""
      title="Verify One-time Code"
      subtitle={"Enter the 6-digit code from your authenticator app"}
      logoOffsetX={20}
      name="auth-otp"
      verify={verify}
      errorPlacement="otp"
    />
  );
};

export default AuthenticatorOtpPage;

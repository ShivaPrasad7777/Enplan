import React from "react";
import { Routes, Route } from "react-router-dom";
import LoginPage from '../pages/LoginPage';
import SsoProviderSelectionPage from '../pages/SsoProviderSelectionPage';
import InvitationPage from '../pages/InvitationPage';
import SetPasswordPage from '../pages/SetPasswordPage';
import DonePage from '../pages/DonePage';
import AuthenticationFailed from '../pages/AuthenticationFailed';
import LoginWithPassword from '../pages/LoginWithPassword';
import ForgotPasswordPage from '../pages/ForgotPasswordPage';
import ResetPasswordPage from '../pages/ResetPasswordPage';
import ResetDonePage from '../pages/ResetDonePage';
import QrCodeSetupPage from '../pages/QrCodeSetupPage';
import AuthenticatorOtpPage from '../pages/AuthenticatorOtpPage';
import EmailOtpPage from '../pages/EmailOtpPage';

const Router = () => (
  <Routes>
    <Route path="/login/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/login/set-password" element={<SetPasswordPage />} />
    <Route path="/login/reset-password" element={<ResetPasswordPage />} />
    <Route path="/login/reset-done" element={<ResetDonePage />} />
    <Route path="/login/done" element={<DonePage />} />
    <Route path="/login/authentication-failed" element={<AuthenticationFailed />} />
    <Route path="/login/invitation" element={<InvitationPage />} />
    <Route path="/login/sso-providers" element={<SsoProviderSelectionPage />} />
    <Route path="/login/2fa-qr" element={<QrCodeSetupPage />} />
    <Route path="/login/2fa-verify" element={<AuthenticatorOtpPage />} />
    <Route path="/login/email-otp" element={<EmailOtpPage />} />
    <Route path="/login/registration" element={<LoginWithPassword />} />
    {/*
      Mount the LoginPage at root ("/*") so when the LoginHost is mounted
      at '/' the login microfrontend will handle its internal routes.
      This was changed from '/login/*' to '/*' to allow the host app to
      reserve '/home' for the main application UI.
    */}
    <Route path="/*" element={<LoginPage />} />
  </Routes>
);

export default Router;
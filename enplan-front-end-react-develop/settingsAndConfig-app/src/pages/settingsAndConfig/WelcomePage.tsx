import React from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomePage from 'commonApp/WelcomePage';

const SettingsAndConfigWelcomePage: React.FC = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    // Safety check: ensure navigate is available before using it
    if (!navigate) {
      console.warn('Navigate function is not available yet');
      // Fallback: use window.location
      const isAdminApp = window.location.pathname.includes('/admin/settings-and-config');
      const pathSegments = window.location.pathname.split('/').filter(Boolean);
      const hasSettingsConfig = pathSegments.includes('settings-and-config');
      
      if (isAdminApp) {
        window.location.href = '/admin/settings-and-config/authentication';
      } else if (hasSettingsConfig) {
        window.location.href = '/settings-and-config/authentication';
      } else {
        window.location.href = '/authentication';
      }
      return;
    }

    try {
      // Detect if we're inside the admin app or standalone
      const pathSegments = window.location.pathname.split('/').filter(Boolean);
      const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');
      const hasSettingsConfig = pathSegments.includes('settings-and-config');
      
      if (isAdminApp) {
        navigate('/admin/settings-and-config/authentication', { replace: true });
      } else if (hasSettingsConfig) {
        navigate('/settings-and-config/authentication', { replace: true });
      } else {
        navigate('/authentication', { replace: true });
      }
    } catch (error) {
      console.error('Navigation error:', error);
      // Fallback: use window.location if navigate fails
      const isAdminApp = window.location.pathname.includes('/admin/settings-and-config');
      const pathSegments = window.location.pathname.split('/').filter(Boolean);
      const hasSettingsConfig = pathSegments.includes('settings-and-config');
      
      if (isAdminApp) {
        window.location.href = '/admin/settings-and-config/authentication';
      } else if (hasSettingsConfig) {
        window.location.href = '/settings-and-config/authentication';
      } else {
        window.location.href = '/authentication';
      }
    }
  };

  return (
    <WelcomePage
      title="Welcome! Let’s get started with Settings & Configuration."
      subtitle="Settings & Configuration setup is required. Please continue to configure your settings."
      buttonText="Continue to Settings & Configuration"
      buttonWidth="300px"
      onButtonClick={handleGetStarted}
      illustrationAlt="Settings and configuration illustration"
    />
  );
};

export default SettingsAndConfigWelcomePage;


import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SharedAuthLayout from '../components/SharedAuthLayout';
import { Checkmark } from '@carbon/icons-react';

const DonePage: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => navigate('/login'), 3000);
    return () => clearTimeout(t);
  }, [navigate]);

  const checkIcon = <Checkmark className="enp-fingerprint-icon" />;

  return (
    <SharedAuthLayout
      icon={checkIcon}
      iconClassName="enp-fingerprint-icon"
      title="All Done!"
      subtitle={"Redirecting to login page in few seconds..."}
      logoOffsetX={20}
      avoidSpaceBetween={true}
    >
      {/* No inputs; action area left empty to mirror the Forgot Password layout */}
    </SharedAuthLayout>
  );
};

export default DonePage;

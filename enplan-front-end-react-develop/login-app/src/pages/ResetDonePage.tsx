import React from 'react';
import { CheckmarkFilled } from '@carbon/icons-react';
import ActionButton from 'commonApp/ActionButton';
import { useNavigate } from 'react-router-dom';
import SharedAuthLayout from '../components/SharedAuthLayout';

const ResetDonePage: React.FC = () => {
  const navigate = useNavigate();
  const icon = <CheckmarkFilled className="enp-done-icon" />;


  return (
    <SharedAuthLayout
      icon={icon}
      iconClassName="enp-done-icon"
      title="All Done!"
      subtitle={"Your password has been reset. Please click button below to sign in."}
      logoOffsetX={20}
    >
      <></>
      <ActionButton
        text="Sign In"
        onClick={() => navigate('/login')}
        variant="prototype"
        height={36}
        sx={{
          display: 'block',
          margin: 0,
          width: 'min(360px, 100%)',
          height: 36,
          backgroundColor: 'rgba(0, 111, 230, 1)',
          borderRadius: '8px',
          filter: 'drop-shadow(0px 1px 1px rgba(16, 24, 40, 0.050980392156862744))',
          px: 0,
          '&:hover': { backgroundColor: 'rgba(0, 81, 171, 1)' }
        }}
        textSx={{ fontSize: '14px', fontWeight: 400, lineHeight: '20px', color: '#FFFFFF' }}
        contentSx={{ height: '100%' }}
      />
    </SharedAuthLayout>
  );
};

export default ResetDonePage;

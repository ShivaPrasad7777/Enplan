import React from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { ENPLLogo } from 'commonApp/common';
import getIconUrl, { resolveCommonBase } from 'commonApp/iconUtils';
import ActionButton from 'commonApp/ActionButton';

const InvitationPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const invitedEmail = query.get('email') ?? '';
  const outerStyle: React.CSSProperties = {
    margin: 0,
    backgroundColor: 'rgba(232, 241, 254, 1)',
    backgroundImage: 'none',
    position: 'relative',
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center'
  };

  const containerStyle: React.CSSProperties = {
    borderWidth: '0px',
    width: '450px',
    height: '510px',
    background: 'inherit',
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderRadius: '12px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    padding: '16px',
    boxSizing: 'border-box',
    marginTop: '5px',
  };

  const commonBase = resolveCommonBase?.() ?? '';

  return (
    <Box style={outerStyle}>
      <Box style={containerStyle} data-testid="invitation-white-container">
        <Box style={{ width: '108px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ENPLLogo height={28} ariaLabel="ENPL logo in invitation" />
        </Box>
            {/* invitation text will be placed below the image */}
        <Box style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '24px' }}>
            <Box
              component="img"
              src={commonBase ? `${commonBase}/icons/u28.svg` : getIconUrl('u28.svg')}
              alt="u28"
              sx={{ width: '200px', height: '176px', objectFit: 'contain' }}
              loading="lazy"
              onError={(e: any) => {
                const target = e.currentTarget as HTMLImageElement;
                const fallback = getIconUrl('u28.svg');
                if (target.src !== fallback) target.src = fallback;
              }}
            />
        </Box>
        {/* Invitation heading */}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: 2 }}>
          <Box sx={{ textAlign: 'left', maxWidth: '420px' }}>
            <Typography
              component="div"
              sx={{
                fontWeight: 200,
                fontStyle: 'normal',
                fontSize: '16px',
                color: '#006FE6',
                lineHeight: '12px',
                // inherit global MUI font-family so app-wide typography rule applies
              }}
              align="left"
            >
              You are invited to
            </Typography>
          </Box>
        </Box>
        {/* Subtitle */}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: 1 }}>
          <Box sx={{ textAlign: 'left', maxWidth: '420px' }}>
            <Typography
              component="div"
              sx={{
                fontWeight: 200,
                fontStyle: 'normal',
                fontSize: '16px',
                color: '#006FE6',
                lineHeight: '12px',
                // inherit global MUI font-family so app-wide typography rule applies
              }}
              align="left"
            >
              ENPLAN - The Future Planning
            </Typography>
          </Box>
        </Box>
        {/* Instructional text */}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'left', marginTop: 2.5, marginLeft: 1 }}>
          <Box sx={{ textAlign: 'left', maxWidth: '420px' }}>
            <Typography sx={{ margin: 0, fontSize: '12px', color: '#333333;', lineHeight: '12px' }} align="left">
              We're excited to have you on board!
            </Typography>
            <Typography sx={{ fontSize: '12px', color: '#333333;', lineHeight: '12px' }} align="left">
              To get started, please set your password by clicking the button below:
            </Typography>
          </Box>
        </Box>
        {/* Button gap and action button */}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
            <Box sx={{ width: '50%', maxWidth: '360px', '& .MuiButton-root': { height: '30px' } }}>
            <ActionButton
              text="Set Your Password"
              onClick={() => {
                const params = new URLSearchParams();
                if (invitedEmail) params.set('email', invitedEmail);
                navigate({ pathname: '/login/set-password', search: params.toString() ? `?${params.toString()}` : '' });
              }}
              height={36}
              variant="prototype"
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
              textSx={{ lineHeight: '20px', color: '#FFFFFF', fontSize: '14px', fontWeight: 400 }}
              contentSx={{ height: '100%' }}
            />
          </Box>
        </Box>
        {/* Expiration note */}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'left', marginTop: 1,marginLeft: 1 }}>
          <Box sx={{ textAlign: 'left', maxWidth: '420px' }}>
            <Typography sx={{ marginTop: '8px', fontSize: '12px', color: '#333333;', lineHeight: '18px' }} align="left">
              This link is valid for 24 hours. If it expires, you can request a new one from the login page.
            </Typography>
          </Box>
        </Box>
        {/* Signature */}
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'left', marginTop: 1,marginLeft: 1 }}>
          <Box sx={{ textAlign: 'left', maxWidth: '420px' }}>
            <Typography sx={{ marginTop: '12px', fontSize: '12px', color: '#333333;', lineHeight: '18px' }} align="left">
              Welcome aboard,
            </Typography>
            <Typography sx={{ fontSize: '12px', color: '#333333;', lineHeight: '12px', fontWeight: 700 }} align="left">
              The Planning Team
            </Typography>
          </Box>
        </Box>
      </Box>
      {/* Outside-card notice */}
      <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: 2 }}>
        <Box sx={{ maxWidth: '600px', textAlign: 'center' }}>
          <Typography sx={{ fontWeight: 400, fontStyle: 'normal', fontSize: '10px', color: '#818586' }} align="center">
            You are receiving this email because you are added to Enplan as a user.
          </Typography>
          <Typography sx={{ fontWeight: 400, fontStyle: 'normal', fontSize: '10px', color: '#818586' }} align="center">
            If you think, this is a mistake, please contact admin at admin@email.com.
          </Typography>
            <Typography sx={{ marginTop: '12px', fontWeight: 400, fontStyle: 'normal', fontSize: '10px', color: '#818586' }} align="center">
              Company details
            </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default InvitationPage;

import React from 'react';
import { Box, Typography } from '@mui/material';
import ActionButton from 'commonApp/ActionButton';
import { Download } from '@carbon/icons-react';

interface Step1DownloadTemplateProps {
  onDownload: () => void;
}

const Step1DownloadTemplate: React.FC<Step1DownloadTemplateProps> = ({ onDownload }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <Box>
        <Typography
          sx={{
            fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            fontWeight: 600,
            fontSize: '12.804px',
            color: '#4A4E52',
            marginBottom: '4px',
          }}
        >
          Step 1: Get the Template
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'nowrap' }}>
          <Typography
            sx={{
              fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              fontWeight: 400,
              fontSize: '11.244px',
              color: '#9a9da1',
              lineHeight: '18px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            Use the provided file to add user details in bulk.
          </Typography>
          <ActionButton
            onClick={onDownload}
            icon={<Download size={16} />}
            text={"Download"}
            textColor="#FFFFFF"
            sx={{
              height: '28px',
              minWidth: 'auto',
              backgroundColor: 'rgba(0, 111, 230, 1)',
              color: '#FFFFFF',
              fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
              fontWeight: 500,
              fontSize: '12px',
              textTransform: 'none',
              borderRadius: '8px',
              border: 'none',
              padding: '0 12px',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '&:hover': {
                backgroundColor: 'rgba(0, 111, 230, 0.9)',
              },
            }}
            contentSx={{ gap: '6px', alignItems: 'center', justifyContent: 'center' }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default Step1DownloadTemplate;


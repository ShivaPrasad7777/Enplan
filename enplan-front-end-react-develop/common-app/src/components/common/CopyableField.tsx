import React, { useState } from 'react';
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import { Checkmark, Copy } from '@carbon/icons-react';
import './ReadOnlyField.scss';

interface CopyableFieldProps {
  label: string;
  value: string;
  width?: string;
  copyTimeoutMs?: number;
}

const CopyableField: React.FC<CopyableFieldProps> = ({
  label,
  value,
  width = '100%',
  copyTimeoutMs = 2000,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard && value) {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), copyTimeoutMs);
      }
    } catch (err) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        // eslint-disable-next-line deprecation/deprecation
        // NOSONAR: Using deprecated execCommand as fallback for older browsers that don't support Clipboard API
        // This is intentional for browser compatibility
        document.execCommand('copy'); // NOSONAR
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), copyTimeoutMs);
      } catch (e) {
        console.error('Copy failed', e);
      }
    }
  };

  return (
    <Box className="read-only-field" sx={{ width }}>
      <Typography variant="body2" className="read-only-field__label">{label}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Typography variant="body1" className="read-only-field__value" sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{value || '-'}</Typography>
        <Tooltip title={copied ? 'Copied' : 'Copy'}>
          <span>
            <IconButton size="small" onClick={handleCopy} aria-label={`Copy ${label}`}>
              {copied ? <Checkmark size={16} style={{ color: '#2e7d32' }} /> : <Copy size={16} />}
            </IconButton>
          </span>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default CopyableField;

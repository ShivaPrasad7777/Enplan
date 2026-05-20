import React from 'react';
import { Box } from '@mui/material';
import TextField from 'commonApp/TextField';

type Props = {
  password: string;
  onPasswordChange: (val: string) => void;
  confirmPassword?: string;
  onConfirmChange?: (val: string) => void;
  error?: boolean;
};

const PasswordFieldBlock: React.FC<Props> = ({ password, onPasswordChange, confirmPassword = '', onConfirmChange, error }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, alignItems: 'center' }} data-testid="pw-block">
      <Box sx={{ width: 'min(360px, 100%)' }}>
        <TextField
          label="Choose Password"
          placeholder="Password"
          value={password}
          onChange={(val: string) => onPasswordChange(val)}
          type="password"
          withVisibilityToggle
          width={360}
        />
      </Box>
    </Box>
  );
};

export default PasswordFieldBlock;

import React from 'react';
import { Box, Typography, List, ListItem, ListItemIcon, ListItemText, SvgIcon } from '@mui/material';

type Props = {
  password: string;
};

const GreyTickIcon: React.FC<{ active?: boolean }> = ({ active = false }) => {
  const activeColor = 'rgb(106, 160, 18)';
  const inactiveColor = 'rgba(169,172,173,1)';
  return (
    <SvgIcon viewBox="0 0 14 14" sx={{ color: active ? activeColor : inactiveColor, width: 14, height: 14 }}>
      <path
        d="M14 7 C14 3.1 10.9 0 7 0 C3.1 0 0 3.1 0 7 C0 10.9 3.1 14 7 14 C10.9 14 14 10.9 14 7 Z M10.9 5.2 L6 10 L3.3 7.3 L4.2 6.5 L6 8.3 L10 4.4 L10.9 5.2 Z"
        fill="currentColor"
      />
    </SvgIcon>
  );
};

const PasswordStrengthIndicator: React.FC<Props> = ({ password }) => {

  // Default rules (preserve existing functionality)
  const defaultRules = [
    { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
    { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
    { label: 'One number', test: (p: string) => /\d/.test(p) },
    { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  ];

  // Use default rules (preserve existing functionality)
  const appliedRules = defaultRules;

  // Evaluate each rule for the current password
  const ruleStates = appliedRules.map((r) => Boolean(r.test(password)));

  const green = 'rgb(106, 160, 18)';

  return (
    <Box sx={{ width: '100%' }}>
      {/* Only render the list of rules and tick icons; bar visuals removed per request */}
      <List>
        {appliedRules.map((r, idx) => {
          const id = `password-rule-${r.label.replace(/\s+/g, '-').toLowerCase()}`;
          return (
          <ListItem key={id} disableGutters sx={{ pt: 0, pb: 0, pl: 0 }}>
            <ListItemIcon sx={{ minWidth: 24 }}>
              <GreyTickIcon active={ruleStates[idx]} />
            </ListItemIcon>
            <ListItemText
              primary={<Typography sx={{ color: ruleStates[idx] ? green : 'rgba(169,172,173,1)', fontSize: 12 }}>{r.label}</Typography>}
            />
          </ListItem>
        )})}
      </List>
    </Box>
  );
};

export default PasswordStrengthIndicator;

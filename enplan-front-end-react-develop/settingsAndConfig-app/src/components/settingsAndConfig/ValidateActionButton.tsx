import React from 'react';
import ActionButton, { ActionButtonProps } from 'commonApp/ActionButton';
import { getBaseButtonStyles, getContentStyles, getTextStyles } from './ActionButtonStyles';
export { getBaseButtonStyles, getContentStyles, getTextStyles, getIconContainerStyles } from './ActionButtonStyles';

// Wrapper component that applies the shared styles to the common ActionButton
const ValidateActionButton: React.FC<ActionButtonProps> = ({ sx, contentSx, textSx, variant = 'validate', disabled, ...rest }) => {
  const mergedSx = { ...getBaseButtonStyles(Boolean(disabled), variant), ...(sx || {}) };
  const mergedContentSx = { ...getContentStyles(variant), ...(contentSx || {}) };
  const mergedTextSx = { ...getTextStyles(), ...(textSx || {}) };

  return (
    <ActionButton
      {...(rest as any)}
      variant={variant}
      sx={mergedSx}
      contentSx={mergedContentSx}
      textSx={mergedTextSx}
      disabled={disabled}
    />
  );
};

export default ValidateActionButton;

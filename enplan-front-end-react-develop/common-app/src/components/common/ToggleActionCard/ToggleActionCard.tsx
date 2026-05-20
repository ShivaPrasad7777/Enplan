import React from 'react';
import { Box, Typography } from '@mui/material';
import Card, { CardProps } from '../Card';
import ToggleSwitch from '../ToggleSwitch';
import ActionButton, { ActionButtonProps } from '../../form-fields/ActionButton';

export interface ToggleActionCardProps extends Partial<CardProps> {
  title: string;
  description?: string;
  isEnabled: boolean;
  onToggle: () => void;
  onAction?: () => void;
  actionProps?: Partial<ActionButtonProps>;
  showActionWhenDisabled?: boolean;
  isEditable?: boolean;
  footer?: React.ReactNode;
}

const ToggleActionCard: React.FC<ToggleActionCardProps> = ({
  title,
  description,
  isEnabled,
  onToggle,
  onAction,
  actionProps,
  showActionWhenDisabled = false,
  isEditable = true,
  footer,
  ...cardProps
}) => {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Card
        size="custom"
        width="100%"
        minHeight="104px"
        variant="default"
        showMenuButton={false}
        actions={[]}
        {...cardProps}
        content={(
          <Box sx={{ p: 1.5 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: { xs: 2, sm: 2.5 }, width: '100%', position: 'relative', minHeight: '28px' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0, pt: 0.2 }}>
                  <span>
                    <ToggleSwitch isOn={isEnabled} handleToggle={onToggle} disabled={!isEditable} showPointerOnDisabled={false} />
                  </span>
                </Box>

                <Box sx={{ flex: 1, minWidth: 0, maxWidth: 'none', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <Typography variant="h6" sx={{ fontFamily: 'Inter Tight, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', fontWeight: 600, fontStyle: 'normal', fontSize: '12.804px', color: '#4a4e52', textAlign: 'left', lineHeight: '16px', textRendering: 'optimizeLegibility', fontFeatureSettings: '"kern" 1', WebkitFontFeatureSettings: '"kern"', MozFontFeatureSettings: '"kern"', fontKerning: 'normal', width: '100%' }}>{title}</Typography>
                  {description && (
                    <Typography variant="body2" sx={{ fontFamily: "'Inter18pt-Regular', 'Inter 18pt', sans-serif", fontWeight: 600, fontStyle: 'normal', fontSize: '11.244px', color: '#9a9da1', textAlign: 'left', lineHeight: '20px', maxWidth: '100%', mt: 0.5 }}>{description}</Typography>
                  )}
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', flexShrink: 0, width: isEnabled ? 'auto' : '55px', justifyContent: 'flex-start', gap: 0.5 }}>
                  {(isEnabled || showActionWhenDisabled) && (
                    <ActionButton
                      icon={actionProps?.icon}
                      text={actionProps?.text ?? 'Edit'}
                      onClick={onAction ?? (() => {})}
                      disabled={actionProps?.disabled ?? (!isEnabled && !showActionWhenDisabled)}
                      height={actionProps?.height ?? '28px'}
                      textColor={actionProps?.textColor ?? '#6c757d'}
                      sx={{ minWidth: 0, p: '3px 6px', borderRadius: '4px', ...(actionProps?.sx || {}) }}
                      textSx={{ fontSize: '12px', ...(actionProps?.textSx || {}) }}
                      contentSx={{ gap: '6px', ...(actionProps?.contentSx || {}) }}
                    />
                  )}
                  {footer}
                </Box>
              </Box>
            </Box>
          </Box>
        )}
      />
    </Box>
  );
};

export default ToggleActionCard;

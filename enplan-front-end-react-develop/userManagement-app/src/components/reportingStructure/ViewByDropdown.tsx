import React from 'react';
import { Menu, Box, Typography } from '@mui/material';
import ButtonComposer, { ComposerButton } from 'commonApp/ButtonComposer';
import { ViewByType, VIEW_BY_OPTIONS } from '../../constants/reportingStructureConstants';

interface ViewByDropdownProps {
  anchorEl: HTMLElement | null;
  open: boolean;
  onClose: () => void;
  selectedView: ViewByType;
  onSelect: (view: ViewByType) => void;
}

const ViewByDropdown: React.FC<ViewByDropdownProps> = ({
  anchorEl,
  open,
  onClose,
  selectedView,
  onSelect,
}) => {
  const handleSelect = (view: ViewByType) => {
    onSelect(view);
    onClose();
  };

  return (
    <Menu
      anchorEl={anchorEl}
      open={open}
      onClose={onClose}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
      }}
      transformOrigin={{
        vertical: 'top',
        horizontal: 'left',
      }}
      slotProps={{
        paper: {
          sx: {
            minWidth: 220,
            borderRadius: '8px',
            boxShadow: '0px 2px 6px rgba(0,0,0,0.15)',
            marginTop: '9px',
            marginLeft: '-145px',
          },
        },
      }}
      MenuListProps={{
        sx: {
          padding: 0,
        },
      }}
      disableAutoFocusItem
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        <Typography
          sx={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#1f1f1f',
            fontFamily: "'Inter Tight', sans-serif",
          }}
        >
          View By
        </Typography>
      </Box>
      <Box sx={{ px: 0, py: 0, minWidth: '220px' }}>
        <ButtonComposer
          buttons={VIEW_BY_OPTIONS.map((item) => {
            const isSelected = selectedView === item.value;
            const btn: ComposerButton = {
              id: item.value,
              text: item.label,
              variant: 'text-only',
              onClick: () => handleSelect(item.value),
              // Ensure the button fills the menu width and matches MenuItem spacing
              sx: {
                // compact item height
                minHeight: '34px',
                // remove rounded corners so the left selection mark is straight
                borderRadius: 0,
                // narrower button width so text sits at the start and button isn't full-width
                width: '225px',
                px: 2,
                py: 1,
                display: 'flex',
                justifyContent: 'flex-start',
                textAlign: 'left',
                borderLeft: isSelected ? '3px solid #0066ee' : '3px solid transparent',
                backgroundColor: 'transparent',
                '&:hover': {
                  backgroundColor: isSelected ? 'transparent' : '#e8e7e7',
                  borderLeft: isSelected ? '3px solid #0066ee' : '3px solid transparent',
                }
              },
              // ensure first/last items also don't introduce rounding from nested elements
              // (some wrappers may reintroduce radius; keep the actionable element square)
              textSx: {
                fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif",
                fontSize: '12px',
                color: '#5F6368',
                fontWeight: 400,
                textAlign: 'left',
                width: '100%'
              },
              // Ensure inner content is left-aligned and text aligns to start
              contentSx: { display: 'flex', justifyContent: 'flex-start', width: '100%' },
            };
            return btn;
          })}
          showDividers={false}
          direction="column"
        />
      </Box>
    </Menu>
  );
};

export default ViewByDropdown;


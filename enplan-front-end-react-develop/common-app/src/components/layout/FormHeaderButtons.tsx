import React from 'react';
import { Box, IconButton } from '@mui/material';
import ActionButton from '../form-fields/ActionButton';
import { ArrowLeft, ArrowRight, Reset, Save, Edit, CheckmarkFilled } from '@carbon/icons-react';
import CloseIcon from '../common/CloseIcon/CloseIcon';
import CustomTooltip from '../common/CustomTooltip';
import { FormHeaderButtonsProps } from '../../types/FormHeaderTypes';

// Base styles to eliminate duplication
const baseButtonStyles = {
  fontSize: '12px',
  textTransform: 'none' as const,
  borderRadius: '4px',
  '& .MuiButton-startIcon': {
    marginRight: '3px',
    marginLeft: 0
  },
  '& .MuiButton-endIcon': {
    marginLeft: '3px',
    marginRight: 0
  }
};

const baseHoverDisabledStyles = {
  '&:hover': {
    color: '#5f6368',
    backgroundColor: '#f2f2f0', // var(--color-beluga)
    borderColor: '#f2f2f0'
  },
  '&:disabled': {
    color: '#bdbdbd',
    backgroundColor: 'transparent'
  }
};

// Add active state shared style
const baseActiveStyles = {
  '&:active': {
    backgroundColor: '#d9d8d7', // var(--color-dawn)
    borderColor: '#d9d8d7'
  }
};

// Consolidated button styles
const commonButtonStyles = {
  ...baseButtonStyles,
  color: '#5f6368',
  minWidth: 0,
  p: '3px 6px',
  ...baseHoverDisabledStyles,
  ...baseActiveStyles
};

const iconButtonStyles = {
  color: '#5f6368',
  p: '4px',
  ...baseHoverDisabledStyles,
  ...baseActiveStyles
};


const nextButtonStyles = {
  ...baseButtonStyles,
  width: '59px',
  height: '22px',
  backgroundColor: '#40e0d0', // var(--color-turquoise)
  padding: '13.5px 6px',
  color: '#002b2a' /* contrast color; replace with var(--color-turquoise-contrast) if defined */,
  minWidth: '59px',
  '&:hover': {
    backgroundColor: '#2da69a', // var(--color-turquoise-dark)
    borderColor: '#2da69a'
  },
  '&:active': {
    backgroundColor: '#1b7067',
    borderColor: '#1b7067'
  },
  '&:disabled': {
    color: 'rgba(44, 62, 80, 0.57)',
    backgroundColor: '#9fede3', // var(--color-turquoise-lighter)
    cursor: 'not-allowed',
    borderColor: '#9fede3',
    boxShadow: 'none'
  }
};

// Button factory functions to eliminate duplication
const createButton = (
  onClick: () => void,
  icon: React.ReactElement | null,
  text: string,
  disabled: boolean,
  styles: any,
  iconPosition: 'start' | 'end' = 'start'
) => {
  // ActionButton composes a MUI Button with internal layout; map props accordingly
  let contentSx: any = {};
  if (icon) {
    if (iconPosition === 'end') {
      contentSx = { flexDirection: 'row-reverse', gap: '3px' };
    } else {
      contentSx = { gap: '3px' };
    }
  }

  return (
    <ActionButton
      icon={icon || undefined}
      text={text}
      onClick={onClick}
      disabled={disabled}
      sx={styles}
      contentSx={contentSx}
    />
  );
};

const createIconButton = (
  onClick: () => void,
  icon: React.ReactElement,
  styles: any,
  ariaLabel?: string
) => (
  <IconButton onClick={onClick} sx={styles} aria-label={ariaLabel}>
    {icon}
  </IconButton>
);

const createTooltipButton = (
  title: string,
  button: React.ReactElement
) => (
  <CustomTooltip title={title}>
    {button}
  </CustomTooltip>
);

// Interface is now imported from FormHeaderTypes

const FormHeaderButtons: React.FC<FormHeaderButtonsProps> = ({
  onBack,
  onReset,
  onCancel,
  onSave,
  onNext,
  onEdit,
  showBackButton = false,
  showResetButton = false,
  showCancelButton = false,
  showSaveButton = false,
  showNextButton = false,
  showEditButton = false,
  resetButtonText = 'Reset',
  cancelButtonText = 'Cancel',
  saveButtonText = 'Save',
  nextButtonText = 'Next',
  editButtonText = 'Edit',
  isFormModified = false,
  isSaveLoading = false,
  isSaveDisabled = false,
  showCancelIconOnly = false,
  isNextDisabled = false,
  useSubmitIcon = false,
  submitButtonText = 'Submit',
  isEditDisabled = false,
}) => {
  // Icon constants to eliminate duplication
  const icons = {
    save: <Save size={16} />,
    reset: <Reset size={16} />,
    cancel: <CloseIcon bare size={16} />,
    edit: <Edit size={16} />,
    next: <ArrowRight size={16} />,
    submit: <CheckmarkFilled size={16} />,
    back: <ArrowLeft size={16} />,
  };

  // Extracted cancel button logic to avoid nested ternary in JSX
  let cancelButton: React.ReactElement | null = null;
  if (showCancelButton && onCancel) {
    if (showCancelIconOnly) {
      cancelButton = (
        <CloseIcon
          onClick={onCancel}
          ariaLabel="Cancel"
          size={8}
          sx={{
            p: '4px',
            color: '#5f6368',
            '&:hover': { backgroundColor: '#f2f2f0', borderColor: '#f2f2f0' },
            '&:active': { backgroundColor: '#d9d8d7', borderColor: '#d9d8d7' }
          }}
        />
      );
    } else {
      cancelButton = (
        <ActionButton
          icon={icons.cancel}
          text={cancelButtonText}
          onClick={onCancel}
          contentSx={{ gap: '1px' }}
          sx={{ ...commonButtonStyles, p: '3px 6px', height: '27px', width: '64px', paddingLeft: '3px' }}
        />
      );
    }
  }

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {/* Save Button - use ActionButton with specific dimensions */}
      {showSaveButton && (
        <ActionButton
          icon={icons.save}
          text={isSaveLoading ? 'Save' : saveButtonText}
          onClick={onSave || (() => {})}
          contentSx={{ gap: '3px' }}
          disabled={!onSave || isSaveDisabled || isSaveLoading}
          data-testid="save-button"
          sx={{ ...commonButtonStyles, p: '3px 6px', width: '56px', height: '27px' }}
        />
      )}

      {/* Reset Button - use ActionButton with specific dimensions */}
      {showResetButton && onReset && (
        <ActionButton
          icon={icons.reset}
          text={resetButtonText}
          onClick={onReset}
          contentSx={{ gap: '3px' }}
          disabled={!isFormModified}
          data-testid="reset-button"
          sx={{ ...commonButtonStyles, p: '3px 6px', width: '62px', height: '27px' }}
        />
      )}

      {/* Edit Button - use ActionButton with specific dimensions */}
      {showEditButton && onEdit && (
        <ActionButton
          icon={icons.edit}
          text={editButtonText}
          onClick={onEdit}
          data-testid="edit-button"
          contentSx={{ gap: '3px' }}
          disabled={isEditDisabled}
          sx={{ ...commonButtonStyles, p: '3px 6px', width: '58px', height: '27px' }}
        />
      )}

      {/* Cancel Button */}
      {cancelButton}

      {/* Next Button */}
      {showNextButton && onNext && (() => {
        // Preserve existing logic for variants and text
        const isFinishVariant = nextButtonText === 'Finish';
        const nextIcon = isFinishVariant || useSubmitIcon ? null : icons.next;
        const nextText = useSubmitIcon ? submitButtonText : nextButtonText;

        // Construct Next using the same construction/layout as Edit,
        // but override color/visual states from nextButtonStyles so
        // it retains the original Next color scheme.
        const mergedNextStyles = {
          ...commonButtonStyles,
          p: '3px 5px',
          paddingRight: '4px',
          // Reduce width by 5px when rendering Submit variant (useSubmitIcon)
          width: useSubmitIcon ? '55px' : '62px',
          height: '27px',
          // Ensure minWidth is also reduced for Submit variant so the width takes effect
          minWidth: useSubmitIcon ? '52px' : nextButtonStyles.minWidth,
          backgroundColor: (nextButtonStyles as any).backgroundColor,
          color: (nextButtonStyles as any).color,
          '&:hover': (nextButtonStyles as any)['&:hover'],
          '&:active': (nextButtonStyles as any)['&:active'],
          '&:disabled': (nextButtonStyles as any)['&:disabled'],
        };

        return (
          <ActionButton
            icon={nextIcon || undefined}
            text={nextText}
            onClick={onNext}
            disabled={isNextDisabled}
            // Ensure the inner text and icon inherit Next's intended color
            textColor={(nextButtonStyles as any).color}
            data-testid="next-button"
            sx={mergedNextStyles}
            contentSx={nextIcon ? { flexDirection: 'row-reverse', gap: '3px' } : { gap: '3px' }}
          />
        );
      })()}

      {/* Back Button */}
      {showBackButton && onBack && createButton(
        onBack,
        icons.back,
        "Back",
        false,
        commonButtonStyles
      )}
    </Box>
  );
};

export default FormHeaderButtons;

// Shared styles for permission checkboxes to avoid duplication
export const permissionCheckboxSx = {
  '& .MuiFormControlLabel-label': {
    fontFamily: "'InterTight-Regular_Medium', 'Inter Tight Medium', 'Inter Tight', sans-serif",
    fontWeight: 500,
    fontStyle: 'normal',
    fontSize: '12px',
    color: '#5F6368',
    marginLeft: '8px',
    wordBreak: 'break-word',
    '&:hover': {
      color: '#5F6368'
    }
  },
  '& .MuiCheckbox-root': {
    padding: '4px',
    '& .custom-checkbox-icon': {
      display: 'inline-block !important',
      visibility: 'visible !important',
      opacity: '1 !important'
    },
    '& .custom-checkbox-icon.unchecked': {
      width: '18px',
      height: '18px',
      borderRadius: '4px',
      border: '1px solid #6c757d',
      backgroundColor: '#fff',
      boxSizing: 'border-box'
    }
  }
};

export default permissionCheckboxSx;

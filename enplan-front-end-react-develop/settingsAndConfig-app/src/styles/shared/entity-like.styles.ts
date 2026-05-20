// Import at runtime to avoid pulling types from the other app into this project's type-checker
// @ts-ignore - runtime-only require to prevent type propagation
const entitySetupStyles: any = require('../../../../entitySetup-app/src/styles/entitySetup.styles').entitySetupStyles;

// Reuse shared entity layout styles from the entitySetup app to avoid duplication
export const entityLikeStyles = {
  entityFormContainer: entitySetupStyles.entityFormContainer,
  gridContainer: entitySetupStyles.gridContainer,
  // Keep local grid/form definitions that differ between apps
  formRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    columnGap: '24px',
    rowGap: '12px',
    width: '100%',
    maxWidth: '100%',
    boxSizing: 'border-box',
    '@media (min-width: 1920px)': {
      gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    },
    '@media (max-width: 1199px)': {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
    '@media (max-width: 767px)': {
      gridTemplateColumns: 'repeat(1, minmax(0, 1fr))',
    },
  },
  formField: {
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    '@media (max-width: 767px)': {
      flex: '1 1 100%',
      minWidth: '0',
      width: '100%',
    },
    '& .MuiFormControl-root, & .MuiTextField-root, & .MuiSelect-root': {
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
    },
  },
} as const;

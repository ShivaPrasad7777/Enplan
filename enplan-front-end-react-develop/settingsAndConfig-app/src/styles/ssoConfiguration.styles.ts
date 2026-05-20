import { entityLikeStyles } from './shared/entity-like.styles';

export const ssoConfigurationStyles = {
  container: {
    backgroundColor: '#f5f5f5',
    width: '100%',
    height: '100%', // keep 100% so it fits within admin layout
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'visible',
    alignItems: 'stretch',
    '& .MuiContainer-root': {
      maxWidth: '100% !important',
      width: '100% !important',
      margin: '0 !important',
      padding: '14px !important',
      boxSizing: 'border-box !important',
    },
  },
  scrollableContent: {
    flex: '1 1 auto',
    overflowY: 'auto',
    overflowX: 'hidden',
    height: 'calc(100% - 40px)',
  },
  // Reuse shared entity-like styles to avoid duplication with entitySetup-app
  // Ensure the white card allows overflowing children (time picker popup)
  entityFormContainer: {
    ...entityLikeStyles.entityFormContainer,
    // Local override: reduce row gap to 12px for settings app only
    rowGap: '12px',
    overflow: 'visible',
    // in case any background/box-shadow is applied elsewhere, keep pointer events normal
    '& *': {
      overflow: 'visible'
    }
  },
  // Grid layout similar to Entity Setup for logo/footer/other sections
  gridContainer: entityLikeStyles.gridContainer,
  formRow: entityLikeStyles.formRow,
  formField: entityLikeStyles.formField,
} as const;

















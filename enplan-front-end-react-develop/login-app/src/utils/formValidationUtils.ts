// Re-export shared form validation utilities from userManagement-app to avoid duplication.
// Keep this file as a thin wrapper so the login app uses the canonical implementations.

export * from '../../../userManagement-app/src/utils/formValidationUtils';

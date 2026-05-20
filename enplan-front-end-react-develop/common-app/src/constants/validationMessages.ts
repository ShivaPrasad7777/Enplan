// Centralized validation error messages for all microservices
// Import from this file for all field validation error messages

// Phone number validation
export const PHONE_NUMBER_REQUIRED = "Phone Number is required";
export const PHONE_NUMBER_NUMERIC = "Phone Number must contain only numbers";
export const PHONE_NUMBER_LENGTH = "Please enter a valid phone number between 8 and 15 digits.";

export const PHONE_NUMBER_ERRORS = {
  required: PHONE_NUMBER_REQUIRED,
  numeric: PHONE_NUMBER_NUMERIC,
  length: PHONE_NUMBER_LENGTH,
};

// Email validation
export const EMAIL_REQUIRED = "Email is required";
export const EMAIL_INVALID = "Please enter a valid email address";
export const EMAIL_EXISTS = "Email already exists";

export const EMAIL_ERRORS = {
  required: EMAIL_REQUIRED,
  invalid: EMAIL_INVALID,
  exists: EMAIL_EXISTS,
};

// Generic validation messages
export const REQUIRED_FIELD = (field: string) => `${field} is required`;
export const UNIQUE_FIELD = (field: string) => `${field} must be unique.`;
export const MAX_LENGTH_FIELD = (max: number) => `Field length exceeded — maximum allowed is ${max} characters.`;
export const MIN_LENGTH_FIELD = (min: number) => `Field length is too short — minimum required is ${min} characters.`;

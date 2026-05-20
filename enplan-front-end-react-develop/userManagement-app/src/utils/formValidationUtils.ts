// Common form validation utilities to eliminate duplication

export interface ValidationError {
  [key: string]: string;
}

export interface RequiredField {
  field: string;
  message: string;
}

export interface ArrayField {
  field: string;
  message: string;
}

// Common validation patterns
export const validateRequiredFields = (
  data: Record<string, any>,
  requiredFields: RequiredField[],
  errors: ValidationError
): void => {
  requiredFields.forEach(({ field, message }) => {
    const value = data[field];
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      errors[field] = message;
    }
  });
};

export const validateArrayFields = (
  data: Record<string, any>,
  arrayFields: ArrayField[],
  errors: ValidationError
): void => {
  arrayFields.forEach(({ field, message }) => {
    const value = data[field] as any[];
    if (!value || value.length === 0) {
      errors[field] = message;
    }
  });
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

export const validateMaxLength = (value: string, maxLength: number): boolean => {
  return value.length <= maxLength;
};


export const validatePhoneNumber = (phone: string): boolean => {
  // Check if phone number contains only digits
  const onlyDigitsRegex = /^\d+$/;
  return onlyDigitsRegex.test(phone);
};

export const validatePhoneNumberLength = (phone: string): boolean => {
  // Check if phone number length is between 8 and 15 digits
  return phone.length >= 8 && phone.length <= 15;
};

export const validateAlphanumeric = (value: string): boolean => {
  // Check if value contains only alphanumeric characters (letters and numbers)
  const alphanumericRegex = /^[a-zA-Z0-9]+$/;
  return alphanumericRegex.test(value);
};

export interface FormatValidation {
  field: string;
  validator: (value: string) => boolean;
  message: string;
}

export const validateFormats = (
  data: Record<string, any>,
  formatValidations: FormatValidation[],
  errors: ValidationError
): void => {
  // Group validations by field for multi-step validation
  const grouped = formatValidations.reduce<Record<string, FormatValidation[]>>((acc, val) => {
    if (!acc[val.field]) {
      acc[val.field] = [];
    }
    acc[val.field].push(val);
    return acc;
  }, {});
  
  // Run validators in order, stop at first failure per field
  Object.entries(grouped).forEach(([field, validators]) => {
    const value = data[field];
    if (value) {
      for (const { validator, message } of validators) {
        if (!validator(value)) {
          errors[field] = message;
          break;
        }
      }
    }
  });
};

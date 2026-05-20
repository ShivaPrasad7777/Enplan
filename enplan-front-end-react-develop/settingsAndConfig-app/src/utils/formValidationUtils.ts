// Form validation utilities - reused from User Management module

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

export const validatePhoneNumber = (phone: string): boolean => {
  // Allow '+' only at the beginning, and only once
  // After optional '+', must contain only digits
  // Check that '+' appears only once and only at the beginning
  if (phone.startsWith('+')) {
    // If starts with '+', check that there are no more '+' symbols
    const afterPlus = phone.substring(1);
    if (afterPlus.includes('+')) {
      return false; // Multiple '+' symbols not allowed
    }
    // Check that after '+' there are only digits
    return /^\d+$/.test(afterPlus);
  } else {
    // If doesn't start with '+', check that it contains only digits
    return /^\d+$/.test(phone);
  }
};

export const validatePhoneNumberLength = (phone: string): boolean => {
  // Check if phone number length is between 8 and 15 digits
  // If phone starts with '+', exclude it from length count
  const digitsOnly = phone.startsWith('+') ? phone.substring(1) : phone;
  return digitsOnly.length >= 8 && digitsOnly.length <= 15;
};

export const validateRetryLimit = (value: string): boolean => {
  // Check if value is a valid integer (only digits, no decimals, no letters, no special characters)
  const integerRegex = /^\d+$/;
  if (!integerRegex.test(value)) {
    return false;
  }
  // Check if it's a valid positive integer
  const num = parseInt(value, 10);
  return !isNaN(num) && num > 0;
};


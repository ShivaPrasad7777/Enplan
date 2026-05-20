package com.iqg.enplan.settings.configuration.util;

import java.util.regex.Pattern;

/**
 * Utility class for phone number validation
 * Validates phone numbers in E.164 international format
 */
public class PhoneNumberValidator {
    
    private PhoneNumberValidator() {
        // Utility class - prevent instantiation
    }
    
    // E.164 format: + followed by 1-15 digits (country code + subscriber number)
    // Country code: 1-3 digits starting with 1-9
    // Subscriber number: remaining digits
    private static final Pattern E164_PATTERN = Pattern.compile("^\\+[1-9]\\d{1,14}$");
    
    /**
     * Validates if a phone number is in E.164 format
     * E.164 format: +[country code][subscriber number]
     * - Must start with +
     * - Followed by 1-15 digits
     * - First digit after + must be 1-9 (country codes don't start with 0)
     * 
     * @param phoneNumber Phone number to validate
     * @return true if valid E.164 format, false otherwise
     */
    public static boolean isValidE164(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.trim().isEmpty()) {
            return false;
        }
        
        // Remove all spaces and trim
        String normalized = phoneNumber.replaceAll("\\s+", "").trim();
        
        // Check E.164 pattern
        return E164_PATTERN.matcher(normalized).matches();
    }
    
    /**
     * Normalizes a phone number to E.164 format
     * - Removes spaces
     * - Trims whitespace
     * - Does NOT add + if missing (caller should ensure + is present)
     * 
     * @param phoneNumber Phone number to normalize
     * @return Normalized phone number, or null if input is null/empty
     */
    public static String normalizeE164(String phoneNumber) {
        if (phoneNumber == null || phoneNumber.trim().isEmpty()) {
            return null;
        }
        
        // Remove all spaces and trim
        return phoneNumber.replaceAll("\\s+", "").trim();
    }
    
    /**
     * Validates and normalizes a phone number
     * 
     * @param phoneNumber Phone number to validate and normalize
     * @return Normalized phone number if valid, null otherwise
     */
    public static String validateAndNormalize(String phoneNumber) {
        String normalized = normalizeE164(phoneNumber);
        if (normalized != null && isValidE164(normalized)) {
            return normalized;
        }
        return null;
    }
}


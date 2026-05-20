package com.iqg.enplan.settings.configuration.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PhoneNumberValidatorTest {

    @Test
    @DisplayName("Test isValidE164 - Valid E.164 Format")
    void isValidE164_ValidFormat() {
        assertTrue(PhoneNumberValidator.isValidE164("+1234567890"));
        assertTrue(PhoneNumberValidator.isValidE164("+14155555555"));
        assertTrue(PhoneNumberValidator.isValidE164("+442071234567"));
        assertTrue(PhoneNumberValidator.isValidE164("+8613800138000"));
    }

    @Test
    @DisplayName("Test isValidE164 - Valid with Spaces")
    void isValidE164_ValidWithSpaces() {
        assertTrue(PhoneNumberValidator.isValidE164("+1 234 567 890"));
        assertTrue(PhoneNumberValidator.isValidE164("+44 20 7123 4567"));
        assertTrue(PhoneNumberValidator.isValidE164("  +1234567890  "));
    }

    @Test
    @DisplayName("Test isValidE164 - Invalid Format")
    void isValidE164_InvalidFormat() {
        assertFalse(PhoneNumberValidator.isValidE164(null));
        assertFalse(PhoneNumberValidator.isValidE164(""));
        assertFalse(PhoneNumberValidator.isValidE164("   "));
        assertFalse(PhoneNumberValidator.isValidE164("1234567890")); // Missing +
        assertFalse(PhoneNumberValidator.isValidE164("+01234567890")); // Starts with 0
        assertFalse(PhoneNumberValidator.isValidE164("+123456789012345678")); // Too long
        assertFalse(PhoneNumberValidator.isValidE164("+"));
        assertFalse(PhoneNumberValidator.isValidE164("+abc123"));
        assertFalse(PhoneNumberValidator.isValidE164("(123) 456-7890"));
    }

    @Test
    @DisplayName("Test normalizeE164 - Valid Input")
    void normalizeE164_ValidInput() {
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1 234 567 890"));
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("  +1234567890  "));
        assertEquals("+442071234567", PhoneNumberValidator.normalizeE164("+44 20 7123 4567"));
    }

    @Test
    @DisplayName("Test normalizeE164 - Null or Empty")
    void normalizeE164_NullOrEmpty() {
        assertNull(PhoneNumberValidator.normalizeE164(null));
        assertNull(PhoneNumberValidator.normalizeE164(""));
        assertNull(PhoneNumberValidator.normalizeE164("   "));
    }

    @Test
    @DisplayName("Test validateAndNormalize - Valid Input")
    void validateAndNormalize_ValidInput() {
        assertEquals("+1234567890", PhoneNumberValidator.validateAndNormalize("+1 234 567 890"));
        assertEquals("+14155555555", PhoneNumberValidator.validateAndNormalize("+14155555555"));
    }

    @Test
    @DisplayName("Test validateAndNormalize - Invalid Input")
    void validateAndNormalize_InvalidInput() {
        assertNull(PhoneNumberValidator.validateAndNormalize(null));
        assertNull(PhoneNumberValidator.validateAndNormalize(""));
        assertNull(PhoneNumberValidator.validateAndNormalize("1234567890")); // Missing +
        assertNull(PhoneNumberValidator.validateAndNormalize("+01234567890")); // Starts with 0
    }

    @Test
    @DisplayName("Test isValidE164 - Edge Cases")
    void isValidE164_EdgeCases() {
        // Minimum length: + followed by 2 digits (first digit 1-9, then 1 more digit)
        // Pattern: ^\+[1-9]\d{1,14}$ means: +[1-9] followed by 1-14 more digits
        assertTrue(PhoneNumberValidator.isValidE164("+12")); // +1 followed by 1 digit = 2 digits total
        
        // Maximum length: + followed by 15 digits (first digit 1-9, then 14 more digits)
        assertTrue(PhoneNumberValidator.isValidE164("+123456789012345"));
        
        // 16 digits (too long)
        assertFalse(PhoneNumberValidator.isValidE164("+1234567890123456"));
        
        // Country code starting with 0 (invalid)
        assertFalse(PhoneNumberValidator.isValidE164("+01234567890"));
        
        // Single digit after + (invalid - needs at least 2 digits)
        assertFalse(PhoneNumberValidator.isValidE164("+1"));
    }

    @Test
    @DisplayName("Test normalizeE164 - Multiple Spaces")
    void normalizeE164_MultipleSpaces() {
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1   234   567   890"));
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+ 1 2 3 4 5 6 7 8 9 0"));
    }

    @Test
    @DisplayName("Test isValidE164 - Minimum valid length (2 digits)")
    void isValidE164_MinimumValidLength() {
        assertTrue(PhoneNumberValidator.isValidE164("+12"));
        assertTrue(PhoneNumberValidator.isValidE164("+99"));
    }

    @Test
    @DisplayName("Test isValidE164 - Maximum valid length (15 digits)")
    void isValidE164_MaximumValidLength() {
        assertTrue(PhoneNumberValidator.isValidE164("+123456789012345"));
        assertFalse(PhoneNumberValidator.isValidE164("+1234567890123456")); // 16 digits
    }

    @Test
    @DisplayName("Test isValidE164 - Various country codes")
    void isValidE164_VariousCountryCodes() {
        // E.164 requires at least 2 digits total (+[1-9] followed by 1-14 more digits)
        assertFalse(PhoneNumberValidator.isValidE164("+1")); // US - too short, needs at least 2 digits total
        assertTrue(PhoneNumberValidator.isValidE164("+12")); // US - minimum valid length
        assertTrue(PhoneNumberValidator.isValidE164("+44")); // UK
        assertTrue(PhoneNumberValidator.isValidE164("+86")); // China
        assertTrue(PhoneNumberValidator.isValidE164("+91")); // India
        assertTrue(PhoneNumberValidator.isValidE164("+33")); // France
    }

    @Test
    @DisplayName("Test isValidE164 - Invalid patterns")
    void isValidE164_InvalidPatterns() {
        assertFalse(PhoneNumberValidator.isValidE164("++1234567890")); // Double plus
        assertFalse(PhoneNumberValidator.isValidE164("1234567890+")); // Plus at end
        // Note: "+ 1234567890" is normalized to "+1234567890" which is valid, so this test is removed
        assertFalse(PhoneNumberValidator.isValidE164("+1-234-567-890")); // Dashes
        assertFalse(PhoneNumberValidator.isValidE164("+(123) 456-7890")); // Parentheses
        assertFalse(PhoneNumberValidator.isValidE164("+1.234.567.890")); // Dots
        assertFalse(PhoneNumberValidator.isValidE164("+1/234/567/890")); // Slashes
    }

    @Test
    @DisplayName("Test normalizeE164 - With tabs and newlines")
    void normalizeE164_WithTabsAndNewlines() {
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1\t234\n567\r890"));
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1\n\t234\r\n567\t890"));
    }

    @Test
    @DisplayName("Test validateAndNormalize - Edge cases")
    void validateAndNormalize_EdgeCases() {
        // Valid cases
        assertEquals("+1234567890", PhoneNumberValidator.validateAndNormalize("+1 234 567 890"));
        assertEquals("+12", PhoneNumberValidator.validateAndNormalize("+12"));
        
        // Invalid cases
        assertNull(PhoneNumberValidator.validateAndNormalize("1234567890")); // Missing +
        assertNull(PhoneNumberValidator.validateAndNormalize("+01234567890")); // Starts with 0
        assertNull(PhoneNumberValidator.validateAndNormalize("+1")); // Too short (only 1 digit after +)
        assertNull(PhoneNumberValidator.validateAndNormalize("+1234567890123456")); // Too long
    }

    @Test
    @DisplayName("Test isValidE164 - With various whitespace")
    void isValidE164_WithVariousWhitespace() {
        assertTrue(PhoneNumberValidator.isValidE164("+1 2 3 4 5 6 7 8 9 0"));
        assertTrue(PhoneNumberValidator.isValidE164("  +1234567890  "));
        assertTrue(PhoneNumberValidator.isValidE164("\t+1234567890\n"));
        assertTrue(PhoneNumberValidator.isValidE164("+1234567890\r\n"));
    }

    @Test
    @DisplayName("Test normalizeE164 - Already normalized")
    void normalizeE164_AlreadyNormalized() {
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1234567890"));
        assertEquals("+442071234567", PhoneNumberValidator.normalizeE164("+442071234567"));
    }

    @Test
    @DisplayName("Test isValidE164 - Country codes with different lengths")
    void isValidE164_CountryCodesDifferentLengths() {
        // Single digit country code (1-9)
        assertTrue(PhoneNumberValidator.isValidE164("+1234567890")); // US
        assertTrue(PhoneNumberValidator.isValidE164("+2123456789")); // Morocco
        
        // Two digit country codes
        assertTrue(PhoneNumberValidator.isValidE164("+44123456789")); // UK
        assertTrue(PhoneNumberValidator.isValidE164("+33123456789")); // France
        
        // Three digit country codes
        assertTrue(PhoneNumberValidator.isValidE164("+12421234567")); // Bahamas
        assertTrue(PhoneNumberValidator.isValidE164("+12461234567")); // Barbados
    }

    @Test
    @DisplayName("Test isValidE164 - Invalid single digit")
    void isValidE164_InvalidSingleDigit() {
        assertFalse(PhoneNumberValidator.isValidE164("+1")); // Only 1 digit total
        assertFalse(PhoneNumberValidator.isValidE164("+2")); // Only 1 digit total
        assertFalse(PhoneNumberValidator.isValidE164("+9")); // Only 1 digit total
    }

    @Test
    @DisplayName("Test isValidE164 - Invalid characters")
    void isValidE164_InvalidCharacters() {
        assertFalse(PhoneNumberValidator.isValidE164("+1a234567890")); // Contains letter
        assertFalse(PhoneNumberValidator.isValidE164("+1@234567890")); // Contains special char
        assertFalse(PhoneNumberValidator.isValidE164("+1#234567890")); // Contains special char
        assertFalse(PhoneNumberValidator.isValidE164("+1*234567890")); // Contains special char
    }

    @Test
    @DisplayName("Test isValidE164 - Leading zeros in country code")
    void isValidE164_LeadingZerosInCountryCode() {
        assertFalse(PhoneNumberValidator.isValidE164("+01234567890")); // Starts with 0
        assertFalse(PhoneNumberValidator.isValidE164("+001234567890")); // Starts with 00
        assertFalse(PhoneNumberValidator.isValidE164("+0001234567890")); // Starts with 000
    }

    @Test
    @DisplayName("Test normalizeE164 - Mixed whitespace characters")
    void normalizeE164_MixedWhitespaceCharacters() {
        // Note: The current implementation only removes standard whitespace (\s), not Unicode whitespace
        // Standard whitespace (spaces, tabs, newlines) are removed
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1 234 567 890")); // Standard spaces
        assertEquals("+1234567890", PhoneNumberValidator.normalizeE164("+1\t234\n567\r890")); // Tabs and newlines
        
        // Unicode whitespace characters are NOT removed by current implementation
        // Java's \s regex only matches: space, tab, newline, carriage return, form feed
        // It does NOT match Unicode whitespace like \u00A0 (non-breaking space)
        // So these characters will remain in the normalized string
        String withNonBreakingSpace = "+\u00A01234567890"; // Non-breaking space
        String result1 = PhoneNumberValidator.normalizeE164(withNonBreakingSpace);
        // The non-breaking space is preserved because \s doesn't match Unicode whitespace
        assertTrue(result1.contains("\u00A0"));
        
        // Test that standard whitespace is removed, but Unicode whitespace remains
        String mixed = "+1 2\u00A03 4 5 6 7 8 9 0";
        String result2 = PhoneNumberValidator.normalizeE164(mixed);
        // Standard spaces removed, but \u00A0 remains
        assertTrue(result2.contains("\u00A0"));
        assertFalse(result2.contains(" ")); // Standard spaces should be removed
        assertEquals("+12\u00A034567890", result2); // Expected result
    }

    @Test
    @DisplayName("Test validateAndNormalize - Spaces in middle")
    void validateAndNormalize_SpacesInMiddle() {
        assertEquals("+1234567890", PhoneNumberValidator.validateAndNormalize("+1 2 3 4 5 6 7 8 9 0"));
        assertEquals("+442071234567", PhoneNumberValidator.validateAndNormalize("+44 20 7123 4567"));
    }

    @Test
    @DisplayName("Test validateAndNormalize - Invalid after normalization")
    void validateAndNormalize_InvalidAfterNormalization() {
        assertNull(PhoneNumberValidator.validateAndNormalize("+ 1")); // Normalizes to "+1" which is invalid
        assertNull(PhoneNumberValidator.validateAndNormalize("+ 0 1234567890")); // Normalizes to "+01234567890" which is invalid
    }

    @Test
    @DisplayName("Test isValidE164 - Exactly 15 digits")
    void isValidE164_Exactly15Digits() {
        assertTrue(PhoneNumberValidator.isValidE164("+123456789012345")); // Exactly 15 digits
        assertFalse(PhoneNumberValidator.isValidE164("+1234567890123456")); // 16 digits (too long)
    }

    @Test
    @DisplayName("Test isValidE164 - Exactly 2 digits")
    void isValidE164_Exactly2Digits() {
        assertTrue(PhoneNumberValidator.isValidE164("+12")); // Exactly 2 digits (minimum)
        assertTrue(PhoneNumberValidator.isValidE164("+99")); // Exactly 2 digits
        assertFalse(PhoneNumberValidator.isValidE164("+1")); // Only 1 digit (too short)
    }

    @Test
    @DisplayName("Test normalizeE164 - Null and empty edge cases")
    void normalizeE164_NullAndEmptyEdgeCases() {
        assertNull(PhoneNumberValidator.normalizeE164(null));
        assertNull(PhoneNumberValidator.normalizeE164(""));
        assertNull(PhoneNumberValidator.normalizeE164("   "));
        assertNull(PhoneNumberValidator.normalizeE164("\t\n\r"));
    }

    @Test
    @DisplayName("Test isValidE164 - Normalization preserves validity")
    void isValidE164_NormalizationPreservesValidity() {
        // Test that normalization doesn't change validity
        String withSpaces = "+1 234 567 890";
        String normalized = PhoneNumberValidator.normalizeE164(withSpaces);
        assertTrue(PhoneNumberValidator.isValidE164(withSpaces));
        assertTrue(PhoneNumberValidator.isValidE164(normalized));
        assertEquals("+1234567890", normalized);
    }

    @Test
    @DisplayName("Test validateAndNormalize - Returns null for invalid")
    void validateAndNormalize_ReturnsNullForInvalid() {
        assertNull(PhoneNumberValidator.validateAndNormalize("invalid"));
        assertNull(PhoneNumberValidator.validateAndNormalize("+"));
        assertNull(PhoneNumberValidator.validateAndNormalize("++123"));
        assertNull(PhoneNumberValidator.validateAndNormalize("123+"));
    }

    @Test
    @DisplayName("Test isValidE164 - Very long invalid numbers")
    void isValidE164_VeryLongInvalidNumbers() {
        assertFalse(PhoneNumberValidator.isValidE164("+12345678901234567")); // 17 digits
        assertFalse(PhoneNumberValidator.isValidE164("+123456789012345678")); // 18 digits
        assertFalse(PhoneNumberValidator.isValidE164("+1234567890123456789")); // 19 digits
    }

    @Test
    @DisplayName("Test normalizeE164 - Preserves valid format")
    void normalizeE164_PreservesValidFormat() {
        String valid = "+1234567890";
        String normalized = PhoneNumberValidator.normalizeE164(valid);
        assertEquals(valid, normalized);
        assertTrue(PhoneNumberValidator.isValidE164(normalized));
    }

    @Test
    @DisplayName("Test validateAndNormalize - Complete workflow")
    void validateAndNormalize_CompleteWorkflow() {
        // Test the complete workflow: normalize then validate
        String input = "+1 234 567 890";
        String result = PhoneNumberValidator.validateAndNormalize(input);
        assertNotNull(result);
        assertEquals("+1234567890", result);
        assertTrue(PhoneNumberValidator.isValidE164(result));
    }
}


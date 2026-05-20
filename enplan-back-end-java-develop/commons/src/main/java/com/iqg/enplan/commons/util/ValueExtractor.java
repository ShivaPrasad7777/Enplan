package com.iqg.enplan.commons.util;

/**
 * Utility class for extracting values from database results.
 * Provides common methods for converting database values to Java types.
 */
public final class ValueExtractor {
    
    private ValueExtractor() {
        // Utility class - prevent instantiation
    }
    
    /**
     * Extracts string value from object, handling nulls.
     * 
     * @param value the value to extract
     * @return string representation or empty string
     */
    public static String getStringValue(Object value) {
        return value != null ? value.toString() : "";
    }
    
    /**
     * Extracts long value from object, handling various types.
     * 
     * @param value the value to extract
     * @return Long value or null
     */
    public static Long getLongValue(Object value) {
        if (value == null) return null;
        if (value instanceof Long longValue) return longValue;
        if (value instanceof Integer integer) return integer.longValue();
        try {
            return Long.parseLong(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }
    
    /**
     * Extracts boolean value from object, handling various types.
     * 
     * @param value the value to extract
     * @return Boolean value or false
     */
    public static Boolean getBooleanValue(Object value) {
        if (value == null) return false;
        if (value instanceof Boolean booleanValue) return booleanValue;
        if (value instanceof String string) return Boolean.parseBoolean(string);
        return false;
    }
}


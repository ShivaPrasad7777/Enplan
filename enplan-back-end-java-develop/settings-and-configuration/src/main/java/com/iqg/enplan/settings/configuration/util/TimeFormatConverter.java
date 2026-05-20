package com.iqg.enplan.settings.configuration.util;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

/**
 * Utility class for converting between 12-hour format (with AM/PM) and 24-hour format
 */
public class TimeFormatConverter {
    
    private TimeFormatConverter() {
        // Utility class - prevent instantiation
    }
    
    // Format for 12-hour time: "10:00:00 AM" or "02:30:00 PM"
    private static final DateTimeFormatter TWELVE_HOUR_FORMAT = 
        DateTimeFormatter.ofPattern("hh:mm:ss a");
    
    // Format for 24-hour time: "10:00:00" or "14:30:00"
    private static final DateTimeFormatter TWENTY_FOUR_HOUR_FORMAT = 
        DateTimeFormatter.ofPattern("HH:mm:ss");
    
    /**
     * Convert 12-hour format string (e.g., "10:00:00 AM") to LocalTime
     * Also supports formats like "10:00 AM" (without seconds)
     * 
     * @param time12Hour Time string in 12-hour format (e.g., "10:00:00 AM" or "10:00 AM")
     * @return LocalTime object, or null if input is null/empty
     * @throws IllegalArgumentException if format is invalid
     */
    public static LocalTime parse12HourFormat(String time12Hour) {
        if (time12Hour == null || time12Hour.trim().isEmpty()) {
            return null;
        }
        
        String trimmed = time12Hour.trim();
        
        try {
            // Check if it has seconds: "10:00:00 AM" or "9:00:00 AM"
            if (trimmed.matches("\\d{1,2}:\\d{2}:\\d{2}\\s+(AM|PM|am|pm)")) {
                // Check if hour is single digit (1-9) or double digit (10-12)
                if (trimmed.matches("\\d:\\d{2}:\\d{2}\\s+(AM|PM|am|pm)")) {
                    // Single digit hour: "9:00:00 AM"
                    DateTimeFormatter singleDigitFormat = DateTimeFormatter.ofPattern("h:mm:ss a");
                    return LocalTime.parse(trimmed, singleDigitFormat);
                } else {
                    // Double digit hour: "10:00:00 AM"
                    return LocalTime.parse(trimmed, TWELVE_HOUR_FORMAT);
                }
            }
            // Format without seconds: "10:00 AM" or "9:00 AM"
            else if (trimmed.matches("\\d{1,2}:\\d{2}\\s+(AM|PM|am|pm)")) {
                // Check if hour is single digit (1-9) or double digit (10-12)
                if (trimmed.matches("\\d:\\d{2}\\s+(AM|PM|am|pm)")) {
                    // Single digit hour: "9:00 AM"
                    DateTimeFormatter singleDigitFormat = DateTimeFormatter.ofPattern("h:mm a");
                    return LocalTime.parse(trimmed, singleDigitFormat);
                } else {
                    // Double digit hour: "10:00 AM"
                    DateTimeFormatter formatWithoutSeconds = DateTimeFormatter.ofPattern("hh:mm a");
                    return LocalTime.parse(trimmed, formatWithoutSeconds);
                }
            }
            // If it's already in 24-hour format, parse it directly
            else if (trimmed.matches("\\d{2}:\\d{2}:\\d{2}")) {
                return LocalTime.parse(trimmed, TWENTY_FOUR_HOUR_FORMAT);
            }
            else {
                throw new IllegalArgumentException(
                    "Invalid time format. Expected format: '10:00:00 AM' or '10:00 AM'. Got: " + trimmed);
            }
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException(
                "Invalid time format. Expected format: '10:00:00 AM' or '10:00 AM'. Got: " + trimmed, e);
        }
    }
    
    /**
     * Convert LocalTime to 12-hour format string (e.g., "10:00:00 AM")
     * 
     * @param localTime LocalTime object
     * @return String in 12-hour format (e.g., "10:00:00 AM"), or null if input is null
     */
    public static String formatTo12Hour(LocalTime localTime) {
        if (localTime == null) {
            return null;
        }
        return localTime.format(TWELVE_HOUR_FORMAT);
    }
}


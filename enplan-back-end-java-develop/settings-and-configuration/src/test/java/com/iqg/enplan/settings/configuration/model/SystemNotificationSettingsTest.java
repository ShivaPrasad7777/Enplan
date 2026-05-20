package com.iqg.enplan.settings.configuration.model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("SystemNotificationSettings Model Tests")
class SystemNotificationSettingsTest {

    private SystemNotificationSettings settings;

    @BeforeEach
    void setUp() {
        settings = new SystemNotificationSettings();
    }

    @Test
    @DisplayName("Should create settings with all fields")
    void testCreateSettings_WithAllFields() {
        LocalDateTime now = LocalDateTime.now();
        List<String> days = Arrays.asList("Monday", "Tuesday", "Wednesday");

        settings.setId(1L);
        settings.setFrequencyOption("Daily");
        settings.setEnablePushNotification(true);
        settings.setTimeOfDelivery(LocalTime.of(10, 0, 0));
        settings.setDaysOfDelivery(days);
        settings.setCreatedAt(now);
        settings.setUpdatedAt(now);

        assertEquals(1L, settings.getId());
        assertEquals("Daily", settings.getFrequencyOption());
        assertTrue(settings.getEnablePushNotification());
        assertEquals(LocalTime.of(10, 0, 0), settings.getTimeOfDelivery());
        assertEquals(days, settings.getDaysOfDelivery());
        assertEquals(now, settings.getCreatedAt());
        assertEquals(now, settings.getUpdatedAt());
    }

    @Test
    @DisplayName("Should create settings with no-args constructor")
    void testCreateSettings_NoArgsConstructor() {
        assertNotNull(settings);
        assertNull(settings.getId());
        assertNull(settings.getFrequencyOption());
        // enablePushNotification has a default value of false, not null
        assertFalse(settings.getEnablePushNotification());
        assertNull(settings.getTimeOfDelivery());
        assertNull(settings.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Should create settings with all-args constructor")
    void testCreateSettings_AllArgsConstructor() {
        LocalDateTime now = LocalDateTime.now();
        List<String> days = Arrays.asList("Monday", "Tuesday");

        SystemNotificationSettings newSettings = new SystemNotificationSettings(
            "Hourly", true, LocalTime.of(9, 0, 0), days
        );

        assertEquals("Hourly", newSettings.getFrequencyOption());
        assertTrue(newSettings.getEnablePushNotification());
        assertEquals(LocalTime.of(9, 0, 0), newSettings.getTimeOfDelivery());
        assertEquals(days, newSettings.getDaysOfDelivery());
        // Inherited fields are set via setters
        newSettings.setId(1L);
        newSettings.setCreatedAt(now);
        newSettings.setUpdatedAt(now);
        
        assertEquals(1L, newSettings.getId());
        assertEquals(now, newSettings.getCreatedAt());
        assertEquals(now, newSettings.getUpdatedAt());
    }

    @Test
    @DisplayName("Should set and get frequency option")
    void testFrequencyOption() {
        settings.setFrequencyOption("Weekly");
        assertEquals("Weekly", settings.getFrequencyOption());

        settings.setFrequencyOption("Monthly");
        assertEquals("Monthly", settings.getFrequencyOption());
    }

    @Test
    @DisplayName("Should set and get enable push notification")
    void testEnablePushNotification() {
        settings.setEnablePushNotification(true);
        assertTrue(settings.getEnablePushNotification());

        settings.setEnablePushNotification(false);
        assertFalse(settings.getEnablePushNotification());
    }

    @Test
    @DisplayName("Should set and get time of delivery")
    void testTimeOfDelivery() {
        LocalTime time1 = LocalTime.of(10, 30, 0);
        settings.setTimeOfDelivery(time1);
        assertEquals(time1, settings.getTimeOfDelivery());

        LocalTime time2 = LocalTime.of(14, 0, 0);
        settings.setTimeOfDelivery(time2);
        assertEquals(time2, settings.getTimeOfDelivery());

        settings.setTimeOfDelivery(null);
        assertNull(settings.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Should set and get days of delivery")
    void testDaysOfDelivery() {
        List<String> days1 = Arrays.asList("Monday", "Tuesday");
        settings.setDaysOfDelivery(days1);
        assertEquals(days1, settings.getDaysOfDelivery());

        List<String> days2 = Arrays.asList("Select All");
        settings.setDaysOfDelivery(days2);
        assertEquals(days2, settings.getDaysOfDelivery());

        List<String> days3 = Arrays.asList("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday");
        settings.setDaysOfDelivery(days3);
        assertEquals(days3, settings.getDaysOfDelivery());

        settings.setDaysOfDelivery(null);
        assertNull(settings.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Should handle onCreate callback")
    void testOnCreate() {
        assertNull(settings.getCreatedAt());
        assertNull(settings.getUpdatedAt());

        settings.onCreate();

        assertNotNull(settings.getCreatedAt());
        assertNotNull(settings.getUpdatedAt());
        assertEquals(settings.getCreatedAt(), settings.getUpdatedAt());
    }

    @Test
    @DisplayName("Should handle onUpdate callback")
    void testOnUpdate() {
        LocalDateTime initialTime = LocalDateTime.now().minusDays(1);
        settings.setCreatedAt(initialTime);
        settings.setUpdatedAt(initialTime);

        // Wait a bit to ensure different timestamps
        try {
            Thread.sleep(10);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        settings.onUpdate();

        assertEquals(initialTime, settings.getCreatedAt()); // CreatedAt should not change
        assertNotNull(settings.getUpdatedAt());
        assertTrue(settings.getUpdatedAt().isAfter(initialTime)); // UpdatedAt should be updated
    }

    @Test
    @DisplayName("Should test equals and hashCode")
    void testEqualsAndHashCode() {
        LocalDateTime now = LocalDateTime.now();
        List<String> days = Arrays.asList("Monday", "Tuesday");

        SystemNotificationSettings settings1 = new SystemNotificationSettings(
            "Daily", true, LocalTime.of(10, 0, 0), days
        );
        settings1.setId(1L);
        settings1.setCreatedAt(now);
        settings1.setUpdatedAt(now);

        SystemNotificationSettings settings2 = new SystemNotificationSettings(
            "Daily", true, LocalTime.of(10, 0, 0), days
        );
        settings2.setId(1L);
        settings2.setCreatedAt(now);
        settings2.setUpdatedAt(now);

        // Note: Lombok's @Data generates equals and hashCode based on all fields
        // These will be equal if all fields match
        assertEquals(settings1, settings2);
        assertEquals(settings1.hashCode(), settings2.hashCode());
        
        // Test inequality
        SystemNotificationSettings settings3 = new SystemNotificationSettings(
            "Daily", true, LocalTime.of(10, 0, 0), days
        );
        settings3.setId(2L);
        settings3.setCreatedAt(now);
        settings3.setUpdatedAt(now);
        assertNotEquals(settings1, settings3);
    }

    

    

    // Named static subclasses to exercise Lombok's canEqual paths without using preview features
    static class SubclassReturningFalse extends SystemNotificationSettings {
        @Override
        public boolean canEqual(Object other) {
            return false;
        }
    }

    static class SubclassReturningTrue extends SystemNotificationSettings {
        @Override
        public boolean canEqual(Object other) {
            return true;
        }
    }

    

    

    

    

    

    

    

    

    

    

    

    

    

    

    

    

    

    @Test
    @DisplayName("Should test toString")
    void testToString() {
        settings.setId(1L);
        settings.setFrequencyOption("Daily");
        settings.setEnablePushNotification(true);

        String toString = settings.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SystemNotificationSettings"));
        // Check for key fields (format may vary with @ToString(callSuper = true))
        assertTrue(toString.contains("frequencyOption") || toString.contains("Daily"));
        assertTrue(toString.contains("enablePushNotification") || toString.contains("true"));
    }
}


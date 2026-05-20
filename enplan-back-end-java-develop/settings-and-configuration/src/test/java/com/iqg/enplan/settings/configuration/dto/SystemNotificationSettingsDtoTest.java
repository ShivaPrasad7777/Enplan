package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SystemNotificationSettingsDtoTest {

    private Validator validator;
    private SystemNotificationSettingsDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new SystemNotificationSettingsDto();
        dto.setFrequencyOption("Instant");
        dto.setEnablePushNotification(true);
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null frequencyOption")
    void testNullFrequencyOption() {
        dto.setFrequencyOption(null);
        Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("frequencyOption")));
    }

    @Test
    @DisplayName("Test empty frequencyOption")
    void testEmptyFrequencyOption() {
        dto.setFrequencyOption("");
        Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null enablePushNotification")
    void testNullEnablePushNotification() {
        dto.setEnablePushNotification(null);
        Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("enablePushNotification")));
    }

    @Test
    @DisplayName("Test different frequency options")
    void testDifferentFrequencyOptions() {
        String[] frequencyOptions = {"Instant", "Hourly", "Daily", "Weekly", "Monthly"};
        for (String option : frequencyOptions) {
            dto.setFrequencyOption(option);
            Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
            assertTrue(violations.isEmpty(), "Frequency option " + option + " should be valid");
        }
    }

    @Test
    @DisplayName("Test timeOfDelivery field")
    void testTimeOfDeliveryField() {
        dto.setTimeOfDelivery("10:00:00 AM");
        assertEquals("10:00:00 AM", dto.getTimeOfDelivery());
        
        dto.setTimeOfDelivery("02:30:00 PM");
        assertEquals("02:30:00 PM", dto.getTimeOfDelivery());
        
        dto.setTimeOfDelivery(null);
        assertNull(dto.getTimeOfDelivery());
    }

    @Test
    @DisplayName("Test daysOfDelivery field")
    void testDaysOfDeliveryField() {
        List<String> days = Arrays.asList("Monday", "Tuesday", "Wednesday");
        dto.setDaysOfDelivery(days);
        assertEquals(3, dto.getDaysOfDelivery().size());
        assertTrue(dto.getDaysOfDelivery().contains("Monday"));
        
        List<String> allDays = Arrays.asList("Select All");
        dto.setDaysOfDelivery(allDays);
        assertEquals(1, dto.getDaysOfDelivery().size());
        assertTrue(dto.getDaysOfDelivery().contains("Select All"));
        
        dto.setDaysOfDelivery(null);
        assertNull(dto.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        List<String> days = Arrays.asList("Monday", "Friday");
        SystemNotificationSettingsDto newDto = new SystemNotificationSettingsDto(
            "Daily", true, "09:00:00 AM", days
        );
        
        assertEquals("Daily", newDto.getFrequencyOption());
        assertTrue(newDto.getEnablePushNotification());
        assertEquals("09:00:00 AM", newDto.getTimeOfDelivery());
        assertEquals(2, newDto.getDaysOfDelivery().size());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto3 = new SystemNotificationSettingsDto();
        dto3.setFrequencyOption("Weekly");
        dto3.setEnablePushNotification(true);

        assertEquals(dto1, dto2);
        assertNotEquals(dto1, dto3);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SystemNotificationSettingsDto"));
    }

    @Test
    @DisplayName("Test noArgsConstructor")
    void testNoArgsConstructor() {
        SystemNotificationSettingsDto newDto = new SystemNotificationSettingsDto();
        assertNull(newDto.getFrequencyOption());
        assertNull(newDto.getEnablePushNotification());
    }

    @Test
    @DisplayName("Test enablePushNotification false")
    void testEnablePushNotificationFalse() {
        dto.setEnablePushNotification(false);
        Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test blank frequencyOption (whitespace only)")
    void testBlankFrequencyOption() {
        dto.setFrequencyOption("   ");
        Set<ConstraintViolation<SystemNotificationSettingsDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("frequencyOption")));
    }

    @Test
    @DisplayName("Test allArgsConstructor with null optional fields")
    void testAllArgsConstructorWithNullOptionalFields() {
        SystemNotificationSettingsDto newDto = new SystemNotificationSettingsDto(
            "Weekly", false, null, null
        );
        
        assertEquals("Weekly", newDto.getFrequencyOption());
        assertFalse(newDto.getEnablePushNotification());
        assertNull(newDto.getTimeOfDelivery());
        assertNull(newDto.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Test allArgsConstructor with only required fields")
    void testAllArgsConstructorWithOnlyRequiredFields() {
        SystemNotificationSettingsDto newDto = new SystemNotificationSettingsDto(
            "Monthly", true, null, null
        );
        
        assertEquals("Monthly", newDto.getFrequencyOption());
        assertTrue(newDto.getEnablePushNotification());
        assertNull(newDto.getTimeOfDelivery());
        assertNull(newDto.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Test equals with null fields")
    void testEqualsWithNullFields() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption(null);
        dto1.setEnablePushNotification(null);
        dto1.setTimeOfDelivery(null);
        dto1.setDaysOfDelivery(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption(null);
        dto2.setEnablePushNotification(null);
        dto2.setTimeOfDelivery(null);
        dto2.setDaysOfDelivery(null);

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with different timeOfDelivery")
    void testEqualsWithDifferentTimeOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(Arrays.asList("Monday"));

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("11:00:00 AM");
        dto2.setDaysOfDelivery(Arrays.asList("Monday"));

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with different daysOfDelivery")
    void testEqualsWithDifferentDaysOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Weekly");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("09:00:00 AM");
        dto1.setDaysOfDelivery(Arrays.asList("Monday", "Tuesday"));

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Weekly");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("09:00:00 AM");
        dto2.setDaysOfDelivery(Arrays.asList("Wednesday", "Thursday"));

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with same timeOfDelivery and daysOfDelivery")
    void testEqualsWithSameOptionalFields() {
        List<String> days = Arrays.asList("Monday", "Friday");
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(days);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(days);

        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals reflexive property")
    void testEqualsReflexive() {
        assertEquals(dto, dto);
    }

    @Test
    @DisplayName("Test equals with null object")
    void testEqualsWithNull() {
        assertNotEquals(dto, null);
    }

    @Test
    @DisplayName("Test equals with different class")
    void testEqualsWithDifferentClass() {
        assertNotEquals(dto, "not a DTO");
    }

    @Test
    @DisplayName("Test equals with null timeOfDelivery in one object")
    void testEqualsWithNullTimeOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery(null);
        dto1.setDaysOfDelivery(Arrays.asList("Monday"));

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(Arrays.asList("Monday"));

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with null daysOfDelivery in one object")
    void testEqualsWithNullDaysOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(Arrays.asList("Monday"));

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with both null timeOfDelivery")
    void testEqualsWithBothNullTimeOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery(null);
        dto1.setDaysOfDelivery(Arrays.asList("Monday"));

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery(null);
        dto2.setDaysOfDelivery(Arrays.asList("Monday"));

        assertEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with both null daysOfDelivery")
    void testEqualsWithBothNullDaysOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(null);

        assertEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with different enablePushNotification")
    void testEqualsWithDifferentEnablePushNotification() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(false);

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test hashCode consistency")
    void testHashCodeConsistency() {
        int hashCode1 = dto.hashCode();
        int hashCode2 = dto.hashCode();
        assertEquals(hashCode1, hashCode2);
    }

    @Test
    @DisplayName("Test toString with all fields populated")
    void testToStringWithAllFields() {
        dto.setTimeOfDelivery("10:00:00 AM");
        dto.setDaysOfDelivery(Arrays.asList("Monday", "Tuesday"));
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SystemNotificationSettingsDto"));
        assertTrue(toString.contains("frequencyOption"));
        assertTrue(toString.contains("enablePushNotification"));
        assertTrue(toString.contains("timeOfDelivery"));
        assertTrue(toString.contains("daysOfDelivery"));
    }

    @Test
    @DisplayName("Test getters for all fields")
    void testGettersForAllFields() {
        List<String> days = Arrays.asList("Monday", "Tuesday");
        dto.setFrequencyOption("Daily");
        dto.setEnablePushNotification(true);
        dto.setTimeOfDelivery("10:00:00 AM");
        dto.setDaysOfDelivery(days);

        assertEquals("Daily", dto.getFrequencyOption());
        assertTrue(dto.getEnablePushNotification());
        assertEquals("10:00:00 AM", dto.getTimeOfDelivery());
        assertEquals(days, dto.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Test setters for all fields")
    void testSettersForAllFields() {
        List<String> days = Arrays.asList("Wednesday", "Thursday");
        
        dto.setFrequencyOption("Weekly");
        dto.setEnablePushNotification(false);
        dto.setTimeOfDelivery("02:30:00 PM");
        dto.setDaysOfDelivery(days);

        assertEquals("Weekly", dto.getFrequencyOption());
        assertFalse(dto.getEnablePushNotification());
        assertEquals("02:30:00 PM", dto.getTimeOfDelivery());
        assertEquals(days, dto.getDaysOfDelivery());
    }

    @Test
    @DisplayName("Test empty daysOfDelivery list")
    void testEmptyDaysOfDeliveryList() {
        List<String> emptyList = Arrays.asList();
        dto.setDaysOfDelivery(emptyList);
        assertNotNull(dto.getDaysOfDelivery());
        assertTrue(dto.getDaysOfDelivery().isEmpty());
    }

    @Test
    @DisplayName("Test allArgsConstructor with empty list")
    void testAllArgsConstructorWithEmptyList() {
        SystemNotificationSettingsDto newDto = new SystemNotificationSettingsDto(
            "Hourly", true, "12:00:00 PM", Arrays.asList()
        );
        
        assertEquals("Hourly", newDto.getFrequencyOption());
        assertTrue(newDto.getEnablePushNotification());
        assertEquals("12:00:00 PM", newDto.getTimeOfDelivery());
        assertNotNull(newDto.getDaysOfDelivery());
        assertTrue(newDto.getDaysOfDelivery().isEmpty());
    }

    @Test
    @DisplayName("Test equals with null frequencyOption in one object")
    void testEqualsWithNullFrequencyOptionInOne() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption(null);
        dto1.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with null enablePushNotification in one object")
    void testEqualsWithNullEnablePushNotificationInOne() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with different frequencyOption values")
    void testEqualsWithDifferentFrequencyOptionValues() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery(null);
        dto1.setDaysOfDelivery(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Weekly");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery(null);
        dto2.setDaysOfDelivery(null);

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals symmetric property")
    void testEqualsSymmetric() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(Arrays.asList("Monday"));

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(Arrays.asList("Monday"));

        assertEquals(dto1, dto2);
        assertEquals(dto2, dto1);
    }

    @Test
    @DisplayName("Test equals transitive property")
    void testEqualsTransitive() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto3 = new SystemNotificationSettingsDto();
        dto3.setFrequencyOption("Daily");
        dto3.setEnablePushNotification(true);

        assertEquals(dto1, dto2);
        assertEquals(dto2, dto3);
        assertEquals(dto1, dto3);
    }

    @Test
    @DisplayName("Test hashCode with all null fields")
    void testHashCodeWithAllNullFields() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption(null);
        dto1.setEnablePushNotification(null);
        dto1.setTimeOfDelivery(null);
        dto1.setDaysOfDelivery(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption(null);
        dto2.setEnablePushNotification(null);
        dto2.setTimeOfDelivery(null);
        dto2.setDaysOfDelivery(null);

        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test equals with one null and one empty list for daysOfDelivery")
    void testEqualsWithNullAndEmptyListForDaysOfDelivery() {
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(null);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(Arrays.asList());

        assertNotEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with same list reference for daysOfDelivery")
    void testEqualsWithSameListReferenceForDaysOfDelivery() {
        List<String> days = Arrays.asList("Monday", "Tuesday");
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery("10:00:00 AM");
        dto1.setDaysOfDelivery(days);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery("10:00:00 AM");
        dto2.setDaysOfDelivery(days); // Same reference

        assertEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with same string reference for timeOfDelivery")
    void testEqualsWithSameStringReferenceForTimeOfDelivery() {
        String time = "10:00:00 AM";
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption("Daily");
        dto1.setEnablePushNotification(true);
        dto1.setTimeOfDelivery(time);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption("Daily");
        dto2.setEnablePushNotification(true);
        dto2.setTimeOfDelivery(time); // Same reference

        assertEquals(dto1, dto2);
    }

    @Test
    @DisplayName("Test equals with same string reference for frequencyOption")
    void testEqualsWithSameStringReferenceForFrequencyOption() {
        String frequency = "Daily";
        SystemNotificationSettingsDto dto1 = new SystemNotificationSettingsDto();
        dto1.setFrequencyOption(frequency);
        dto1.setEnablePushNotification(true);

        SystemNotificationSettingsDto dto2 = new SystemNotificationSettingsDto();
        dto2.setFrequencyOption(frequency); // Same reference
        dto2.setEnablePushNotification(true);

        assertEquals(dto1, dto2);
    }
}

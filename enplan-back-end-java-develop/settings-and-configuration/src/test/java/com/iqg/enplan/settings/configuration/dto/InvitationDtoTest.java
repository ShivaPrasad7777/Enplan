package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class InvitationDtoTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setupValidator() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void closeValidator() {
        if (validatorFactory != null) {
            validatorFactory.close();
        }
    }

    @Test
    void gettersAndSetters_workAsExpected() {
        InvitationDto dto = new InvitationDto();
        dto.setSubject("Test Subject");
        dto.setBody("Test Body");

        assertEquals("Test Subject", dto.getSubject());
        assertEquals("Test Body", dto.getBody());
    }

    @Test
    void equalsHashCode_andToString_behaveConsistently() {
        InvitationDto a = new InvitationDto();
        a.setSubject("S");
        a.setBody("B");

        InvitationDto b = new InvitationDto();
        b.setSubject("S");
        b.setBody("B");

        InvitationDto c = new InvitationDto();
        c.setSubject("Different");
        c.setBody("B");

        // equals for same values
        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());

        // not equal for different values
        assertNotEquals(a, c);

        // equals against null and different type
        assertNotEquals(a, null);
        assertNotEquals(a, "some string");

        // toString contains the important fields
        String s = a.toString();
        assertTrue(s.contains("S"));
        assertTrue(s.contains("B"));
    }

    @Test
    void validation_failsForNulls() {
        InvitationDto dto = new InvitationDto();
        dto.setSubject(null);
        dto.setBody(null);

        Set<ConstraintViolation<InvitationDto>> violations = validator.validate(dto);
        // Expect two violations: subject and body
        assertEquals(2, violations.size());

        boolean foundSubject = violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("subject") && v.getMessage().contains("subject must not be blank"));
        boolean foundBody = violations.stream()
                .anyMatch(v -> v.getPropertyPath().toString().equals("body") && v.getMessage().contains("body must not be blank"));

        assertTrue(foundSubject, "Subject @NotBlank violation expected");
        assertTrue(foundBody, "Body @NotBlank violation expected");
    }

    @Test
    void validation_failsForEmptyAndWhitespace() {
        InvitationDto dtoEmpty = new InvitationDto();
        dtoEmpty.setSubject("");
        dtoEmpty.setBody("");

        Set<ConstraintViolation<InvitationDto>> v1 = validator.validate(dtoEmpty);
        assertEquals(2, v1.size());

        InvitationDto dtoWhitespace = new InvitationDto();
        dtoWhitespace.setSubject("   ");
        dtoWhitespace.setBody("\t\n");

        Set<ConstraintViolation<InvitationDto>> v2 = validator.validate(dtoWhitespace);
        assertEquals(2, v2.size());
    }

    @Test
    void validation_passesForNonBlankValues() {
        InvitationDto dto = new InvitationDto();
        dto.setSubject(" Hello ");
        dto.setBody("Body");

        Set<ConstraintViolation<InvitationDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }
}

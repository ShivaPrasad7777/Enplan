package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;

import java.util.Set;
import java.util.function.Consumer;

import static org.junit.jupiter.api.Assertions.*;

class TwilioCredentialsDtoTest {
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        TwilioCredentialsDto empty = new TwilioCredentialsDto();
        assertNull(empty.getAccountSid());
        assertNull(empty.getAuthToken());
        assertNull(empty.getPhoneNumber());

        TwilioCredentialsDto full = new TwilioCredentialsDto("sid", "token", "+123");
        assertEquals("sid", full.getAccountSid());
        assertEquals("token", full.getAuthToken());
        assertEquals("+123", full.getPhoneNumber());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        TwilioCredentialsDto dto1 = new TwilioCredentialsDto("a", "b", "c");
        TwilioCredentialsDto dto2 = new TwilioCredentialsDto("a", "b", "c");
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertTrue(dto1.toString().contains("a"));
    }

    private Validator validator;
    private TwilioCredentialsDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new TwilioCredentialsDto();
        dto.setAccountSid("AC1234567890");
        dto.setAuthToken("token123");
        dto.setPhoneNumber("+1234567890");
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<TwilioCredentialsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        assertEquals("AC1234567890", dto.getAccountSid());
        assertEquals("token123", dto.getAuthToken());
        assertEquals("+1234567890", dto.getPhoneNumber());
    }

    @Test
    @DisplayName("Exhaustive equals/hashCode variants")
    void testEqualsHashCodeVariants() {
        TwilioCredentialsDto base = new TwilioCredentialsDto("sid", "auth", "+123");
        TwilioCredentialsDto same = new TwilioCredentialsDto("sid", "auth", "+123");
        assertEquals(base, same);
        assertEquals(base.hashCode(), same.hashCode());

        // accountSid variations
        TwilioCredentialsDto a = copy(base, d -> d.setAccountSid(null));
        TwilioCredentialsDto b = copy(base, d -> d.setAccountSid("sid"));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
        a.hashCode();
        b.hashCode();

        b = copy(base, d -> d.setAccountSid("other"));
        assertNotEquals(base, b);

        // authToken variations
        a = copy(base, d -> d.setAuthToken(null));
        b = copy(base, d -> d.setAuthToken("auth"));
        assertNotEquals(a, b);
        b = copy(base, d -> d.setAuthToken("otherAuth"));
        assertNotEquals(base, b);

        // phoneNumber variations
        a = copy(base, d -> d.setPhoneNumber(null));
        b = copy(base, d -> d.setPhoneNumber("+123"));
        assertNotEquals(a, b);
        b = copy(base, d -> d.setPhoneNumber("+999"));
        assertNotEquals(base, b);

        // self equality
        assertEquals(base, base);

        // hashCode all nulls
        TwilioCredentialsDto allNull = new TwilioCredentialsDto(null, null, null);
        int h = allNull.hashCode();
        assertEquals(allNull, new TwilioCredentialsDto(null, null, null));
        assertEquals(h, new TwilioCredentialsDto(null, null, null).hashCode());
    }

    @Test
    @DisplayName("Equals against null and different type")
    void testEqualsNullAndDifferentType() {
        TwilioCredentialsDto base = new TwilioCredentialsDto("sid", "auth", "+123");
        assertNotEquals(base, null);
        assertNotEquals(base, "some string");
    }

    @Test
    @DisplayName("Equals edge cases: subclass canEqual and direction checks")
    void testEqualsEdgeCases() {
        TwilioCredentialsDto base = new TwilioCredentialsDto("sid", "auth", "+123");

        // subclass that returns false for canEqual
        class Sub extends TwilioCredentialsDto {
            Sub(String s, String a, String p) { super(s, a, p); }
            @Override
            protected boolean canEqual(Object other) { return false; }
        }

        TwilioCredentialsDto sub = new Sub("sid", "auth", "+123");
        assertNotEquals(base, sub);

        // explicit direction checks
        TwilioCredentialsDto a = copy(base, d -> d.setAccountSid("sid"));
        TwilioCredentialsDto b = copy(base, d -> d.setAccountSid(null));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
    }

    private TwilioCredentialsDto copy(TwilioCredentialsDto src, Consumer<TwilioCredentialsDto> modifier) {
        TwilioCredentialsDto c = new TwilioCredentialsDto(src.getAccountSid(), src.getAuthToken(), src.getPhoneNumber());
        modifier.accept(c);
        return c;
    }
}


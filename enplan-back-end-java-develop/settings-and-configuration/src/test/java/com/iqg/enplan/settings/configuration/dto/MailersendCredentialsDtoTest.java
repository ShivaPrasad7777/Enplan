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

class MailersendCredentialsDtoTest {
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        MailersendCredentialsDto empty = new MailersendCredentialsDto();
        assertNull(empty.getApiToken());
        assertNull(empty.getFromEmail());
        assertNull(empty.getTestEmail());

        MailersendCredentialsDto full = new MailersendCredentialsDto("token", "from@domain.com", "test@domain.com");
        assertEquals("token", full.getApiToken());
        assertEquals("from@domain.com", full.getFromEmail());
        assertEquals("test@domain.com", full.getTestEmail());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        MailersendCredentialsDto dto1 = new MailersendCredentialsDto("a", "b", "c");
        MailersendCredentialsDto dto2 = new MailersendCredentialsDto("a", "b", "c");
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertTrue(dto1.toString().contains("a"));
    }

    private Validator validator;
    private MailersendCredentialsDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new MailersendCredentialsDto();
        dto.setApiToken("mlsn.test123456789");
        dto.setFromEmail("test@example.com");
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<MailersendCredentialsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        assertEquals("mlsn.test123456789", dto.getApiToken());
        assertEquals("test@example.com", dto.getFromEmail());
        assertNull(dto.getTestEmail()); // Optional field
    }

    @Test
    @DisplayName("Exhaustive equals/hashCode variants")
    void testEqualsHashCodeVariants() {
        MailersendCredentialsDto base = new MailersendCredentialsDto("t", "f@d.com", "tt@d.com");
        MailersendCredentialsDto same = new MailersendCredentialsDto("t", "f@d.com", "tt@d.com");
        assertEquals(base, same);
        assertEquals(base.hashCode(), same.hashCode());

        // apiToken variations
        MailersendCredentialsDto a = copy(base, d -> d.setApiToken(null));
        MailersendCredentialsDto b = copy(base, d -> d.setApiToken("t"));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
        a.hashCode();
        b.hashCode();

        b = copy(base, d -> d.setApiToken("other"));
        assertNotEquals(base, b);

        // fromEmail variations
        a = copy(base, d -> d.setFromEmail(null));
        b = copy(base, d -> d.setFromEmail("f@d.com"));
        assertNotEquals(a, b);
        b = copy(base, d -> d.setFromEmail("other@d.com"));
        assertNotEquals(base, b);

        // testEmail variations
        a = copy(base, d -> d.setTestEmail(null));
        b = copy(base, d -> d.setTestEmail("tt@d.com"));
        assertNotEquals(a, b);
        b = copy(base, d -> d.setTestEmail("other@test.com"));
        assertNotEquals(base, b);

        // self equality
        assertEquals(base, base);

        // subclass canEqual false
        class Sub extends MailersendCredentialsDto {
            Sub(String t, String f, String tt) { super(t, f, tt); }
            @Override
            protected boolean canEqual(Object other) { return false; }
        }
        MailersendCredentialsDto sub = new Sub("t", "f@d.com", "tt@d.com");
        assertNotEquals(base, sub);

        // hashCode all nulls
        MailersendCredentialsDto allNull = new MailersendCredentialsDto(null, null, null);
        int h = allNull.hashCode();
        assertEquals(allNull, new MailersendCredentialsDto(null, null, null));
        assertEquals(h, new MailersendCredentialsDto(null, null, null).hashCode());
    }

    private MailersendCredentialsDto copy(MailersendCredentialsDto src, Consumer<MailersendCredentialsDto> modifier) {
        MailersendCredentialsDto c = new MailersendCredentialsDto(src.getApiToken(), src.getFromEmail(), src.getTestEmail());
        modifier.accept(c);
        return c;
    }

    @Test
    @DisplayName("Equals against null and other type + symmetric both-null testEmail")
    void testEqualsNullAndOtherTypeAndSymmetric() {
        MailersendCredentialsDto base = new MailersendCredentialsDto("t", "f@d.com", null);
        assertNotEquals(base, null);
        assertNotEquals(base, "some string");

        MailersendCredentialsDto a = copy(base, d -> d.setTestEmail(null));
        MailersendCredentialsDto b = copy(base, d -> d.setTestEmail(null));
        assertEquals(a, b);
        assertEquals(b, a);
    }
}


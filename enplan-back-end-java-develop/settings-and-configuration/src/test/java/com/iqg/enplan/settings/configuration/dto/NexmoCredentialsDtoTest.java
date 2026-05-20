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

class NexmoCredentialsDtoTest {
    @Test
    @DisplayName("Test all constructors")
    void testConstructors() {
        NexmoCredentialsDto empty = new NexmoCredentialsDto();
        assertNull(empty.getApiKey());
        assertNull(empty.getApiSecret());
        assertNull(empty.getBrandName());

        NexmoCredentialsDto full = new NexmoCredentialsDto("key", "secret", "brand");
        assertEquals("key", full.getApiKey());
        assertEquals("secret", full.getApiSecret());
        assertEquals("brand", full.getBrandName());
    }

    @Test
    @DisplayName("Test equals, hashCode, toString")
    void testEqualsHashCodeToString() {
        NexmoCredentialsDto dto1 = new NexmoCredentialsDto("a", "b", "c");
        NexmoCredentialsDto dto2 = new NexmoCredentialsDto("a", "b", "c");
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertTrue(dto1.toString().contains("a"));
    }

    private Validator validator;
    private NexmoCredentialsDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new NexmoCredentialsDto();
        dto.setApiKey("key123");
        dto.setApiSecret("secret123");
        dto.setBrandName("TestBrand");
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<NexmoCredentialsDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test getters and setters")
    void testGettersAndSetters() {
        assertEquals("key123", dto.getApiKey());
        assertEquals("secret123", dto.getApiSecret());
        assertEquals("TestBrand", dto.getBrandName());
    }

    @Test
    @DisplayName("Exhaustive equals/hashCode variants")
    void testEqualsHashCodeVariants() {
        NexmoCredentialsDto base = new NexmoCredentialsDto("k", "s", "b");
        NexmoCredentialsDto same = new NexmoCredentialsDto("k", "s", "b");
        assertEquals(base, same);
        assertEquals(base.hashCode(), same.hashCode());

        // apiKey variations
        NexmoCredentialsDto a = copy(base, d -> d.setApiKey(null));
        NexmoCredentialsDto b = copy(base, d -> d.setApiKey("k"));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
        a.hashCode();
        b.hashCode();

        b = copy(base, d -> d.setApiKey("other"));
        assertNotEquals(base, b);
        b.hashCode();

        a = copy(base, d -> d.setApiKey(null));
        b = copy(base, d -> d.setApiKey(null));
        assertEquals(a, b);
        a.hashCode();
        b.hashCode();

        // apiSecret variations
        a = copy(base, d -> d.setApiSecret(null));
        b = copy(base, d -> d.setApiSecret("s"));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
        a.hashCode();
        b.hashCode();

        b = copy(base, d -> d.setApiSecret("otherSecret"));
        assertNotEquals(base, b);
        b.hashCode();

        a = copy(base, d -> d.setApiSecret(null));
        b = copy(base, d -> d.setApiSecret(null));
        assertEquals(a, b);
        a.hashCode();
        b.hashCode();

        // brandName variations
        a = copy(base, d -> d.setBrandName(null));
        b = copy(base, d -> d.setBrandName("b"));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
        a.hashCode();
        b.hashCode();

        b = copy(base, d -> d.setBrandName("OtherBrand"));
        assertNotEquals(base, b);
        b.hashCode();

        a = copy(base, d -> d.setBrandName(null));
        b = copy(base, d -> d.setBrandName(null));
        assertEquals(a, b);
        a.hashCode();
        b.hashCode();

        // negative and cross checks
        assertNotEquals(base, null);
        assertNotEquals(base, "some string");
    }

    @Test
    @DisplayName("hashCode handles all-null fields")
    void testHashCodeAllNulls() {
        NexmoCredentialsDto n = new NexmoCredentialsDto(null, null, null);
        // should not throw and should be equal to another all-null instance
        int h = n.hashCode();
        assertEquals(new NexmoCredentialsDto(null, null, null), n);
        assertEquals(h, new NexmoCredentialsDto(null, null, null).hashCode());
    }

    private NexmoCredentialsDto copy(NexmoCredentialsDto src, Consumer<NexmoCredentialsDto> modifier) {
        NexmoCredentialsDto c = new NexmoCredentialsDto(src.getApiKey(), src.getApiSecret(), src.getBrandName());
        modifier.accept(c);
        return c;
    }

    @Test
    @DisplayName("Equals edge cases: self, subclass canEqual, direction checks")
    void testEqualsEdgeCases() {
        NexmoCredentialsDto base = new NexmoCredentialsDto("k", "s", "b");

        // self equality (o == this)
        assertEquals(base, base);

        // subclass that returns false for canEqual
        class Sub extends NexmoCredentialsDto {
            Sub(String k, String s, String b) { super(k, s, b); }
            @Override
            protected boolean canEqual(Object other) { return false; }
        }

        NexmoCredentialsDto sub = new Sub("k", "s", "b");
        assertNotEquals(base, sub);

        // explicit direction checks: this non-null, other null and vice versa
        // apiKey: this non-null, other null
        NexmoCredentialsDto a = copy(base, d -> d.setApiKey("k"));
        NexmoCredentialsDto b = copy(base, d -> d.setApiKey(null));
        assertNotEquals(a, b);
        assertNotEquals(b, a);

        // apiSecret: this non-null, other null
        a = copy(base, d -> d.setApiSecret("s"));
        b = copy(base, d -> d.setApiSecret(null));
        assertNotEquals(a, b);
        assertNotEquals(b, a);

        // brandName: this non-null, other null
        a = copy(base, d -> d.setBrandName("b"));
        b = copy(base, d -> d.setBrandName(null));
        assertNotEquals(a, b);
        assertNotEquals(b, a);
    }
}


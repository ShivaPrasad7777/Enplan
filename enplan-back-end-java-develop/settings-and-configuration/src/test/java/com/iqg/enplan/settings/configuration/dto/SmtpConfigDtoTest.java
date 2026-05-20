package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class SmtpConfigDtoTest {

    private Validator validator;
    private SmtpConfigDto dto;

    @BeforeEach
    void setUp() {
        ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
        
        dto = new SmtpConfigDto();
        dto.setProvider("Gmail");
        dto.setSmtpServer("smtp.gmail.com");
        dto.setPort(587);
        dto.setEncryption("STARTTLS");
        dto.setUsername("user@example.com");
        dto.setPassword("password123");
        dto.setFromEmail("sender@example.com");
    }

    @Test
    @DisplayName("Test valid DTO")
    void testValidDto() {
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null provider")
    void testNullProvider() {
        dto.setProvider(null);
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
        assertTrue(violations.stream()
            .anyMatch(v -> v.getPropertyPath().toString().equals("provider")));
    }

    @Test
    @DisplayName("Test invalid provider pattern")
    void testInvalidProviderPattern() {
        dto.setProvider("InvalidProvider");
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid providers")
    void testValidProviders() {
        dto.setProvider("Gmail");
        Set<ConstraintViolation<SmtpConfigDto>> violations1 = validator.validate(dto);
        assertTrue(violations1.isEmpty());

        dto.setProvider("Outlook");
        Set<ConstraintViolation<SmtpConfigDto>> violations2 = validator.validate(dto);
        assertTrue(violations2.isEmpty());
    }

    @Test
    @DisplayName("Test null smtpServer")
    void testNullSmtpServer() {
        dto.setSmtpServer(null);
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test null port")
    void testNullPort() {
        dto.setPort(null);
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test invalid port - too low")
    void testInvalidPortTooLow() {
        dto.setPort(0);
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test invalid port - too high")
    void testInvalidPortTooHigh() {
        dto.setPort(65536);
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid port range")
    void testValidPortRange() {
        dto.setPort(1);
        Set<ConstraintViolation<SmtpConfigDto>> violations1 = validator.validate(dto);
        assertTrue(violations1.isEmpty());

        dto.setPort(65535);
        Set<ConstraintViolation<SmtpConfigDto>> violations2 = validator.validate(dto);
        assertTrue(violations2.isEmpty());
    }

    @Test
    @DisplayName("Test invalid encryption pattern")
    void testInvalidEncryptionPattern() {
        dto.setEncryption("InvalidEncryption");
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid encryption values")
    void testValidEncryptionValues() {
        dto.setEncryption("None");
        Set<ConstraintViolation<SmtpConfigDto>> violations1 = validator.validate(dto);
        assertTrue(violations1.isEmpty());

        dto.setEncryption("SSL/TLS");
        Set<ConstraintViolation<SmtpConfigDto>> violations2 = validator.validate(dto);
        assertTrue(violations2.isEmpty());

        dto.setEncryption("STARTTLS");
        Set<ConstraintViolation<SmtpConfigDto>> violations3 = validator.validate(dto);
        assertTrue(violations3.isEmpty());
    }

    @Test
    @DisplayName("Test invalid email format")
    void testInvalidEmailFormat() {
        dto.setFromEmail("invalid-email");
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertFalse(violations.isEmpty());
    }

    @Test
    @DisplayName("Test valid email format")
    void testValidEmailFormat() {
        dto.setFromEmail("valid@example.com");
        Set<ConstraintViolation<SmtpConfigDto>> violations = validator.validate(dto);
        assertTrue(violations.isEmpty());
    }

    @Test
    @DisplayName("Test allArgsConstructor")
    void testAllArgsConstructor() {
        SmtpConfigDto newDto = new SmtpConfigDto(
            "Outlook", "smtp.outlook.com", 465, "SSL/TLS",
            "user@outlook.com", "pass123", "sender@outlook.com"
        );
        
        assertEquals("Outlook", newDto.getProvider());
        assertEquals("smtp.outlook.com", newDto.getSmtpServer());
        assertEquals(465, newDto.getPort());
        assertEquals("SSL/TLS", newDto.getEncryption());
        assertEquals("user@outlook.com", newDto.getUsername());
        assertEquals("pass123", newDto.getPassword());
        assertEquals("sender@outlook.com", newDto.getFromEmail());
    }

    @Test
    @DisplayName("Test equals and hashCode")
    void testEqualsAndHashCode() {
        SmtpConfigDto dto1 = new SmtpConfigDto();
        dto1.setProvider("Gmail");
        dto1.setSmtpServer("smtp.gmail.com");

        SmtpConfigDto dto2 = new SmtpConfigDto();
        dto2.setProvider("Gmail");
        dto2.setSmtpServer("smtp.gmail.com");

        SmtpConfigDto dto3 = new SmtpConfigDto();
        dto3.setProvider("Outlook");
        dto3.setSmtpServer("smtp.gmail.com");

        assertEquals(dto1, dto2);
        assertNotEquals(dto1, dto3);
        assertEquals(dto1.hashCode(), dto2.hashCode());
    }

    @Test
    @DisplayName("Test toString")
    void testToString() {
        String toString = dto.toString();
        assertNotNull(toString);
        assertTrue(toString.contains("SmtpConfigDto"));
    }

    @Test
    @DisplayName("Test getters and setters for all fields")
    void testGettersAndSettersAllFields() {
        SmtpConfigDto newDto = new SmtpConfigDto();
        newDto.setProvider("Gmail");
        newDto.setSmtpServer("smtp.gmail.com");
        newDto.setPort(587);
        newDto.setEncryption("STARTTLS");
        newDto.setUsername("user@example.com");
        newDto.setPassword("password123");
        newDto.setFromEmail("sender@example.com");

        assertEquals("Gmail", newDto.getProvider());
        assertEquals("smtp.gmail.com", newDto.getSmtpServer());
        assertEquals(587, newDto.getPort());
        assertEquals("STARTTLS", newDto.getEncryption());
        assertEquals("user@example.com", newDto.getUsername());
        assertEquals("password123", newDto.getPassword());
        assertEquals("sender@example.com", newDto.getFromEmail());
    }

    @Test
    @DisplayName("Test equals and hashCode with all fields set")
    void testEqualsAndHashCodeAllFields() {
        SmtpConfigDto a = new SmtpConfigDto(
            "Gmail", "smtp.gmail.com", 587, "STARTTLS",
            "user@example.com", "password123", "sender@example.com"
        );

        SmtpConfigDto b = new SmtpConfigDto(
            "Gmail", "smtp.gmail.com", 587, "STARTTLS",
            "user@example.com", "password123", "sender@example.com"
        );

        SmtpConfigDto c = new SmtpConfigDto(
            "Gmail", "smtp.gmail.com", 587, "STARTTLS",
            "user@example.com", "differentPass", "sender@example.com"
        );

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());
        assertNotEquals(a, c);
    }

    @Test
    @DisplayName("Test toString contains field values")
    void testToStringContainsFieldValues() {
        SmtpConfigDto t = new SmtpConfigDto(
            "Outlook", "smtp.outlook.com", 465, "SSL/TLS",
            "user@outlook.com", "pass123", "sender@outlook.com"
        );
        String s = t.toString();
        assertTrue(s.contains("Outlook"));
        assertTrue(s.contains("smtp.outlook.com"));
        assertTrue(s.contains("465"));
        assertTrue(s.contains("SSL/TLS"));
        assertTrue(s.contains("user@outlook.com"));
        assertTrue(s.contains("pass123"));
        assertTrue(s.contains("sender@outlook.com"));
    }

    @Test
    @DisplayName("Test equals self, null and different type")
    void testEqualsSelfNullDifferentType() {
        SmtpConfigDto a = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertTrue(a.equals(a));
        assertFalse(a.equals(null));
        assertFalse(a.equals("some string"));
    }

    @Test
    @DisplayName("Test equals with null-field variations")
    void testEqualsNullFieldVariations() {
        SmtpConfigDto full = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        SmtpConfigDto same = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertEquals(full, same);

        // provider null
        SmtpConfigDto other = new SmtpConfigDto(null, "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setProvider(null);
        full.setProvider(null);
        assertEquals(full, other);

        // smtpServer null
        full = new SmtpConfigDto("Gmail", null, 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        other = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setSmtpServer(null);
        assertEquals(full, other);

        // port null
        full = new SmtpConfigDto("Gmail", "smtp.gmail.com", null, "STARTTLS", "u@e.com", "p", "f@e.com");
        other = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setPort(null);
        assertEquals(full, other);

        // encryption null
        full = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, null, "u@e.com", "p", "f@e.com");
        other = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setEncryption(null);
        assertEquals(full, other);

        // username null
        full = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", null, "p", "f@e.com");
        other = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setUsername(null);
        assertEquals(full, other);

        // password null
        full = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", null, "f@e.com");
        other = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setPassword(null);
        assertEquals(full, other);

        // fromEmail null
        full = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", null);
        other = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(full, other);
        other.setFromEmail(null);
        assertEquals(full, other);
    }

    @Test
    @DisplayName("Test equals with subclass that returns false for canEqual")
    void testEqualsWithSubclassCanEqualFalse() {
        class NotEqualSmtp extends SmtpConfigDto {
            public NotEqualSmtp(String provider, String smtpServer, Integer port, String encryption, String username, String password, String fromEmail) {
                super(provider, smtpServer, port, encryption, username, password, fromEmail);
            }

            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        }

        SmtpConfigDto base = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        SmtpConfigDto sub = new NotEqualSmtp("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertFalse(base.equals(sub));
    }

    @Test
    @DisplayName("Test hashCode consistency with null fields")
    void testHashCodeWithNullFields() {
        SmtpConfigDto a = new SmtpConfigDto(null, null, null, null, null, null, null);
        SmtpConfigDto b = new SmtpConfigDto(null, null, null, null, null, null, null);
        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());
    }

    @Test
    @DisplayName("Test not equals when individual non-null fields differ")
    void testNotEqualsWhenFieldsDiffer() {
        SmtpConfigDto base = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");

        SmtpConfigDto diffProvider = new SmtpConfigDto("Outlook", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(base, diffProvider);

        SmtpConfigDto diffSmtp = new SmtpConfigDto("Gmail", "smtp.other.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(base, diffSmtp);

        SmtpConfigDto diffPort = new SmtpConfigDto("Gmail", "smtp.gmail.com", 465, "STARTTLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(base, diffPort);

        SmtpConfigDto diffEnc = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "SSL/TLS", "u@e.com", "p", "f@e.com");
        assertNotEquals(base, diffEnc);

        SmtpConfigDto diffUser = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "other@e.com", "p", "f@e.com");
        assertNotEquals(base, diffUser);

        SmtpConfigDto diffPass = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "other", "f@e.com");
        assertNotEquals(base, diffPass);

        SmtpConfigDto diffFrom = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "other@e.com");
        assertNotEquals(base, diffFrom);
    }

    @Test
    @DisplayName("Exhaustive equals symmetry and null-direction checks")
    void testEqualsSymmetryAndNullsExhaustive() {
        SmtpConfigDto baseline = new SmtpConfigDto("Gmail", "smtp.gmail.com", 587, "STARTTLS", "u@e.com", "p", "f@e.com");

        // fields and sample alternate values
        Object[][] fields = new Object[][]{
            {"provider", "Outlook"},
            {"smtpServer", "smtp.other.com"},
            {"port", 465},
            {"encryption", "SSL/TLS"},
            {"username", "other@e.com"},
            {"password", "otherpass"},
            {"fromEmail", "other@e.com"}
        };

        for (Object[] f : fields) {
            String name = (String) f[0];
            Object alt = f[1];

            SmtpConfigDto a = new SmtpConfigDto(baseline.getProvider(), baseline.getSmtpServer(), baseline.getPort(), baseline.getEncryption(), baseline.getUsername(), baseline.getPassword(), baseline.getFromEmail());
            SmtpConfigDto b = new SmtpConfigDto(baseline.getProvider(), baseline.getSmtpServer(), baseline.getPort(), baseline.getEncryption(), baseline.getUsername(), baseline.getPassword(), baseline.getFromEmail());

            // set field on b to null, leaving a unchanged -> both directions should be unequal
            switch (name) {
                case "provider": b.setProvider(null); break;
                case "smtpServer": b.setSmtpServer(null); break;
                case "port": b.setPort(null); break;
                case "encryption": b.setEncryption(null); break;
                case "username": b.setUsername(null); break;
                case "password": b.setPassword(null); break;
                case "fromEmail": b.setFromEmail(null); break;
            }
            assertNotEquals(a, b);
            assertNotEquals(b, a);

            // set field on a to null and b to null -> should be equal
            switch (name) {
                case "provider": a.setProvider(null); break;
                case "smtpServer": a.setSmtpServer(null); break;
                case "port": a.setPort(null); break;
                case "encryption": a.setEncryption(null); break;
                case "username": a.setUsername(null); break;
                case "password": a.setPassword(null); break;
                case "fromEmail": a.setFromEmail(null); break;
            }
            assertEquals(a, b);

            // now set b to alternate non-null value and a to baseline non-null -> unequal
            switch (name) {
                case "provider": a.setProvider(baseline.getProvider()); b.setProvider((String) alt); break;
                case "smtpServer": a.setSmtpServer(baseline.getSmtpServer()); b.setSmtpServer((String) alt); break;
                case "port": a.setPort(baseline.getPort()); b.setPort((Integer) alt); break;
                case "encryption": a.setEncryption(baseline.getEncryption()); b.setEncryption((String) alt); break;
                case "username": a.setUsername(baseline.getUsername()); b.setUsername((String) alt); break;
                case "password": a.setPassword(baseline.getPassword()); b.setPassword((String) alt); break;
                case "fromEmail": a.setFromEmail(baseline.getFromEmail()); b.setFromEmail((String) alt); break;
            }
            assertNotEquals(a, b);
            assertNotEquals(b, a);
        }
    }
}

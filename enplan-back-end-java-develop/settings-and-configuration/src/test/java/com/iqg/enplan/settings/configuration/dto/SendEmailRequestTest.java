package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.Test;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Comprehensive unit tests for {@link SendEmailRequest} to exercise getters/setters,
 * equals/hashCode/toString and validation cascading for nested {@link InvitationDto}.
 */
public class SendEmailRequestTest {

    @Test
    public void gettersSettersToStringEqualsHashCode() {
        InvitationDto invitation = new InvitationDto();
        invitation.setSubject("Hello");
        invitation.setBody("Welcome");

        SendEmailRequest a = new SendEmailRequest();
        a.setFromEmail("from@example.com");
        a.setPassword("secret");
        a.setBody(invitation);

        // getters
        assertEquals("from@example.com", a.getFromEmail());
        assertEquals("secret", a.getPassword());
        assertNotNull(a.getBody());

        // toString contains field values (Lombok-generated)
        String s = a.toString();
        assertTrue(s.contains("fromEmail"));
        assertTrue(s.contains("password"));

        // equals & hashCode
        SendEmailRequest b = new SendEmailRequest();
        b.setFromEmail("from@example.com");
        b.setPassword("secret");
        InvitationDto invitationCopy = new InvitationDto();
        invitationCopy.setSubject("Hello");
        invitationCopy.setBody("Welcome");
        b.setBody(invitationCopy);

        assertEquals(a, b);
        assertEquals(a.hashCode(), b.hashCode());

        // changing a field breaks equality
        b.setPassword("other");
        assertNotEquals(a, b);
    }

    @Test
    public void toEmailGetterAndSetter() {
        SendEmailRequest req = new SendEmailRequest();
        List<String> emails = Arrays.asList("test1@example.com", "test2@example.com");
        
        req.setToEmail(emails);
        
        assertEquals(emails, req.getToEmail());
        assertEquals(2, req.getToEmail().size());
        assertEquals("test1@example.com", req.getToEmail().get(0));
        assertEquals("test2@example.com", req.getToEmail().get(1));
    }

    @Test
    public void toEmailInEqualsAndHashCode() {
        List<String> emails = Arrays.asList("a@b.com", "c@d.com");
        
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@example.com");
        req1.setPassword("pass");
        req1.setToEmail(emails);
        req1.setBody(null);

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@example.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("a@b.com", "c@d.com"));
        req2.setBody(null);

        assertEquals(req1, req2);
        assertEquals(req1.hashCode(), req2.hashCode());

        // Changing toEmail breaks equality
        req2.setToEmail(Collections.singletonList("different@example.com"));
        assertNotEquals(req1, req2);
    }

    @Test
    public void toEmailInToString() {
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("from@test.com");
        req.setPassword("password123");
        req.setToEmail(Arrays.asList("recipient@test.com"));
        
        String toString = req.toString();
        assertTrue(toString.contains("toEmail"));
        assertTrue(toString.contains("recipient@test.com"));
    }

    @Test
    public void toEmailWithEmptyList() {
        SendEmailRequest req = new SendEmailRequest();
        req.setToEmail(Collections.emptyList());
        
        assertNotNull(req.getToEmail());
        assertTrue(req.getToEmail().isEmpty());
    }

    @Test
    public void toEmailWithNull() {
        SendEmailRequest req = new SendEmailRequest();
        req.setToEmail(null);
        
        assertNull(req.getToEmail());
    }

    @Test
    public void equalsSameInstance() {
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("test@example.com");
        
        assertEquals(req, req);
    }

    @Test
    public void equalsNull() {
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("test@example.com");
        
        assertNotEquals(null, req);
    }

    @Test
    public void equalsDifferentType() {
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("test@example.com");
        
        assertNotEquals("some string", req);
        assertNotEquals(req, "some string");
    }

    @Test
    public void equalsWithAllFieldsNull() {
        SendEmailRequest req1 = new SendEmailRequest();
        SendEmailRequest req2 = new SendEmailRequest();
        
        assertEquals(req1, req2);
        assertEquals(req1.hashCode(), req2.hashCode());
    }

    @Test
    public void equalsWithDifferentFromEmail() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from1@example.com");
        req1.setPassword("pass");
        req1.setToEmail(Arrays.asList("to@example.com"));
        
        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from2@example.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@example.com"));
        
        assertNotEquals(req1, req2);
    }

    @Test
    public void equalsWithDifferentPassword() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@example.com");
        req1.setPassword("pass1");
        
        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@example.com");
        req2.setPassword("pass2");
        
        assertNotEquals(req1, req2);
    }

    @Test
    public void equalsWithDifferentBody() {
        InvitationDto body1 = new InvitationDto();
        body1.setSubject("Subject1");
        body1.setBody("Body1");
        
        InvitationDto body2 = new InvitationDto();
        body2.setSubject("Subject2");
        body2.setBody("Body2");
        
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setBody(body1);
        
        SendEmailRequest req2 = new SendEmailRequest();
        req2.setBody(body2);
        
        assertNotEquals(req1, req2);
    }

    @Test
    public void hashCodeConsistency() {
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("test@example.com");
        req.setPassword("password");
        req.setToEmail(Arrays.asList("recipient@example.com"));
        
        int hash1 = req.hashCode();
        int hash2 = req.hashCode();
        
        assertEquals(hash1, hash2);
    }

    @Test
    public void hashCodeWithNullFields() {
        SendEmailRequest req1 = new SendEmailRequest();
        SendEmailRequest req2 = new SendEmailRequest();
        
        assertEquals(req1.hashCode(), req2.hashCode());
    }

    @Test
    public void toStringContainsAllFields() {
        InvitationDto invitation = new InvitationDto();
        invitation.setSubject("Test Subject");
        invitation.setBody("Test Body");
        
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("from@example.com");
        req.setPassword("password123");
        req.setToEmail(Arrays.asList("to1@example.com", "to2@example.com"));
        req.setBody(invitation);
        
        String toString = req.toString();
        
        assertTrue(toString.contains("fromEmail"));
        assertTrue(toString.contains("password"));
        assertTrue(toString.contains("toEmail"));
        assertTrue(toString.contains("body"));
    }

    @Test
    public void toStringWithNullFields() {
        SendEmailRequest req = new SendEmailRequest();
        
        String toString = req.toString();
        
        assertNotNull(toString);
        assertTrue(toString.contains("SendEmailRequest"));
    }

    @Test
    public void validationFailsForBlankInvitationFields() {
        InvitationDto invitation = new InvitationDto();
        invitation.setSubject(""); // blank
        invitation.setBody("   "); // blank after trim

        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("x@e.com");
        req.setPassword("p");
        req.setBody(invitation);

        try (ValidatorFactory vf = Validation.buildDefaultValidatorFactory()) {
            Validator v = vf.getValidator();
            Set<ConstraintViolation<SendEmailRequest>> violations = v.validate(req);

            // Expect two violations: body.subject and body.body
            assertFalse(violations.isEmpty());
            assertTrue(violations.size() >= 2);

            boolean foundSubject = violations.stream()
                    .anyMatch(cv -> cv.getPropertyPath().toString().contains("subject")
                            && cv.getMessage().toLowerCase().contains("subject"));
            boolean foundBody = violations.stream()
                    .anyMatch(cv -> cv.getPropertyPath().toString().contains("body")
                            && cv.getMessage().toLowerCase().contains("body"));

            // The messages in InvitationDto are explicit; verify at least both properties reported
            assertTrue(foundSubject || violations.stream().anyMatch(cv -> cv.getMessage().toLowerCase().contains("subject must not be blank")));
            assertTrue(foundBody || violations.stream().anyMatch(cv -> cv.getMessage().toLowerCase().contains("body must not be blank")));
        }
    }

    @Test
    public void validationPassesWhenBodyIsNull() {
        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("a@b.com");
        req.setPassword("p");
        req.setBody(null);

        try (ValidatorFactory vf = Validation.buildDefaultValidatorFactory()) {
            Validator v = vf.getValidator();
            Set<ConstraintViolation<SendEmailRequest>> violations = v.validate(req);
            // body is optional; @Valid should not produce violations when null
            assertTrue(violations.isEmpty());
        }
    }

    @Test
    public void equalsAndHashCodeWithNullBody() {
        SendEmailRequest x = new SendEmailRequest();
        x.setFromEmail(null);
        x.setPassword(null);
        x.setBody(null);

        SendEmailRequest y = new SendEmailRequest();
        y.setFromEmail(null);
        y.setPassword(null);
        y.setBody(null);

        assertEquals(x, y);
        assertEquals(x.hashCode(), y.hashCode());

        y.setFromEmail("notnull");
        assertNotEquals(x, y);
    }

    @Test
    public void noArgsConstructor() {
        SendEmailRequest req = new SendEmailRequest();
        
        assertNotNull(req);
        assertNull(req.getFromEmail());
        assertNull(req.getPassword());
        assertNull(req.getToEmail());
        assertNull(req.getBody());
    }

    @Test
    public void settersReturnVoid() {
        SendEmailRequest req = new SendEmailRequest();
        
        req.setFromEmail("test@example.com");
        req.setPassword("password");
        req.setToEmail(Arrays.asList("recipient@example.com"));
        
        InvitationDto invitation = new InvitationDto();
        req.setBody(invitation);
        
        assertEquals("test@example.com", req.getFromEmail());
        assertEquals("password", req.getPassword());
        assertEquals(1, req.getToEmail().size());
        assertEquals(invitation, req.getBody());
    }

    @Test
    public void validationPassesWithValidBody() {
        InvitationDto invitation = new InvitationDto();
        invitation.setSubject("Valid Subject");
        invitation.setBody("Valid Body");

        SendEmailRequest req = new SendEmailRequest();
        req.setFromEmail("test@example.com");
        req.setPassword("password");
        req.setToEmail(Arrays.asList("recipient@example.com"));
        req.setBody(invitation);

        try (ValidatorFactory vf = Validation.buildDefaultValidatorFactory()) {
            Validator v = vf.getValidator();
            Set<ConstraintViolation<SendEmailRequest>> violations = v.validate(req);
            
            assertTrue(violations.isEmpty());
        }
    }

    @Test
    public void equalsWithAllFieldsPopulated() {
        InvitationDto body1 = new InvitationDto();
        body1.setSubject("Subject");
        body1.setBody("Body");

        InvitationDto body2 = new InvitationDto();
        body2.setSubject("Subject");
        body2.setBody("Body");

        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword("password123");
        req1.setToEmail(Arrays.asList("to@test.com"));
        req1.setBody(body1);

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("password123");
        req2.setToEmail(Arrays.asList("to@test.com"));
        req2.setBody(body2);

        assertEquals(req1, req2);
        assertEquals(req1.hashCode(), req2.hashCode());
    }

    @Test
    public void equalsWithNullFromEmailOnOne() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail(null);
        req1.setPassword("pass");
        req1.setToEmail(Arrays.asList("to@test.com"));

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@test.com"));

        assertNotEquals(req1, req2);
        assertNotEquals(req2, req1); // check symmetry
    }

    @Test
    public void equalsWithNullPasswordOnOne() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword(null);
        req1.setToEmail(Arrays.asList("to@test.com"));

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@test.com"));

        assertNotEquals(req1, req2);
        assertNotEquals(req2, req1);
    }

    @Test
    public void equalsWithNullToEmailOnOne() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword("pass");
        req1.setToEmail(null);

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@test.com"));

        assertNotEquals(req1, req2);
        assertNotEquals(req2, req1);
    }

    @Test
    public void equalsWithNullBodyOnOne() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword("pass");
        req1.setToEmail(Arrays.asList("to@test.com"));
        req1.setBody(null);

        InvitationDto body = new InvitationDto();
        body.setSubject("Subject");
        body.setBody("Body");

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@test.com"));
        req2.setBody(body);

        assertNotEquals(req1, req2);
        assertNotEquals(req2, req1);
    }

    @Test
    public void equalsWithBothFromEmailNull() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail(null);
        req1.setPassword("pass");
        req1.setToEmail(Arrays.asList("to@test.com"));

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail(null);
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@test.com"));

        assertEquals(req1, req2);
    }

    @Test
    public void equalsWithBothPasswordNull() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword(null);
        req1.setToEmail(Arrays.asList("to@test.com"));

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword(null);
        req2.setToEmail(Arrays.asList("to@test.com"));

        assertEquals(req1, req2);
    }

    @Test
    public void equalsWithBothToEmailNull() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword("pass");
        req1.setToEmail(null);

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("pass");
        req2.setToEmail(null);

        assertEquals(req1, req2);
    }

    @Test
    public void equalsWithBothBodyNull() {
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("from@test.com");
        req1.setPassword("pass");
        req1.setToEmail(Arrays.asList("to@test.com"));
        req1.setBody(null);

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("from@test.com");
        req2.setPassword("pass");
        req2.setToEmail(Arrays.asList("to@test.com"));
        req2.setBody(null);

        assertEquals(req1, req2);
    }

    @Test
    public void equalsTransitivity() {
        // If a.equals(b) and b.equals(c), then a.equals(c)
        SendEmailRequest req1 = new SendEmailRequest();
        req1.setFromEmail("test@example.com");
        req1.setPassword("pass");

        SendEmailRequest req2 = new SendEmailRequest();
        req2.setFromEmail("test@example.com");
        req2.setPassword("pass");

        SendEmailRequest req3 = new SendEmailRequest();
        req3.setFromEmail("test@example.com");
        req3.setPassword("pass");

        assertEquals(req1, req2);
        assertEquals(req2, req3);
        assertEquals(req1, req3);
    }
}

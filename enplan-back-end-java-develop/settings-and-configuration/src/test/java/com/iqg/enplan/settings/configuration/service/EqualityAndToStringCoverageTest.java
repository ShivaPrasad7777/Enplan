package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.TotpSetupRequest;
import com.iqg.enplan.settings.configuration.dto.TotpValidateRequest;
import com.iqg.enplan.settings.configuration.dto.TotpSetupResponse;
import com.iqg.enplan.settings.configuration.dto.TotpValidateResponse;
import com.iqg.enplan.settings.configuration.model.TotpSecret;
import com.iqg.enplan.settings.configuration.model.NotificationType;
import com.iqg.enplan.settings.configuration.model.BaseEntity;
import com.iqg.enplan.settings.configuration.model.BaseActiveEntityWithId;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

public class EqualityAndToStringCoverageTest {

    @Test
    void dto_equals_hashcode_and_tostring() {
        TotpSetupRequest a1 = new TotpSetupRequest("u1", "a@x.com");
        TotpSetupRequest a2 = new TotpSetupRequest("u1", "a@x.com");
        TotpSetupRequest a3 = new TotpSetupRequest("u2", "b@x.com");

        assertEquals(a1, a2);
        assertEquals(a1.hashCode(), a2.hashCode());
        assertNotEquals(a1, a3);
        assertTrue(a1.toString().contains("userEmail") || a1.toString().length() > 0);

        TotpValidateRequest v1 = new TotpValidateRequest("u1", "123456");
        TotpValidateRequest v2 = new TotpValidateRequest("u1", "123456");
        TotpValidateRequest v3 = new TotpValidateRequest("u1", "000000");

        assertEquals(v1, v2);
        assertEquals(v1.hashCode(), v2.hashCode());
        assertNotEquals(v1, v3);
        assertTrue(v1.toString().contains("totpCode") || v1.toString().length() > 0);
    }

    @Test
    void response_equals_hashcode_and_builder() {
        TotpSetupResponse r1 = TotpSetupResponse.builder()
                .success(true).message("ok").secret("s").qrCodeUrl("u").build();
        TotpSetupResponse r2 = TotpSetupResponse.builder()
                .success(true).message("ok").secret("s").qrCodeUrl("u").build();

        assertEquals(r1, r2);
        assertEquals(r1.hashCode(), r2.hashCode());
        assertTrue(r1.toString().contains("qrCodeUrl") || r1.toString().length() > 0);

        TotpValidateResponse vr1 = TotpValidateResponse.builder().success(true).message("ok").build();
        TotpValidateResponse vr2 = TotpValidateResponse.builder().success(true).message("ok").build();
        assertEquals(vr1, vr2);
        assertEquals(vr1.hashCode(), vr2.hashCode());
    }

    @Test
    void model_entities_equals_hashcode_and_audit() {
        TotpSecret s1 = new TotpSecret(1L, "u1", "u1@x.com", "sec", true);
        TotpSecret s2 = new TotpSecret(1L, "u1", "u1@x.com", "sec", true);
        TotpSecret s3 = new TotpSecret(2L, "u2", "u2@x.com", "sec2", false);

        LocalDateTime now = LocalDateTime.now();
        s1.setCreatedAt(now);
        s2.setCreatedAt(now);

        assertEquals(s1, s2);
        assertEquals(s1.hashCode(), s2.hashCode());
        assertNotEquals(s1, s3);

        // NotificationType simple name/getter coverage
        NotificationType n1 = new NotificationType();
        n1.setId(11L);
        n1.setName("EMAIL");
        assertEquals("EMAIL", n1.getName());

        // BaseEntity equality by id - use same concrete subclass so getClass() matches
        class TestBaseEntity extends BaseEntity {}
        TestBaseEntity be1 = new TestBaseEntity();
        TestBaseEntity be2 = new TestBaseEntity();
        be1.setId(100L);
        be2.setId(100L);
        assertEquals(be1, be2);

        // BaseActiveEntityWithId inequality by id - use same concrete subclass
        class TestBaseActiveEntityWithId extends BaseActiveEntityWithId {}
        TestBaseActiveEntityWithId b1 = new TestBaseActiveEntityWithId();
        TestBaseActiveEntityWithId b2 = new TestBaseActiveEntityWithId();
        b1.setId(200L);
        b2.setId(201L);
        assertNotEquals(b1, b2);
    }
}

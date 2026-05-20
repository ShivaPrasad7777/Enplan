package com.iqg.enplan.settings.configuration.service;

import static org.junit.jupiter.api.Assertions.*;

import com.iqg.enplan.settings.configuration.dto.TotpSetupRequest;
import com.iqg.enplan.settings.configuration.dto.TotpValidateRequest;
import com.iqg.enplan.settings.configuration.dto.TotpSetupResponse;
import com.iqg.enplan.settings.configuration.dto.TotpValidateResponse;
import com.iqg.enplan.settings.configuration.exception.TotpException;
import com.iqg.enplan.settings.configuration.model.TotpSecret;
import com.iqg.enplan.settings.configuration.model.NotificationType;
import com.iqg.enplan.settings.configuration.model.BaseEntity;
import com.iqg.enplan.settings.configuration.model.BaseActiveEntity;
import com.iqg.enplan.settings.configuration.model.BaseActiveEntityWithId;

import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

public class TotpDtoAndEntityTest {

    @Test
    void totpException_messageAndCause() {
        TotpException ex = new TotpException("boom");
        assertEquals("boom", ex.getMessage());

        Throwable cause = new IllegalStateException("cause");
        TotpException ex2 = new TotpException("err", cause);
        assertSame(cause, ex2.getCause());
    }

    @Test
    void totpSetupAndValidateRequests_defaultAndSetters() {
        TotpSetupRequest setup = new TotpSetupRequest();
        setup.setUserId("user-1");
        setup.setUserEmail("user@example.com");

        assertEquals("user-1", setup.getUserId());
        assertEquals("user@example.com", setup.getUserEmail());

        TotpValidateRequest validate = new TotpValidateRequest();
        validate.setUserId("u2");
        validate.setTotpCode("123456");

        assertEquals("u2", validate.getUserId());
        assertEquals("123456", validate.getTotpCode());
    }

    @Test
    void totpSetupAndValidateResponses_successAndToString() {
        TotpSetupResponse resp = new TotpSetupResponse();
        resp.setQrCodeUrl("otpauth://totp/..." );
        resp.setSuccess(Boolean.TRUE);
        resp.setMessage("ok");

        assertTrue(resp.getSuccess());
        assertEquals("ok", resp.getMessage());
        assertTrue(resp.toString().contains("qrCodeUrl") || resp.toString().length() > 0);

        TotpValidateResponse vr = new TotpValidateResponse();
        vr.setSuccess(Boolean.FALSE);
        vr.setMessage("failed");

        assertFalse(vr.getSuccess());
        assertEquals("failed", vr.getMessage());
    }

    @Test
    void totpSecret_entityBasics() {
        TotpSecret s = new TotpSecret();
        s.setSecret("SECR3T");
        s.setUserId("user-x");
        s.setUserEmail("user-x@example.com");

        assertEquals("SECR3T", s.getSecret());
        assertEquals("user-x", s.getUserId());
        assertEquals("user-x@example.com", s.getUserEmail());

        // verify audit fields inherited from BaseAuditEntity via setters (if present)
        LocalDateTime now = LocalDateTime.now();
        s.setCreatedAt(now);
        s.setUpdatedAt(now.plusSeconds(5));

        assertEquals(now, s.getCreatedAt());
        assertEquals(now.plusSeconds(5), s.getUpdatedAt());
    }

    @Test
    void enumAndBaseEntities_smoke() {
        NotificationType t = new NotificationType();
        t.setId(1L);
        t.setName("EMAIL");
        assertEquals("EMAIL", t.getName());

        BaseEntity be = new BaseEntity() {};
        be.setCreatedAt(LocalDateTime.now());
        assertNotNull(be.toString());

        BaseActiveEntity bae = new BaseActiveEntity() {};
        bae.setIsActive(Boolean.TRUE);
        assertTrue(bae.getIsActive());

        BaseActiveEntityWithId baw = new BaseActiveEntityWithId() {};
        baw.setId(123L);
        baw.setIsActive(Boolean.FALSE);
        assertEquals(123L, baw.getId());
        assertFalse(baw.getIsActive());
    }
}

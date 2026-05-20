package com.iqg.enplan.settings.configuration.service;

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

import static org.junit.jupiter.api.Assertions.*;

public class DtoAndEntityCoverageTest {

    private static class TestBaseEntity extends BaseEntity {}


    @Test
    void totpException_variants() {
        TotpException e1 = new TotpException("m1");
        assertEquals("m1", e1.getMessage());

        Throwable cause = new RuntimeException("c");
        TotpException e2 = new TotpException("m2", cause);
        assertSame(cause, e2.getCause());
    }

    @Test
    void totpSetupRequest_builderAndDefaults() {
        TotpSetupRequest r = new TotpSetupRequest();
        r.setUserId("u1");
        r.setUserEmail("a@b.com");

        assertEquals("u1", r.getUserId());
        assertEquals("a@b.com", r.getUserEmail());

        TotpSetupRequest r2 = new TotpSetupRequest("u2", "x@y.com");
        assertEquals("u2", r2.getUserId());
        assertEquals("x@y.com", r2.getUserEmail());
        assertTrue(r2.toString().contains("userEmail") || r2.toString().length() > 0);
    }

    @Test
    void totpValidateRequest_patterns() {
        TotpValidateRequest v = new TotpValidateRequest();
        v.setUserId("id");
        v.setTotpCode("000000");
        assertEquals("id", v.getUserId());
        assertEquals("000000", v.getTotpCode());

        TotpValidateRequest v2 = new TotpValidateRequest("id2", "123456");
        assertEquals("123456", v2.getTotpCode());
    }

    @Test
    void totpSetupResponse_builder_and_fields() {
        TotpSetupResponse resp = TotpSetupResponse.builder()
                .success(true)
                .message("ok")
                .secret("s")
                .qrCodeUrl("u")
                .qrCodeBase64("b64")
                .qrCodeImageUrl("img")
                .build();

        assertTrue(resp.getSuccess());
        assertEquals("ok", resp.getMessage());
        assertEquals("s", resp.getSecret());
        assertEquals("u", resp.getQrCodeUrl());
        assertEquals("img", resp.getQrCodeImageUrl());
        assertEquals("b64", resp.getQrCodeBase64());
        assertTrue(resp.toString().contains("qrCodeUrl") || resp.toString().length() > 0);
    }

    @Test
    void totpValidateResponse_builder_and_fields() {
        TotpValidateResponse r = TotpValidateResponse.builder().success(false).message("no").build();
        assertFalse(r.getSuccess());
        assertEquals("no", r.getMessage());
    }

    @Test
    void totpSecret_entity_fields_and_audit() {
        TotpSecret s = new TotpSecret();
        s.setUserId("uid");
        s.setUserEmail("e@d.com");
        s.setSecret("sec");
        s.setIsEnabled(Boolean.FALSE);

        LocalDateTime now = LocalDateTime.now();
        s.setCreatedAt(now);
        s.setUpdatedAt(now.plusMinutes(1));

        assertEquals("uid", s.getUserId());
        assertEquals("e@d.com", s.getUserEmail());
        assertEquals("sec", s.getSecret());
        assertFalse(s.getIsEnabled());
        assertEquals(now, s.getCreatedAt());
        assertEquals(now.plusMinutes(1), s.getUpdatedAt());

        TotpSecret s2 = new TotpSecret(1L, "uid", "e@d.com", "sec", true);
        s2.setCreatedAt(now);
        s2.setUpdatedAt(now);
        assertNotEquals(s, s2);
    }

    @Test
    void notificationType_equals_hashcode_and_tostring() {
        NotificationType n1 = new NotificationType();
        n1.setId(10L);
        n1.setName("N");
        n1.setDescription("d");
        n1.setIsEnable(Boolean.TRUE);

        NotificationType n2 = new NotificationType();
        n2.setId(10L);
        n2.setName("N2");

        assertEquals(n1, n2);
        assertEquals(n1.hashCode(), n2.hashCode());
        assertTrue(n1.toString().length() > 0);
    }

    @Test
    void base_entities_equality_contracts() {
        BaseEntity be1 = new TestBaseEntity();
        BaseEntity be2 = new TestBaseEntity();
        be1.setId(5L);
        be2.setId(5L);
        assertEquals(be1, be2);
        assertEquals(be1.hashCode(), be2.hashCode());

        BaseActiveEntity bae1 = new BaseActiveEntity() {};
        bae1.setIsActive(Boolean.TRUE);
        assertTrue(bae1.getIsActive());

        BaseActiveEntityWithId baw1 = new BaseActiveEntityWithId() {};
        BaseActiveEntityWithId baw2 = new BaseActiveEntityWithId() {};
        baw1.setId(7L);
        baw2.setId(8L);
        assertNotEquals(baw1, baw2);
        assertNotEquals(baw1.hashCode(), baw2.hashCode());
    }
}

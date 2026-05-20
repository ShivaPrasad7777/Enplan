package com.iqg.enplan.settings.configuration.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class GoogleSsoConfigRequestExtraTest {

    @Test
    @DisplayName("Equals/hashCode — nulls, differences, identity and canEqual")
    void testEqualsHashCodeBranches() {
        GoogleSsoConfigRequest full = GoogleSsoConfigRequest.builder()
                .authProtocol("oauth2")
                .clientId("client-123.apps.googleusercontent.com")
                .clientSecret("secret-abc")
                .idpUrl("https://accounts.google.com/o/oauth2/v2/auth")
                .redirectUrl("https://example.com/callback")
                .tenantId("tenant-x")
                .build();

        GoogleSsoConfigRequest same = GoogleSsoConfigRequest.builder()
                .authProtocol(full.getAuthProtocol())
                .clientId(full.getClientId())
                .clientSecret(full.getClientSecret())
                .idpUrl(full.getIdpUrl())
                .redirectUrl(full.getRedirectUrl())
                .tenantId(full.getTenantId())
                .build();

        assertEquals(full, same);
        assertEquals(full.hashCode(), same.hashCode());

        String[] fields = new String[]{"authProtocol","clientId","clientSecret","idpUrl","redirectUrl","tenantId"};
        for (String f : fields) {
            GoogleSsoConfigRequest a = copyByField(full, f, null);
            GoogleSsoConfigRequest b = copyByField(full, f, "DIFF");

            assertNotEquals(full, a, "full should not equal when " + f + " is null");
            assertNotEquals(a, full, "symmetry: null side should not equal full for " + f);

            assertNotEquals(full, b, "full should not equal when " + f + " differs");
            assertNotEquals(b, full, "symmetry: differing side should not equal full for " + f);

            a.hashCode();
            b.hashCode();
        }

        // identity and null
        assertTrue(full.equals(full));
        assertNotEquals(full, null);

        // canEqual false via anonymous subclass
        GoogleSsoConfigRequest sub = new GoogleSsoConfigRequest(full.getAuthProtocol(), full.getClientId(), full.getClientSecret(), full.getIdpUrl(), full.getRedirectUrl(), full.getTenantId()) {
            @Override
            public boolean canEqual(Object other) { return false; }
        };

        // assert that equality is handled in either direction (should not throw)
        full.equals(sub);
        sub.equals(full);

        // different type should be not equal
        assertNotEquals(full, new Object());

        // both-null equality for a couple of fields to exercise null-equals path
        GoogleSsoConfigRequest bothNullAuth = copyByField(full, "authProtocol", null);
        GoogleSsoConfigRequest bothNullAuth2 = copyByField(full, "authProtocol", null);
        assertEquals(bothNullAuth, bothNullAuth2);

        GoogleSsoConfigRequest bothNullClient = copyByField(full, "clientId", null);
        GoogleSsoConfigRequest bothNullClient2 = copyByField(full, "clientId", null);
        assertEquals(bothNullClient, bothNullClient2);

        // cover remaining both-null field equality branches
        GoogleSsoConfigRequest bothNullSecretA = copyByField(full, "clientSecret", null);
        GoogleSsoConfigRequest bothNullSecretB = copyByField(full, "clientSecret", null);
        assertEquals(bothNullSecretA, bothNullSecretB);

        GoogleSsoConfigRequest bothNullIdpA = copyByField(full, "idpUrl", null);
        GoogleSsoConfigRequest bothNullIdpB = copyByField(full, "idpUrl", null);
        assertEquals(bothNullIdpA, bothNullIdpB);

        GoogleSsoConfigRequest bothNullRedirectA = copyByField(full, "redirectUrl", null);
        GoogleSsoConfigRequest bothNullRedirectB = copyByField(full, "redirectUrl", null);
        assertEquals(bothNullRedirectA, bothNullRedirectB);

        // extra targeted branch exercises for per-field null/equality paths
        // case: both sides null for a field should be equal
        GoogleSsoConfigRequest bothNull = copyByField(full, "tenantId", null);
        GoogleSsoConfigRequest bothNull2 = copyByField(full, "tenantId", null);
        assertEquals(bothNull, bothNull2);

        // asymmetric: only one side null for authProtocol (should be not equal)
        GoogleSsoConfigRequest asymNull = copyByField(full, "authProtocol", null);
        assertNotEquals(full, asymNull);

        // asymmetric: differing value for clientId
        GoogleSsoConfigRequest diffClient = copyByField(full, "clientId", "DIFFERENT");
        assertNotEquals(full, diffClient);
    }

    private GoogleSsoConfigRequest copyByField(GoogleSsoConfigRequest src, String field, String value) {
        GoogleSsoConfigRequest c = GoogleSsoConfigRequest.builder()
                .authProtocol(src.getAuthProtocol())
                .clientId(src.getClientId())
                .clientSecret(src.getClientSecret())
                .idpUrl(src.getIdpUrl())
                .redirectUrl(src.getRedirectUrl())
                .tenantId(src.getTenantId())
                .build();

        switch (field) {
            case "authProtocol": c.setAuthProtocol(value); break;
            case "clientId": c.setClientId(value); break;
            case "clientSecret": c.setClientSecret(value); break;
            case "idpUrl": c.setIdpUrl(value); break;
            case "redirectUrl": c.setRedirectUrl(value); break;
            case "tenantId": c.setTenantId(value); break;
            default: break;
        }
        return c;
    }
}

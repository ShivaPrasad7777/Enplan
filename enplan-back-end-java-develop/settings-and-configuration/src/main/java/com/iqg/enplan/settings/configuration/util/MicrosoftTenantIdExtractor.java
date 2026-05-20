package com.iqg.enplan.settings.configuration.util;

import lombok.extern.slf4j.Slf4j;

/**
 * Utility class for extracting Microsoft tenant ID from various URL formats.
 * Reduces duplication across AuthenticatorAppConfigService and MicrosoftSsoAuthenticationService.
 */
@Slf4j
public final class MicrosoftTenantIdExtractor {

    private static final String MICROSOFT_LOGIN_ONLINE = "login.microsoftonline.com";
    private static final String MICROSOFT_LAUNCHER_MYAPPS = "launcher.myapps.microsoft.com";
    private static final String MICROSOFT_MYAPPLICATIONS = "myapplications.microsoft.com";
    private static final String TENANT_ID_PARAM = "tenantId=";
    private static final String DEFAULT_TENANT_ID = "common";

    private MicrosoftTenantIdExtractor() {
        // Utility class - prevent instantiation
    }

    /**
     * Extracts tenant ID from Microsoft IdP URL.
     * Supports both login.microsoftonline.com and launcher URLs.
     * 
     * @param idpUrl the IdP URL
     * @return tenant ID or "common" if extraction fails
     */
    public static String extractTenantId(String idpUrl) {
        if (idpUrl == null || idpUrl.trim().isEmpty()) {
            log.warn("Could not extract tenant ID from IdP URL: null. Using 'common' endpoint.");
            return DEFAULT_TENANT_ID;
        }
        
        String tenantId = extractFromLoginUrl(idpUrl);
        if (tenantId != null) {
            return tenantId;
        }
        
        tenantId = extractFromLauncherUrl(idpUrl);
        if (tenantId != null) {
            return tenantId;
        }
        
        log.warn("Could not extract tenant ID from IdP URL: {}. Using 'common' endpoint.", idpUrl);
        return DEFAULT_TENANT_ID;
    }

    /**
     * Extracts tenant ID from standard Microsoft login URL.
     * Format: https://login.microsoftonline.com/{tenantId}/...
     */
    private static String extractFromLoginUrl(String idpUrl) {
        if (!idpUrl.contains(MICROSOFT_LOGIN_ONLINE + "/")) {
            return null;
        }
        
        String[] parts = idpUrl.split("/");
        for (int i = 0; i < parts.length - 1; i++) {
            if (parts[i].contains(MICROSOFT_LOGIN_ONLINE)) {
                return cleanTenantId(parts[i + 1]);
            }
        }
        return null;
    }

    /**
     * Extracts tenant ID from Microsoft launcher URL.
     * Format: https://launcher.myapps.microsoft.com/...?tenantId={tenantId}
     */
    private static String extractFromLauncherUrl(String idpUrl) {
        boolean isLauncherUrl = (idpUrl.contains(MICROSOFT_LAUNCHER_MYAPPS) || 
            idpUrl.contains(MICROSOFT_MYAPPLICATIONS));
        if (!isLauncherUrl || !idpUrl.contains(TENANT_ID_PARAM)) {
            return null;
        }
        
        try {
            java.net.URI uri = java.net.URI.create(idpUrl);
            String query = uri.getQuery();
            if (query == null) {
                return null;
            }
            
            String[] params = query.split("&");
            for (String param : params) {
                String[] keyValue = param.split("=", 2);
                if (keyValue.length == 2 && "tenantId".equalsIgnoreCase(keyValue[0])) {
                    String tenantId = java.net.URLDecoder.decode(keyValue[1], java.nio.charset.StandardCharsets.UTF_8);
                    log.debug("Extracted tenant ID from launcher URL: {}", tenantId);
                    return tenantId;
                }
            }
        } catch (Exception e) {
            log.warn("Failed to extract tenant ID from launcher URL: {}", e.getMessage());
        }
        
        // Fallback to simple substring extraction
        try {
            String tenantId = idpUrl.substring(idpUrl.indexOf(TENANT_ID_PARAM) + TENANT_ID_PARAM.length());
            if (tenantId.contains("&")) {
                tenantId = tenantId.substring(0, tenantId.indexOf("&"));
            }
            return tenantId;
        } catch (Exception e) {
            log.warn("Fallback tenant ID extraction failed: {}", e.getMessage());
        }
        return null;
    }

    /**
     * Cleans tenant ID by removing query parameters and fragments.
     */
    private static String cleanTenantId(String tenantId) {
        if (tenantId == null) {
            return null;
        }
        // Remove any query parameters or fragments
        if (tenantId.contains("?")) {
            tenantId = tenantId.substring(0, tenantId.indexOf("?"));
        }
        if (tenantId.contains("#")) {
            tenantId = tenantId.substring(0, tenantId.indexOf("#"));
        }
        return tenantId;
    }
}


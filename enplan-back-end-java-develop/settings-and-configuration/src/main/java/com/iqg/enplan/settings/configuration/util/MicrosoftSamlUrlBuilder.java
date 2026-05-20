package com.iqg.enplan.settings.configuration.util;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Utility class for building Microsoft SAML login URLs.
 * Reduces duplication across AuthenticatorAppConfigService and MicrosoftSsoAuthenticationService.
 */
public final class MicrosoftSamlUrlBuilder {

    private static final String MICROSOFT_LAUNCHER_MYAPPS = "launcher.myapps.microsoft.com";
    private static final String MICROSOFT_MYAPPLICATIONS = "myapplications.microsoft.com";

    private MicrosoftSamlUrlBuilder() {
        // Utility class - prevent instantiation
    }

    /**
     * Checks if the given URL is a Microsoft launcher URL.
     */
    public static boolean isLauncherUrl(String idpUrl) {
        if (idpUrl == null || idpUrl.trim().isEmpty()) {
            return false;
        }
        return idpUrl.contains(MICROSOFT_LAUNCHER_MYAPPS) || 
               idpUrl.contains(MICROSOFT_MYAPPLICATIONS);
    }

    /**
     * Builds SAML launcher URL with optional state parameter.
     * 
     * @param idpUrl the launcher URL from configuration
     * @param state optional state parameter for CSRF protection
     * @return the launcher URL with state parameter appended if provided
     */
    public static String buildLauncherUrl(String idpUrl, String state) {
        if (!isLauncherUrl(idpUrl)) {
            throw new IllegalArgumentException("Provided URL is not a Microsoft launcher URL");
        }
        
        StringBuilder launcherUrl = new StringBuilder(idpUrl);
        if (state != null && !state.trim().isEmpty()) {
            String separator = DomainNormalizer.getUrlSeparator(idpUrl);
            launcherUrl.append(separator)
                      .append("state=")
                      .append(URLEncoder.encode(state, StandardCharsets.UTF_8));
        }
        
        return launcherUrl.toString();
    }
}


package com.iqg.enplan.settings.configuration.util;

/**
 * Utility class for normalizing domain strings and URL operations.
 * Removes protocol, www, paths, and trailing slashes.
 * Examples:
 * - "https://iqgateway.com" -> "iqgateway.com"
 * - "http://www.iqgateway.com/path" -> "iqgateway.com"
 * - "www.iqgateway.com" -> "iqgateway.com"
 * - "iqgateway.com" -> "iqgateway.com"
 */
public final class DomainNormalizer {

    private DomainNormalizer() {
        // Utility class - prevent instantiation
    }
    
    /**
     * Gets the appropriate URL separator (? or &) based on whether the URL already contains query parameters.
     */
    public static String getUrlSeparator(String url) {
        return url.contains("?") ? "&" : "?";
    }

    /**
     * Normalizes domain string by removing protocol, www, paths, and trailing slashes.
     */
    public static String normalizeDomain(String domain) {
        if (domain == null || domain.trim().isEmpty()) {
            return domain;
        }
        
        String normalized = domain.trim().toLowerCase();
        
        // Remove protocol (http://, https://)
        if (normalized.startsWith("http://")) {
            normalized = normalized.substring(7);
        } else if (normalized.startsWith("https://")) {
            normalized = normalized.substring(8);
        }
        
        // Remove www.
        if (normalized.startsWith("www.")) {
            normalized = normalized.substring(4);
        }
        
        // Remove path and query parameters (everything after /)
        int pathIndex = normalized.indexOf("/");
        if (pathIndex > 0) {
            normalized = normalized.substring(0, pathIndex);
        }
        
        // Remove port number (everything after :)
        int portIndex = normalized.indexOf(":");
        if (portIndex > 0) {
            normalized = normalized.substring(0, portIndex);
        }
        
        // Remove trailing dot
        normalized = normalized.replaceAll("\\.$", "");
        
        return normalized.trim();
    }
}


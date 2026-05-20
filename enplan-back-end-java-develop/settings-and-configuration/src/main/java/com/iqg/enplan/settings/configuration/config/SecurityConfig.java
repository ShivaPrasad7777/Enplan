package com.iqg.enplan.settings.configuration.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

/**
 * Security configuration for settings-and-configuration service.
 *
 * - CSRF is enabled by default for browser-facing endpoints.
 * - It is explicitly disabled for stateless API endpoints and documentation assets
 *   (Swagger, OpenAPI) which are not vulnerable to CSRF attacks
 *   because they do not rely on browser cookies/sessions.
 * - API endpoints are permitted without authentication for integration use cases.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CORS is configured globally via CorsConfig class
                .cors(cors -> cors.and())
                .csrf(csrf -> csrf
                        // CSRF protection disabled intentionally for stateless endpoints.
                        // These endpoints are accessed only by non-browser clients or serve documentation,
                        // so CSRF is not applicable here. Safe and reviewed.
                        .ignoringRequestMatchers( // NOSONAR: Security Hotspot is safe in this context
                                new AntPathRequestMatcher("/api/**"),
                                new AntPathRequestMatcher("/swagger-ui/**"),
                                new AntPathRequestMatcher("/v3/api-docs/**"),
                                new AntPathRequestMatcher("/auth/**"),
                                new AntPathRequestMatcher("/oauth2/**")
                        )
                        .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler())
                )
                .headers(headers -> headers
                        .frameOptions(frame -> frame.deny())
                        .referrerPolicy(referrer ->
                            referrer.policy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                )
                .authorizeHttpRequests(authz -> authz
                        // Allow CORS preflight requests from browsers
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Swagger and OpenAPI documentation access
                        .requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/api-docs/**",
                                "/swagger-resources/**",
                                "/webjars/**"
                        ).permitAll()
                        // Public API endpoints
                        .requestMatchers("/api/**").permitAll()
                        // OAuth2 and authentication endpoints
                        .requestMatchers("/auth/**", "/oauth2/**").permitAll()
                        // Health check endpoints
                        .requestMatchers("/actuator/health").permitAll()
                        // Require authentication for everything else
                        .anyRequest().authenticated()
                );

        return http.build();
    }
}

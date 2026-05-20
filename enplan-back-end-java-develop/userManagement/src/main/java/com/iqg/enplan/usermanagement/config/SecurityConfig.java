package com.iqg.enplan.usermanagement.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

/**
 * Security configuration for User Management Service.
 * 
 * - CSRF is disabled for API endpoints (stateless)
 * - All API endpoints, Swagger UI, and health endpoints are publicly accessible
 * - No authentication required for API access
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.and())
                .csrf(csrf -> csrf
                        // Disable CSRF for stateless API endpoints
                        .ignoringRequestMatchers( // NOSONAR: Security Hotspot is safe in this context
                                new AntPathRequestMatcher("/api/**"),
                                new AntPathRequestMatcher("/graphql/**"),
                                new AntPathRequestMatcher("/swagger-ui/**"),
                                new AntPathRequestMatcher("/v3/api-docs/**"),
                                new AntPathRequestMatcher("/api-docs/**"),
                                new AntPathRequestMatcher("/actuator/**")
                        )
                        .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler())
                )
                .authorizeHttpRequests(authz -> authz
                        // Swagger and OpenAPI documentation access
                        .requestMatchers(
                                "/swagger-ui.html",
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/api-docs/**",
                                "/swagger-resources/**",
                                "/webjars/**"
                        ).permitAll()
                        // Actuator endpoints (health, metrics, etc.)
                        .requestMatchers("/actuator/**").permitAll()
                        // Public API and GraphQL endpoints
                        .requestMatchers("/api/**", "/graphql/**").permitAll()
                        // Allow all other requests (no authentication required)
                        .anyRequest().permitAll()
                );

        return http.build();
    }
}


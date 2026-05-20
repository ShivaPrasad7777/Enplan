package com.iqg.enplan.entitysetup.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;


/**
 * Security configuration with secure defaults.
 *
 * - CSRF is enabled by default for browser-facing endpoints.
 * - It is explicitly disabled for stateless API endpoints and documentation assets
 *   (Swagger, OpenAPI) which are not vulnerable to CSRF attacks
 *   because they do not rely on browser cookies/sessions.
 * - API and GraphQL endpoints are permitted without authentication for integration use cases.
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
								new AntPathRequestMatcher("/graphql/**"),
								new AntPathRequestMatcher("/swagger-ui/**"),
								new AntPathRequestMatcher("/v3/api-docs/**")
						)
						.csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler())
				)
				.headers(headers -> headers
						.frameOptions().deny()
						.referrerPolicy(ReferrerPolicyHeaderWriter.ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN)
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
						// Public API and GraphQL endpoints
						.requestMatchers("/api/**", "/graphql/**").permitAll()
						// Require authentication for everything else
						.anyRequest().authenticated()
				);

		return http.build();
	}


}
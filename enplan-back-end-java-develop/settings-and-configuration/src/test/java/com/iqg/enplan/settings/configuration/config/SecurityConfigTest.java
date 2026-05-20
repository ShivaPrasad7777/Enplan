package com.iqg.enplan.settings.configuration.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.util.ReflectionTestUtils;

import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.*;

class SecurityConfigTest {

    private SecurityConfig securityConfig;

    @BeforeEach
    void setUp() {
        securityConfig = new SecurityConfig();
    }

    @Test
    @DisplayName("Test SecurityConfig instantiation")
    void testSecurityConfigInstantiation() {
        SecurityConfig config = new SecurityConfig();
        assertNotNull(config);
    }

    @Test
    @DisplayName("Test SecurityConfig has Configuration annotation")
    void testSecurityConfigHasConfigurationAnnotation() {
        assertTrue(SecurityConfig.class.isAnnotationPresent(org.springframework.context.annotation.Configuration.class));
    }

    @Test
    @DisplayName("Test SecurityConfig has EnableWebSecurity annotation")
    void testSecurityConfigHasEnableWebSecurityAnnotation() {
        assertTrue(SecurityConfig.class.isAnnotationPresent(EnableWebSecurity.class));
    }

    @Test
    @DisplayName("Test securityFilterChain method exists")
    void testSecurityFilterChainMethodExists() throws Exception {
        Method method = SecurityConfig.class.getDeclaredMethod("securityFilterChain", HttpSecurity.class);
        assertNotNull(method);
        assertTrue(method.isAnnotationPresent(org.springframework.context.annotation.Bean.class));
        assertEquals(SecurityFilterChain.class, method.getReturnType());
    }

    @Test
    @DisplayName("Test securityFilterChain method signature")
    void testSecurityFilterChainMethodSignature() throws Exception {
        Method method = SecurityConfig.class.getDeclaredMethod("securityFilterChain", HttpSecurity.class);
        assertEquals(1, method.getParameterCount());
        assertEquals(HttpSecurity.class, method.getParameterTypes()[0]);
        assertEquals(SecurityFilterChain.class, method.getReturnType());
    }

    @Test
    @DisplayName("Test securityFilterChain method throws Exception")
    void testSecurityFilterChainMethodThrowsException() throws Exception {
        Method method = SecurityConfig.class.getDeclaredMethod("securityFilterChain", HttpSecurity.class);
        Class<?>[] exceptions = method.getExceptionTypes();
        assertTrue(exceptions.length > 0);
        boolean hasException = false;
        for (Class<?> ex : exceptions) {
            if (Exception.class.isAssignableFrom(ex)) {
                hasException = true;
                break;
            }
        }
        assertTrue(hasException);
    }

    @Test
    @DisplayName("Test SecurityConfig class is public")
    void testSecurityConfigClassIsPublic() {
        assertTrue(java.lang.reflect.Modifier.isPublic(SecurityConfig.class.getModifiers()));
    }

    @Test
    @DisplayName("Test SecurityConfig has default constructor")
    void testSecurityConfigHasDefaultConstructor() {
        try {
            SecurityConfig config = new SecurityConfig();
            assertNotNull(config);
        } catch (Exception e) {
            fail("Default constructor should exist and work");
        }
    }

    @Test
    @DisplayName("Test SecurityConfig is not abstract")
    void testSecurityConfigIsNotAbstract() {
        assertFalse(java.lang.reflect.Modifier.isAbstract(SecurityConfig.class.getModifiers()));
    }

    @Test
    @DisplayName("Test SecurityConfig is not final")
    void testSecurityConfigIsNotFinal() {
        assertFalse(java.lang.reflect.Modifier.isFinal(SecurityConfig.class.getModifiers()));
    }
}


package com.iqg.enplan.entitysetup.config;

import com.iqg.enplan.entitysetup.service.EntityHierarchyService;
import com.iqg.enplan.entitysetup.service.impl.EntityHierarchyJdbcServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for ServiceConfig.
 * Tests bean creation and configuration scenarios to achieve >95% code coverage.
 */
@ExtendWith(MockitoExtension.class)
class ServiceConfigTest {

    @Mock
    private EntityHierarchyJdbcServiceImpl jdbcService;

    private ServiceConfig serviceConfig = new ServiceConfig();

    // ==================== entityHierarchyService Bean Tests ====================

    @Test
    void entityHierarchyService_WithValidJdbcService_Success() {
        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result);
        assertEquals(jdbcService, result);
        assertTrue(result instanceof EntityHierarchyJdbcServiceImpl);
    }

    @Test
    void entityHierarchyService_WithNullJdbcService_Success() {
        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(null);

        // Assert
        assertNull(result);
    }

    @Test
    void entityHierarchyService_BeanIsCreated_Success() {
        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result);
        assertTrue(result instanceof EntityHierarchyService);
    }

    @Test
    void entityHierarchyService_BeanHasCorrectType_Success() {
        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result);
        assertEquals(jdbcService, result);
        // Check that it's the correct type, but don't expect exact class match due to Mockito
        assertTrue(result instanceof EntityHierarchyJdbcServiceImpl);
    }

    @Test
    void entityHierarchyService_ReturnsSameInstance_Success() {
        // Act
        EntityHierarchyService result1 = serviceConfig.entityHierarchyService(jdbcService);
        EntityHierarchyService result2 = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result1);
        assertNotNull(result2);
        assertEquals(result1, result2);
        assertSame(result1, result2);
    }

    // ==================== Configuration Class Tests ====================

    @Test
    void serviceConfig_ClassIsAnnotated_Success() {
        // Act & Assert
        assertTrue(ServiceConfig.class.isAnnotationPresent(org.springframework.context.annotation.Configuration.class));
    }

    @Test
    void serviceConfig_BeanMethodIsAnnotated_Success() throws NoSuchMethodException {
        // Arrange
        var method = ServiceConfig.class.getMethod("entityHierarchyService", EntityHierarchyJdbcServiceImpl.class);

        // Act & Assert
        assertTrue(method.isAnnotationPresent(org.springframework.context.annotation.Bean.class));
    }

    @Test
    void serviceConfig_PrimaryAnnotationPresent_Success() throws NoSuchMethodException {
        // Arrange
        var method = ServiceConfig.class.getMethod("entityHierarchyService", EntityHierarchyJdbcServiceImpl.class);

        // Act & Assert
        assertTrue(method.isAnnotationPresent(org.springframework.context.annotation.Primary.class));
    }

    // ==================== Bean Method Signature Tests ====================

    @Test
    void entityHierarchyService_MethodAcceptsJdbcServiceParameter_Success() {
        // Act & Assert - This test verifies the method signature
        assertDoesNotThrow(() -> {
            EntityHierarchyService result = serviceConfig.entityHierarchyService(jdbcService);
            assertNotNull(result);
        });
    }

    @Test
    void entityHierarchyService_MethodReturnsCorrectType_Success() {
        // Act
        Object result = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result);
        assertTrue(result instanceof EntityHierarchyService);
    }

    // ==================== Edge Cases and Boundary Tests ====================

    @Test
    void entityHierarchyService_WithMockJdbcService_Success() {
        // Arrange
        EntityHierarchyJdbcServiceImpl mockJdbcService = mock(EntityHierarchyJdbcServiceImpl.class);

        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(mockJdbcService);

        // Assert
        assertNotNull(result);
        assertEquals(mockJdbcService, result);
        assertTrue(result instanceof EntityHierarchyJdbcServiceImpl);
    }

    @Test
    void entityHierarchyService_WithDifferentJdbcServices_Success() {
        // Arrange
        EntityHierarchyJdbcServiceImpl jdbcService1 = mock(EntityHierarchyJdbcServiceImpl.class);
        EntityHierarchyJdbcServiceImpl jdbcService2 = mock(EntityHierarchyJdbcServiceImpl.class);

        // Act
        EntityHierarchyService result1 = serviceConfig.entityHierarchyService(jdbcService1);
        EntityHierarchyService result2 = serviceConfig.entityHierarchyService(jdbcService2);

        // Assert
        assertNotNull(result1);
        assertNotNull(result2);
        assertEquals(jdbcService1, result1);
        assertEquals(jdbcService2, result2);
        assertNotEquals(result1, result2);
    }

    @Test
    void entityHierarchyService_BeanMethodReturnsCorrectInterface_Success() {
        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result);
        assertTrue(EntityHierarchyService.class.isAssignableFrom(result.getClass()));
    }

    // ==================== Integration Style Tests ====================

    @Test
    void entityHierarchyService_CanBeUsedAsService_Success() {
        // Arrange
        EntityHierarchyService service = serviceConfig.entityHierarchyService(jdbcService);

        // Act & Assert - Verify the service is properly configured
        assertNotNull(service);
        assertTrue(service instanceof EntityHierarchyJdbcServiceImpl);
    }

    @Test
    void entityHierarchyService_ConfigurationIsValid_Success() {
        // Act
        EntityHierarchyService service = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(service);
        // Verify the service is ready for use
        assertDoesNotThrow(() -> {
            // This would normally call service methods, but we're just verifying the bean is created
            assertTrue(service instanceof EntityHierarchyJdbcServiceImpl);
        });
    }

    // ==================== Annotation Verification Tests ====================

    @Test
    void serviceConfig_ConfigurationAnnotationHasCorrectValue_Success() {
        // Act & Assert
        var annotation = ServiceConfig.class.getAnnotation(org.springframework.context.annotation.Configuration.class);
        assertNotNull(annotation);
    }

    @Test
    void serviceConfig_BeanAnnotationHasCorrectValue_Success() throws NoSuchMethodException {
        // Arrange
        var method = ServiceConfig.class.getMethod("entityHierarchyService", EntityHierarchyJdbcServiceImpl.class);

        // Act & Assert
        var annotation = method.getAnnotation(org.springframework.context.annotation.Bean.class);
        assertNotNull(annotation);
    }

    @Test
    void serviceConfig_PrimaryAnnotationHasCorrectValue_Success() throws NoSuchMethodException {
        // Arrange
        var method = ServiceConfig.class.getMethod("entityHierarchyService", EntityHierarchyJdbcServiceImpl.class);

        // Act & Assert
        var annotation = method.getAnnotation(org.springframework.context.annotation.Primary.class);
        assertNotNull(annotation);
    }

    // ==================== Method Behavior Tests ====================

    @Test
    void entityHierarchyService_MethodIsIdempotent_Success() {
        // Act
        EntityHierarchyService result1 = serviceConfig.entityHierarchyService(jdbcService);
        EntityHierarchyService result2 = serviceConfig.entityHierarchyService(jdbcService);
        EntityHierarchyService result3 = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result1);
        assertNotNull(result2);
        assertNotNull(result3);
        assertEquals(result1, result2);
        assertEquals(result2, result3);
        assertEquals(result1, result3);
    }

    @Test
    void entityHierarchyService_MethodPreservesReference_Success() {
        // Act
        EntityHierarchyService result = serviceConfig.entityHierarchyService(jdbcService);

        // Assert
        assertNotNull(result);
        assertSame(jdbcService, result);
    }
}

package com.iqg.enplan.entitysetup.config;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import javax.sql.DataSource;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for JdbcConfig.
 * Tests bean creation and configuration scenarios to achieve >95% code coverage.
 */
@ExtendWith(MockitoExtension.class)
class JdbcConfigTest {

    @Mock
    private DataSource dataSource;

    private JdbcConfig jdbcConfig = new JdbcConfig();

    // ==================== jdbcTemplate Bean Tests ====================

    @Test
    void jdbcTemplate_WithValidDataSource_Success() {
        // Act
        JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(dataSource);

        // Assert
        assertNotNull(jdbcTemplate);
        assertEquals(dataSource, jdbcTemplate.getDataSource());
    }

    @Test
    void jdbcTemplate_WithNullDataSource_Success() {
        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> {
            jdbcConfig.jdbcTemplate(null);
        });
    }

    @Test
    void jdbcTemplate_WithMockDataSource_Success() {
        // Arrange
        DataSource mockDataSource = mock(DataSource.class);

        // Act
        JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(mockDataSource);

        // Assert
        assertNotNull(jdbcTemplate);
        assertEquals(mockDataSource, jdbcTemplate.getDataSource());
    }

    @Test
    void jdbcTemplate_BeanIsCreated_Success() {
        // Act
        JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(dataSource);

        // Assert
        assertNotNull(jdbcTemplate);
        assertTrue(jdbcTemplate instanceof JdbcTemplate);
    }

    @Test
    void jdbcTemplate_BeanHasCorrectType_Success() {
        // Act
        JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(dataSource);

        // Assert
        assertNotNull(jdbcTemplate);
        assertEquals(JdbcTemplate.class, jdbcTemplate.getClass());
    }

    // ==================== Configuration Class Tests ====================

    @Test
    void jdbcConfig_ClassIsAnnotated_Success() {
        // Act & Assert
        assertTrue(JdbcConfig.class.isAnnotationPresent(org.springframework.context.annotation.Configuration.class));
    }

    @Test
    void jdbcConfig_BeanMethodIsAnnotated_Success() throws NoSuchMethodException {
        // Arrange
        var method = JdbcConfig.class.getMethod("jdbcTemplate", DataSource.class);

        // Act & Assert
        assertTrue(method.isAnnotationPresent(org.springframework.context.annotation.Bean.class));
    }

    // ==================== Edge Cases and Boundary Tests ====================

    @Test
    void jdbcTemplate_MultipleCallsWithSameDataSource_Success() {
        // Act
        JdbcTemplate jdbcTemplate1 = jdbcConfig.jdbcTemplate(dataSource);
        JdbcTemplate jdbcTemplate2 = jdbcConfig.jdbcTemplate(dataSource);

        // Assert
        assertNotNull(jdbcTemplate1);
        assertNotNull(jdbcTemplate2);
        assertEquals(dataSource, jdbcTemplate1.getDataSource());
        assertEquals(dataSource, jdbcTemplate2.getDataSource());
    }

    @Test
    void jdbcTemplate_WithDifferentDataSources_Success() {
        // Arrange
        DataSource dataSource1 = mock(DataSource.class);
        DataSource dataSource2 = mock(DataSource.class);

        // Act
        JdbcTemplate jdbcTemplate1 = jdbcConfig.jdbcTemplate(dataSource1);
        JdbcTemplate jdbcTemplate2 = jdbcConfig.jdbcTemplate(dataSource2);

        // Assert
        assertNotNull(jdbcTemplate1);
        assertNotNull(jdbcTemplate2);
        assertEquals(dataSource1, jdbcTemplate1.getDataSource());
        assertEquals(dataSource2, jdbcTemplate2.getDataSource());
        assertNotEquals(jdbcTemplate1.getDataSource(), jdbcTemplate2.getDataSource());
    }

    @Test
    void jdbcTemplate_BeanMethodReturnsCorrectType_Success() {
        // Act
        Object result = jdbcConfig.jdbcTemplate(dataSource);

        // Assert
        assertNotNull(result);
        assertTrue(result instanceof JdbcTemplate);
    }

    @Test
    void jdbcTemplate_BeanMethodAcceptsDataSourceParameter_Success() {
        // Act & Assert - This test verifies the method signature
        assertDoesNotThrow(() -> {
            JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(dataSource);
            assertNotNull(jdbcTemplate);
        });
    }

    // ==================== Integration Style Tests ====================

    @Test
    void jdbcTemplate_CanBeUsedForQueries_Success() {
        // Arrange
        JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(dataSource);

        // Act & Assert - Verify the JdbcTemplate is properly configured
        assertNotNull(jdbcTemplate);
        assertSame(dataSource, jdbcTemplate.getDataSource());
    }

    @Test
    void jdbcTemplate_ConfigurationIsValid_Success() {
        // Act
        JdbcTemplate jdbcTemplate = jdbcConfig.jdbcTemplate(dataSource);

        // Assert
        assertNotNull(jdbcTemplate);
        // Verify the JdbcTemplate is ready for use
        assertDoesNotThrow(() -> jdbcTemplate.getDataSource());
    }
}

package com.iqg.enplan.commons.converter;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * Unit tests for AbstractHierarchyConverter.
 * Tests common functionality including cycle detection, utility methods, and conversion logic.
 */
@ExtendWith(MockitoExtension.class)
class AbstractHierarchyConverterTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    private TestHierarchyConverter converter;
    private static final String TEST_SQL = "SELECT * FROM test_table WHERE id = ?";

    // Concrete implementation for testing
    private static class TestHierarchyConverter extends AbstractHierarchyConverter<TestDto> {
        public TestHierarchyConverter(JdbcTemplate jdbcTemplate, String entityDataSql) {
            super(jdbcTemplate, entityDataSql);
        }

        @Override
        protected TestDto buildDto(Map<String, Object> entityRow) {
            return new TestDto("TestDTO-" + entityRow.get("id"));
        }

        @Override
        protected void addParent(TestDto dto, TestDto parent) {
            dto.addParent(parent);
        }

        @Override
        public TestDto createSimpleDto(Long userId) {
            return new TestDto("SimpleDTO-" + userId);
        }
    }

    // Simple DTO for testing
    private static class TestDto {
        private final String value;
        private final List<TestDto> parents = new ArrayList<>();

        public TestDto(String value) {
            this.value = value;
        }

        public void addParent(TestDto parent) {
            parents.add(parent);
        }

        public String getValue() {
            return value;
        }

        public List<TestDto> getParents() {
            return parents;
        }
    }

    @BeforeEach
    void setUp() {
        converter = new TestHierarchyConverter(jdbcTemplate, TEST_SQL);
    }

    @Test
    @DisplayName("Test fetchEntityData - Success")
    void fetchEntityData_Success() {
        // Arrange
        Long entityId = 1L;
        Map<String, Object> expectedData = new HashMap<>();
        expectedData.put("id", entityId);
        expectedData.put("name", "Test Entity");
        when(jdbcTemplate.queryForMap(TEST_SQL, entityId)).thenReturn(expectedData);

        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("fetchEntityData", Long.class);
            method.setAccessible(true);
            Map<String, Object> result = (Map<String, Object>) method.invoke(converter, entityId);

            // Assert
            assertNotNull(result);
            assertEquals(entityId, result.get("id"));
            verify(jdbcTemplate).queryForMap(TEST_SQL, entityId);
        } catch (Exception e) {
            fail("Failed to invoke fetchEntityData: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test isCycleDetected - Cycle Found")
    void isCycleDetected_CycleFound() {
        // Arrange
        Long entityId = 1L;
        Set<Long> visited = new HashSet<>();
        visited.add(entityId);

        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("isCycleDetected", Long.class, Set.class);
            method.setAccessible(true);
            boolean result = (Boolean) method.invoke(converter, entityId, visited);

            // Assert
            assertTrue(result);
        } catch (Exception e) {
            fail("Failed to invoke isCycleDetected: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test isCycleDetected - No Cycle")
    void isCycleDetected_NoCycle() {
        // Arrange
        Long entityId = 1L;
        Set<Long> visited = new HashSet<>();

        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("isCycleDetected", Long.class, Set.class);
            method.setAccessible(true);
            boolean result = (Boolean) method.invoke(converter, entityId, visited);

            // Assert
            assertFalse(result);
        } catch (Exception e) {
            fail("Failed to invoke isCycleDetected: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test markVisited - Success")
    void markVisited_Success() {
        // Arrange
        Long entityId = 1L;
        Set<Long> visited = new HashSet<>();

        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("markVisited", Long.class, Set.class);
            method.setAccessible(true);
            method.invoke(converter, entityId, visited);

            // Assert
            assertTrue(visited.contains(entityId));
        } catch (Exception e) {
            fail("Failed to invoke markVisited: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test unmarkVisited - Success")
    void unmarkVisited_Success() {
        // Arrange
        Long entityId = 1L;
        Set<Long> visited = new HashSet<>();
        visited.add(entityId);

        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("unmarkVisited", Long.class, Set.class);
            method.setAccessible(true);
            method.invoke(converter, entityId, visited);

            // Assert
            assertFalse(visited.contains(entityId));
        } catch (Exception e) {
            fail("Failed to invoke unmarkVisited: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getStringValue - Non-null Value")
    void getStringValue_NonNullValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getStringValue", Object.class);
            method.setAccessible(true);
            String result = (String) method.invoke(converter, "test");

            // Assert
            assertEquals("test", result);
        } catch (Exception e) {
            fail("Failed to invoke getStringValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getStringValue - Null Value")
    void getStringValue_NullValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getStringValue", Object.class);
            method.setAccessible(true);
            String result = (String) method.invoke(converter, (Object) null);

            // Assert
            assertEquals("", result);
        } catch (Exception e) {
            fail("Failed to invoke getStringValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getStringValue - Integer Value")
    void getStringValue_IntegerValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getStringValue", Object.class);
            method.setAccessible(true);
            String result = (String) method.invoke(converter, 123);

            // Assert
            assertEquals("123", result);
        } catch (Exception e) {
            fail("Failed to invoke getStringValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getLongValue - Long Value")
    void getLongValue_LongValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, 100L);

            // Assert
            assertEquals(100L, result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getLongValue - Integer Value")
    void getLongValue_IntegerValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, 100);

            // Assert
            assertEquals(100L, result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getLongValue - String Value")
    void getLongValue_StringValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, "200");

            // Assert
            assertEquals(200L, result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getLongValue - Null Value")
    void getLongValue_NullValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, (Object) null);

            // Assert
            assertNull(result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getLongValue - Invalid String")
    void getLongValue_InvalidString() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, "invalid");

            // Assert
            assertNull(result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getBooleanValue - Boolean True")
    void getBooleanValue_BooleanTrue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getBooleanValue", Object.class);
            method.setAccessible(true);
            Boolean result = (Boolean) method.invoke(converter, true);

            // Assert
            assertTrue(result);
        } catch (Exception e) {
            fail("Failed to invoke getBooleanValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getBooleanValue - Boolean False")
    void getBooleanValue_BooleanFalse() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getBooleanValue", Object.class);
            method.setAccessible(true);
            Boolean result = (Boolean) method.invoke(converter, false);

            // Assert
            assertFalse(result);
        } catch (Exception e) {
            fail("Failed to invoke getBooleanValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getBooleanValue - String True")
    void getBooleanValue_StringTrue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getBooleanValue", Object.class);
            method.setAccessible(true);
            Boolean result = (Boolean) method.invoke(converter, "true");

            // Assert
            assertTrue(result);
        } catch (Exception e) {
            fail("Failed to invoke getBooleanValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getBooleanValue - String False")
    void getBooleanValue_StringFalse() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getBooleanValue", Object.class);
            method.setAccessible(true);
            Boolean result = (Boolean) method.invoke(converter, "false");

            // Assert
            assertFalse(result);
        } catch (Exception e) {
            fail("Failed to invoke getBooleanValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getBooleanValue - Null Value")
    void getBooleanValue_NullValue() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getBooleanValue", Object.class);
            method.setAccessible(true);
            Boolean result = (Boolean) method.invoke(converter, (Object) null);

            // Assert
            assertFalse(result);
        } catch (Exception e) {
            fail("Failed to invoke getBooleanValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getBooleanValue - Other Type")
    void getBooleanValue_OtherType() {
        // Act - Using reflection to access protected method
        try {
            java.lang.reflect.Method method = AbstractHierarchyConverter.class.getDeclaredMethod("getBooleanValue", Object.class);
            method.setAccessible(true);
            Boolean result = (Boolean) method.invoke(converter, 123);

            // Assert
            assertFalse(result);
        } catch (Exception e) {
            fail("Failed to invoke getBooleanValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test convert - Null DTO")
    void convert_NullDto() {
        // Act
        TestDto result = converter.convert(null, new HashSet<>());

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convert - DTO with Null ID")
    void convert_DtoWithNullId() {
        // Arrange
        GenericHierarchyDto dto = GenericHierarchyDto.builder().id(null).build();

        // Act
        TestDto result = converter.convert(dto, new HashSet<>());

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convert - Cycle Detected")
    void convert_CycleDetected() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        visited.add(entityId);

        // Act
        TestDto result = converter.convert(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals("SimpleDTO-1", result.getValue());
    }

    @Test
    @DisplayName("Test convert - Success with No Parents")
    void convert_SuccessNoParents() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> entityRow = new HashMap<>();
        entityRow.put("id", entityId);
        when(jdbcTemplate.queryForMap(TEST_SQL, entityId)).thenReturn(entityRow);

        // Act
        TestDto result = converter.convert(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals("TestDTO-1", result.getValue());
        assertTrue(visited.isEmpty()); // Should be unmarked after conversion
    }

    @Test
    @DisplayName("Test convert - Success with Parents")
    void convert_SuccessWithParents() {
        // Arrange
        Long entityId = 1L;
        Long parentId = 2L;
        GenericHierarchyDto parent = GenericHierarchyDto.builder()
                .id(parentId)
                .parents(new ArrayList<>())
                .build();
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(List.of(parent))
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> entityRow = new HashMap<>();
        entityRow.put("id", entityId);
        Map<String, Object> parentRow = new HashMap<>();
        parentRow.put("id", parentId);
        when(jdbcTemplate.queryForMap(TEST_SQL, entityId)).thenReturn(entityRow);
        when(jdbcTemplate.queryForMap(TEST_SQL, parentId)).thenReturn(parentRow);

        // Act
        TestDto result = converter.convert(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals("TestDTO-1", result.getValue());
        assertFalse(result.getParents().isEmpty());
        verify(jdbcTemplate, times(2)).queryForMap(anyString(), any());
    }

    @Test
    @DisplayName("Test convert - Exception Handling")
    void convert_ExceptionHandling() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(TEST_SQL, entityId)).thenThrow(new RuntimeException("Database error"));

        // Act
        TestDto result = converter.convert(dto, visited);

        // Assert
        assertNull(result);
        assertTrue(visited.isEmpty()); // Should be unmarked even on exception
    }

    @Test
    @DisplayName("Test convert - Parent with Null ID")
    void convert_ParentWithNullId() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto parent = GenericHierarchyDto.builder()
                .id(null)
                .parents(new ArrayList<>())
                .build();
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(List.of(parent))
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> entityRow = new HashMap<>();
        entityRow.put("id", entityId);
        when(jdbcTemplate.queryForMap(TEST_SQL, entityId)).thenReturn(entityRow);

        // Act
        TestDto result = converter.convert(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals("TestDTO-1", result.getValue());
        assertTrue(result.getParents().isEmpty()); // Parent with null ID should not be added
        verify(jdbcTemplate, times(1)).queryForMap(anyString(), any()); // Only called once for main entity
    }

    @Test
    @DisplayName("Test convert - Parent Conversion Returns Null")
    void convert_ParentConversionReturnsNull() {
        // Arrange
        Long entityId = 1L;
        Long parentId = 2L;
        GenericHierarchyDto parent = GenericHierarchyDto.builder()
                .id(parentId)
                .parents(new ArrayList<>())
                .build();
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(List.of(parent))
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> entityRow = new HashMap<>();
        entityRow.put("id", entityId);
        when(jdbcTemplate.queryForMap(TEST_SQL, entityId)).thenReturn(entityRow);
        when(jdbcTemplate.queryForMap(TEST_SQL, parentId)).thenThrow(new RuntimeException("Parent error"));

        // Act
        TestDto result = converter.convert(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals("TestDTO-1", result.getValue());
        assertTrue(result.getParents().isEmpty()); // Parent conversion failed, so no parent added
        verify(jdbcTemplate, times(2)).queryForMap(anyString(), any());
    }
}


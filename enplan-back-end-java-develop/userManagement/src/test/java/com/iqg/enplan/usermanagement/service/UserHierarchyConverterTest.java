package com.iqg.enplan.usermanagement.service;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserDottedProjectManagerHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserReportingHierarchyDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Unit tests for UserHierarchyConverter.
 * Tests conversion logic, cycle detection, and utility methods.
 */
@ExtendWith(MockitoExtension.class)
class UserHierarchyConverterTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    private UserHierarchyConverter converter;

    @BeforeEach
    void setUp() {
        converter = new UserHierarchyConverter(jdbcTemplate);
    }

    @Test
    @DisplayName("Test fetchUserData - Success")
    void fetchUserData_Success() {
        // Arrange
        Long userId = 1L;
        Map<String, Object> expectedData = new HashMap<>();
        expectedData.put("id", userId);
        expectedData.put("firstname", "John");
        expectedData.put("lastname", "Doe");
        when(jdbcTemplate.queryForMap(anyString(), eq(userId))).thenReturn(expectedData);

        // Act
        Map<String, Object> result = converter.fetchUserData(userId);

        // Assert
        assertNotNull(result);
        assertEquals(userId, result.get("id"));
        verify(jdbcTemplate).queryForMap(anyString(), eq(userId));
    }

    @Test
    @DisplayName("Test extractUserData - Success")
    void extractUserData_Success() {
        // Arrange
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", 1L);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");

        // Act
        UserHierarchyConverter.UserData result = converter.extractUserData(userRow);

        // Assert
        assertNotNull(result);
        assertEquals("John", result.firstName);
        assertEquals("Doe", result.lastName);
        assertEquals("John Doe", result.fullName);
        assertEquals("Manager", result.role);
        assertEquals("IT", result.department);
    }

    @Test
    @DisplayName("Test extractUserData - Null Values")
    void extractUserData_NullValues() {
        // Arrange
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", 1L);
        userRow.put("firstname", null);
        userRow.put("lastname", null);
        userRow.put("role", null);
        userRow.put("department", null);

        // Act
        UserHierarchyConverter.UserData result = converter.extractUserData(userRow);

        // Assert
        assertNotNull(result);
        assertEquals("", result.firstName);
        assertEquals("", result.lastName);
        assertEquals("", result.fullName);
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - Null DTO")
    void convertToSimplifiedHierarchy_NullDto() {
        // Act
        String result = converter.convertToSimplifiedHierarchy(
            null,
            new HashSet<>(),
            (id, fn, ln, full, r, d) -> "test",
            (dto, parent) -> {},
            userId -> "simple",
            (dto, visited) -> "parent"
        );

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - DTO with Null ID")
    void convertToSimplifiedHierarchy_DtoWithNullId() {
        // Arrange
        GenericHierarchyDto dto = GenericHierarchyDto.builder().id(null).build();

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            new HashSet<>(),
            (id, fn, ln, full, r, d) -> "test",
            (dto1, parent) -> {},
            userId -> "simple",
            (dto1, visited) -> "parent"
        );

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - Cycle Detected")
    void convertToSimplifiedHierarchy_CycleDetected() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        visited.add(entityId);

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            visited,
            (id, fn, ln, full, r, d) -> "test",
            (dto1, parent) -> {},
            userId -> "simple-" + userId,
            (dto1, visited1) -> "parent"
        );

        // Assert
        assertEquals("simple-1", result);
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - Success")
    void convertToSimplifiedHierarchy_Success() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            visited,
            (id, fn, ln, full, r, d) -> fn + " " + ln,
            (dto1, parent) -> {},
            userId -> "simple",
            (dto1, visited1) -> "parent"
        );

        // Assert
        assertEquals("John Doe", result);
        assertTrue(visited.isEmpty()); // Should be unmarked after conversion
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - Exception Handling")
    void convertToSimplifiedHierarchy_ExceptionHandling() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenThrow(new RuntimeException("Database error"));

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            visited,
            (id, fn, ln, full, r, d) -> "test",
            (dto1, parent) -> {},
            userId -> "simple",
            (dto1, visited1) -> "parent"
        );

        // Assert
        assertNull(result);
        assertTrue(visited.isEmpty()); // Should be unmarked even on exception
    }

    @Test
    @DisplayName("Test createSimpleDto - Success")
    void createSimpleDto_Success() {
        // Arrange
        Long userId = 1L;
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", userId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(userId))).thenReturn(userRow);

        // Act
        String result = converter.createSimpleDto(userId, (id, fn, ln, full, r, d) -> fn + " " + ln);

        // Assert
        assertEquals("John Doe", result);
    }

    @Test
    @DisplayName("Test createSimpleDto - Exception Handling")
    void createSimpleDto_ExceptionHandling() {
        // Arrange
        Long userId = 1L;
        when(jdbcTemplate.queryForMap(anyString(), eq(userId))).thenThrow(new RuntimeException("Database error"));

        // Act
        String result = converter.createSimpleDto(userId, (id, fn, ln, full, r, d) -> "test");

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convertToReportingHierarchy - Success")
    void convertToReportingHierarchy_Success() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        UserReportingHierarchyDto result = converter.convertToReportingHierarchy(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
        assertEquals("John Doe", result.getFullName());
    }

    @Test
    @DisplayName("Test convertToDottedProjectManagerHierarchy - Success")
    void convertToDottedProjectManagerHierarchy_Success() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        UserDottedProjectManagerHierarchyDto result = converter.convertToDottedProjectManagerHierarchy(dto, visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Null DTO")
    void convertToCombinedHierarchy_NullDto() {
        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(null, "reportingmanager", new HashSet<>());

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - DTO with Null ID")
    void convertToCombinedHierarchy_DtoWithNullId() {
        // Arrange
        GenericHierarchyDto dto = GenericHierarchyDto.builder().id(null).build();

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "reportingmanager", new HashSet<>());

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Cycle Detected")
    void convertToCombinedHierarchy_CycleDetected() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        visited.add(entityId);
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Reporting Manager Type")
    void convertToCombinedHierarchy_ReportingManagerType() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        
        Map<String, Object> parentRow = new HashMap<>();
        parentRow.put("id", parentId);
        parentRow.put("firstname", "Jane");
        parentRow.put("lastname", "Smith");
        parentRow.put("role", "Director");
        parentRow.put("department", "IT");
        
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);
        when(jdbcTemplate.queryForMap(anyString(), eq(parentId))).thenReturn(parentRow);

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertFalse(result.getReportingManager().isEmpty());
        assertTrue(result.getDottedProjectManager().isEmpty());
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Dotted Project Manager Type")
    void convertToCombinedHierarchy_DottedProjectManagerType() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        
        Map<String, Object> parentRow = new HashMap<>();
        parentRow.put("id", parentId);
        parentRow.put("firstname", "Jane");
        parentRow.put("lastname", "Smith");
        parentRow.put("role", "Director");
        parentRow.put("department", "IT");
        
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);
        when(jdbcTemplate.queryForMap(anyString(), eq(parentId))).thenReturn(parentRow);

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "dottedorprojectmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertTrue(result.getReportingManager().isEmpty());
        assertFalse(result.getDottedProjectManager().isEmpty());
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Exception Handling")
    void convertToCombinedHierarchy_ExceptionHandling() {
        // Arrange
        Long entityId = 1L;
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(entityId)
                .parents(new ArrayList<>())
                .build();
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenThrow(new RuntimeException("Database error"));

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "reportingmanager", visited);

        // Assert
        assertNull(result);
        assertTrue(visited.isEmpty()); // Should be unmarked even on exception
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - With Parents")
    void convertToSimplifiedHierarchy_WithParents() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);
        // Parent converter is a lambda, so no need to stub parent row fetch

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            visited,
            (id, fn, ln, full, r, d) -> fn + " " + ln,
            (dto1, parent1) -> {},
            userId -> "simple",
            (dto1, visited1) -> {
                if (dto1.getId().equals(parentId)) {
                    return "Jane Smith";
                }
                return null;
            }
        );

        // Assert
        assertEquals("John Doe", result);
        assertTrue(visited.isEmpty());
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - Parent with Null ID")
    void convertToSimplifiedHierarchy_ParentWithNullId() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            visited,
            (id, fn, ln, full, r, d) -> fn + " " + ln,
            (dto1, parent1) -> {},
            userId -> "simple",
            (dto1, visited1) -> "parent"
        );

        // Assert
        assertEquals("John Doe", result);
    }

    @Test
    @DisplayName("Test convertToSimplifiedHierarchy - Parent Conversion Returns Null")
    void convertToSimplifiedHierarchy_ParentConversionReturnsNull() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        String result = converter.convertToSimplifiedHierarchy(
            dto,
            visited,
            (id, fn, ln, full, r, d) -> fn + " " + ln,
            (dto1, parent1) -> {},
            userId -> "simple",
            (dto1, visited1) -> null // Parent conversion returns null
        );

        // Assert
        assertEquals("John Doe", result);
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Parent with Null ID")
    void convertToCombinedHierarchy_ParentWithNullId() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertTrue(result.getReportingManager().isEmpty());
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Parent Conversion Returns Null")
    void convertToCombinedHierarchy_ParentConversionReturnsNull() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);
        when(jdbcTemplate.queryForMap(anyString(), eq(parentId))).thenThrow(new RuntimeException("Parent error"));

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertTrue(result.getReportingManager().isEmpty());
    }

    @Test
    @DisplayName("Test convertToCombinedHierarchy - Unknown Hierarchy Type")
    void convertToCombinedHierarchy_UnknownHierarchyType() {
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
        
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", entityId);
        userRow.put("firstname", "John");
        userRow.put("lastname", "Doe");
        userRow.put("role", "Manager");
        userRow.put("department", "IT");
        
        Map<String, Object> parentRow = new HashMap<>();
        parentRow.put("id", parentId);
        parentRow.put("firstname", "Jane");
        parentRow.put("lastname", "Smith");
        parentRow.put("role", "Director");
        parentRow.put("department", "IT");
        
        when(jdbcTemplate.queryForMap(anyString(), eq(entityId))).thenReturn(userRow);
        when(jdbcTemplate.queryForMap(anyString(), eq(parentId))).thenReturn(parentRow);

        // Act
        UserCombinedHierarchyDto result = converter.convertToCombinedHierarchy(dto, "unknown", visited);

        // Assert
        assertNotNull(result);
        assertEquals(entityId, result.getId());
        assertTrue(result.getReportingManager().isEmpty());
        assertTrue(result.getDottedProjectManager().isEmpty());
    }

    @Test
    @DisplayName("Test getLongValue - Integer Value")
    void getLongValue_IntegerValue() {
        // Arrange
        Map<String, Object> userRow = new HashMap<>();
        userRow.put("id", 100); // Integer instead of Long

        // Act - Use reflection to test private method
        try {
            java.lang.reflect.Method method = UserHierarchyConverter.class.getDeclaredMethod(
                "getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, userRow.get("id"));

            // Assert
            assertEquals(100L, result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test getLongValue - Invalid String")
    void getLongValue_InvalidString() {
        // Act - Use reflection to test private method
        try {
            java.lang.reflect.Method method = UserHierarchyConverter.class.getDeclaredMethod(
                "getLongValue", Object.class);
            method.setAccessible(true);
            Long result = (Long) method.invoke(converter, "invalid");

            // Assert
            assertNull(result);
        } catch (Exception e) {
            fail("Failed to invoke getLongValue: " + e.getMessage());
        }
    }

    @Test
    @DisplayName("Test UserData - Constructor and Fields")
    void userData_ConstructorAndFields() {
        // Arrange
        Object id = 1L;
        String firstName = "John";
        String lastName = "Doe";
        String fullName = "John Doe";
        String role = "Manager";
        String department = "IT";

        // Act
        UserHierarchyConverter.UserData userData = new UserHierarchyConverter.UserData(
            id, firstName, lastName, fullName, role, department);

        // Assert
        assertEquals(id, userData.id);
        assertEquals(firstName, userData.firstName);
        assertEquals(lastName, userData.lastName);
        assertEquals(fullName, userData.fullName);
        assertEquals(role, userData.role);
        assertEquals(department, userData.department);
    }
}


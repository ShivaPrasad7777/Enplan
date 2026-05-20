package com.iqg.enplan.usermanagement.converter;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserReportingHierarchyDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * Comprehensive unit tests for UserReportingHierarchyConverter.
 * Tests conversion logic, cycle detection, and error handling to achieve 100% code coverage.
 */
@ExtendWith(MockitoExtension.class)
class UserReportingHierarchyConverterTest {

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private UserReportingHierarchyConverter converter;

    private GenericHierarchyDto sampleGenericDto;
    private Map<String, Object> sampleUserRow;

    @BeforeEach
    void setUp() {
        sampleGenericDto = new GenericHierarchyDto();
        sampleGenericDto.setId(1L);
        sampleGenericDto.setDisplayName("John Doe");
        sampleGenericDto.setParents(new ArrayList<>());
        sampleGenericDto.setChildren(new ArrayList<>());

        sampleUserRow = new HashMap<>();
        sampleUserRow.put("id", 1L);
        sampleUserRow.put("firstname", "John");
        sampleUserRow.put("lastname", "Doe");
        sampleUserRow.put("role", "Manager");
        sampleUserRow.put("department", "IT");
    }

    @Test
    @DisplayName("Test convert - Success with No Parents")
    void convert_Success_NoParents() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(sampleUserRow);

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
        assertEquals("John Doe", result.getFullName());
        assertEquals("Manager", result.getRole());
        assertEquals("IT", result.getDepartment());
        assertNotNull(result.getReportingManager());
        assertTrue(result.getReportingManager().isEmpty());
        assertTrue(visited.isEmpty()); // Should be removed after processing
    }

    @Test
    @DisplayName("Test convert - Success with Parents")
    void convert_Success_WithParents() {
        // Arrange
        GenericHierarchyDto parentDto = new GenericHierarchyDto();
        parentDto.setId(2L);
        parentDto.setParents(new ArrayList<>());
        parentDto.setChildren(new ArrayList<>());

        sampleGenericDto.getParents().add(parentDto);

        Set<Long> visited = new HashSet<>();
        
        Map<String, Object> parentUserRow = new HashMap<>();
        parentUserRow.put("id", 2L);
        parentUserRow.put("firstname", "Jane");
        parentUserRow.put("lastname", "Smith");
        parentUserRow.put("role", "Director");
        parentUserRow.put("department", "IT");

        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(sampleUserRow);
        when(jdbcTemplate.queryForMap(anyString(), eq(2L))).thenReturn(parentUserRow);

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertNotNull(result.getReportingManager());
        assertEquals(1, result.getReportingManager().size());
        assertEquals(2L, result.getReportingManager().get(0).getId());
        assertEquals("Jane", result.getReportingManager().get(0).getFirstName());
    }

    @Test
    @DisplayName("Test convert - Null Generic DTO")
    void convert_NullGenericDto() {
        // Arrange
        Set<Long> visited = new HashSet<>();

        // Act
        UserReportingHierarchyDto result = converter.convert(null, visited);

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convert - Null ID")
    void convert_NullId() {
        // Arrange
        GenericHierarchyDto dtoWithNullId = new GenericHierarchyDto();
        dtoWithNullId.setId(null);
        Set<Long> visited = new HashSet<>();

        // Act
        UserReportingHierarchyDto result = converter.convert(dtoWithNullId, visited);

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convert - Cycle Detection")
    void convert_CycleDetected() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        visited.add(1L); // Already visited

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result); // Should return simple DTO
        verify(jdbcTemplate).queryForMap(anyString(), eq(1L)); // Should call createSimpleDto
    }

    @Test
    @DisplayName("Test convert - Database Exception")
    void convert_DatabaseException() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(1L)))
                .thenThrow(new RuntimeException("Database error"));

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNull(result);
        assertTrue(visited.isEmpty()); // Should be cleaned up
    }

    @Test
    @DisplayName("Test convert - Null Parent in List")
    void convert_NullParentInList() {
        // Arrange
        sampleGenericDto.getParents().add(null);
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(sampleUserRow);

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result);
        assertTrue(result.getReportingManager().isEmpty()); // Null parent should be skipped
    }

    @Test
    @DisplayName("Test convert - Parent with Null ID")
    void convert_ParentWithNullId() {
        // Arrange
        GenericHierarchyDto parentWithNullId = new GenericHierarchyDto();
        parentWithNullId.setId(null);
        sampleGenericDto.getParents().add(parentWithNullId);
        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(sampleUserRow);

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result);
        assertTrue(result.getReportingManager().isEmpty()); // Parent with null ID should be skipped
    }

    @Test
    @DisplayName("Test createSimpleDto - Success")
    void createSimpleDto_Success() {
        // Arrange
        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(sampleUserRow);

        // Act
        UserReportingHierarchyDto result = converter.createSimpleDto(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
        assertEquals("John Doe", result.getFullName());
        assertEquals("Manager", result.getRole());
        assertEquals("IT", result.getDepartment());
        assertNotNull(result.getReportingManager());
        assertTrue(result.getReportingManager().isEmpty());
    }

    @Test
    @DisplayName("Test createSimpleDto - Database Exception")
    void createSimpleDto_DatabaseException() {
        // Arrange
        when(jdbcTemplate.queryForMap(anyString(), eq(1L)))
                .thenThrow(new RuntimeException("Database error"));

        // Act
        UserReportingHierarchyDto result = converter.createSimpleDto(1L);

        // Assert
        assertNull(result);
    }

    @Test
    @DisplayName("Test convert - Null Values in User Row")
    void convert_NullValuesInUserRow() {
        // Arrange
        Map<String, Object> userRowWithNulls = new HashMap<>();
        userRowWithNulls.put("id", 1L);
        userRowWithNulls.put("firstname", null);
        userRowWithNulls.put("lastname", null);
        userRowWithNulls.put("role", null);
        userRowWithNulls.put("department", null);

        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(userRowWithNulls);

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("", result.getFirstName());
        assertEquals("", result.getLastName());
        assertEquals("", result.getFullName().trim());
        assertEquals("", result.getRole());
        assertEquals("", result.getDepartment());
    }

    @Test
    @DisplayName("Test convert - Integer ID in User Row")
    void convert_IntegerIdInUserRow() {
        // Arrange
        Map<String, Object> userRowWithIntegerId = new HashMap<>();
        userRowWithIntegerId.put("id", Integer.valueOf(1));
        userRowWithIntegerId.put("firstname", "John");
        userRowWithIntegerId.put("lastname", "Doe");
        userRowWithIntegerId.put("role", "Manager");
        userRowWithIntegerId.put("department", "IT");

        Set<Long> visited = new HashSet<>();
        when(jdbcTemplate.queryForMap(anyString(), eq(1L))).thenReturn(userRowWithIntegerId);

        // Act
        UserReportingHierarchyDto result = converter.convert(sampleGenericDto, visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
    }
}


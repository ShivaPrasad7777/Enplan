package com.iqg.enplan.usermanagement.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for UserReportingHierarchyDto.
 * Tests constructors, builders, and methods.
 */
class UserReportingHierarchyDtoTest {

    @Test
    @DisplayName("Test UserReportingHierarchyDto - No Args Constructor")
    void userReportingHierarchyDto_NoArgsConstructor() {
        // Act
        UserReportingHierarchyDto dto = new UserReportingHierarchyDto();

        // Assert
        assertNotNull(dto);
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - All Args Constructor")
    void userReportingHierarchyDto_AllArgsConstructor() {
        // Arrange
        Long id = 1L;
        String firstName = "John";
        String lastName = "Doe";
        String fullName = "John Doe";
        String role = "Manager";
        String department = "IT";
        List<UserReportingHierarchyDto> reportingManager = new ArrayList<>();

        // Act
        UserReportingHierarchyDto dto = new UserReportingHierarchyDto(
            id, firstName, lastName, fullName, role, department, reportingManager
        );

        // Assert
        assertNotNull(dto);
        assertEquals(id, dto.getId());
        assertEquals(firstName, dto.getFirstName());
        assertEquals(lastName, dto.getLastName());
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - Builder")
    void userReportingHierarchyDto_Builder() {
        // Act
        UserReportingHierarchyDto dto = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - Getters and Setters")
    void userReportingHierarchyDto_GettersAndSetters() {
        // Arrange
        UserReportingHierarchyDto dto = new UserReportingHierarchyDto();
        List<UserReportingHierarchyDto> reportingManager = new ArrayList<>();

        // Act
        dto.setId(1L);
        dto.setFirstName("John");
        dto.setLastName("Doe");
        dto.setFullName("John Doe");
        dto.setRole("Manager");
        dto.setDepartment("IT");
        dto.setReportingManager(reportingManager);

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
        assertEquals("Manager", dto.getRole());
        assertEquals("IT", dto.getDepartment());
        assertEquals(reportingManager, dto.getReportingManager());
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - toSimpleDto")
    void userReportingHierarchyDto_ToSimpleDto() {
        // Arrange
        UserReportingHierarchyDto parent = UserReportingHierarchyDto.builder()
                .id(2L)
                .firstName("Jane")
                .lastName("Smith")
                .fullName("Jane Smith")
                .role("Director")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .build();

        UserReportingHierarchyDto dto = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(List.of(parent))
                .build();

        // Act
        UserReportingHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertEquals(dto.getFirstName(), simpleDto.getFirstName());
        assertEquals(dto.getLastName(), simpleDto.getLastName());
        assertEquals(dto.getFullName(), simpleDto.getFullName());
        assertEquals(dto.getRole(), simpleDto.getRole());
        assertEquals(dto.getDepartment(), simpleDto.getDepartment());
        assertTrue(simpleDto.getReportingManager().isEmpty());
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - toSimpleDto with Null Values")
    void userReportingHierarchyDto_ToSimpleDtoWithNullValues() {
        // Arrange
        UserReportingHierarchyDto dto = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .role(null)
                .department(null)
                .reportingManager(null)
                .build();

        // Act
        UserReportingHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertNull(simpleDto.getFirstName());
        assertNull(simpleDto.getLastName());
        assertNull(simpleDto.getFullName());
        assertNull(simpleDto.getRole());
        assertNull(simpleDto.getDepartment());
        assertNotNull(simpleDto.getReportingManager());
        assertTrue(simpleDto.getReportingManager().isEmpty());
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - Equals and HashCode")
    void userReportingHierarchyDto_EqualsAndHashCode() {
        // Arrange
        UserReportingHierarchyDto dto1 = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();
        UserReportingHierarchyDto dto2 = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();
        UserReportingHierarchyDto dto3 = UserReportingHierarchyDto.builder()
                .id(2L)
                .firstName("Jane")
                .lastName("Smith")
                .build();

        // Assert
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertNotEquals(dto1, dto3);
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - ToString")
    void userReportingHierarchyDto_ToString() {
        // Arrange
        UserReportingHierarchyDto dto = UserReportingHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();

        // Act
        String toString = dto.toString();

        // Assert
        assertNotNull(toString);
        assertTrue(toString.contains("UserReportingHierarchyDto"));
    }

    @Test
    @DisplayName("Test UserReportingHierarchyDto - Builder with All Nulls")
    void userReportingHierarchyDto_BuilderWithAllNulls() {
        // Act
        UserReportingHierarchyDto dto = UserReportingHierarchyDto.builder()
                .id(null)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .role(null)
                .department(null)
                .reportingManager(null)
                .build();

        // Assert
        assertNotNull(dto);
        assertNull(dto.getId());
        assertNull(dto.getFirstName());
        assertNull(dto.getLastName());
        assertNull(dto.getFullName());
        assertNull(dto.getRole());
        assertNull(dto.getDepartment());
        assertNull(dto.getReportingManager());
    }
}


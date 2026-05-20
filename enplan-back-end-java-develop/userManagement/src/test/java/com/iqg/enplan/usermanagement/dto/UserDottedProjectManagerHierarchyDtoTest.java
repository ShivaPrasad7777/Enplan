package com.iqg.enplan.usermanagement.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for UserDottedProjectManagerHierarchyDto.
 * Tests constructors, builders, and methods.
 */
class UserDottedProjectManagerHierarchyDtoTest {

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - No Args Constructor")
    void userDottedProjectManagerHierarchyDto_NoArgsConstructor() {
        // Act
        UserDottedProjectManagerHierarchyDto dto = new UserDottedProjectManagerHierarchyDto();

        // Assert
        assertNotNull(dto);
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - All Args Constructor")
    void userDottedProjectManagerHierarchyDto_AllArgsConstructor() {
        // Arrange
        Long id = 1L;
        String firstName = "John";
        String lastName = "Doe";
        String fullName = "John Doe";
        String role = "Manager";
        String department = "IT";
        List<UserDottedProjectManagerHierarchyDto> dottedProjectManager = new ArrayList<>();

        // Act
        UserDottedProjectManagerHierarchyDto dto = new UserDottedProjectManagerHierarchyDto(
            id, firstName, lastName, fullName, role, department, dottedProjectManager
        );

        // Assert
        assertNotNull(dto);
        assertEquals(id, dto.getId());
        assertEquals(firstName, dto.getFirstName());
        assertEquals(lastName, dto.getLastName());
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - Builder")
    void userDottedProjectManagerHierarchyDto_Builder() {
        // Act
        UserDottedProjectManagerHierarchyDto dto = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .dottedProjectManager(new ArrayList<>())
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - Getters and Setters")
    void userDottedProjectManagerHierarchyDto_GettersAndSetters() {
        // Arrange
        UserDottedProjectManagerHierarchyDto dto = new UserDottedProjectManagerHierarchyDto();
        List<UserDottedProjectManagerHierarchyDto> dottedProjectManager = new ArrayList<>();

        // Act
        dto.setId(1L);
        dto.setFirstName("John");
        dto.setLastName("Doe");
        dto.setFullName("John Doe");
        dto.setRole("Manager");
        dto.setDepartment("IT");
        dto.setDottedProjectManager(dottedProjectManager);

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
        assertEquals("Manager", dto.getRole());
        assertEquals("IT", dto.getDepartment());
        assertEquals(dottedProjectManager, dto.getDottedProjectManager());
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - toSimpleDto")
    void userDottedProjectManagerHierarchyDto_ToSimpleDto() {
        // Arrange
        UserDottedProjectManagerHierarchyDto parent = UserDottedProjectManagerHierarchyDto.builder()
                .id(2L)
                .firstName("Jane")
                .lastName("Smith")
                .fullName("Jane Smith")
                .role("Director")
                .department("IT")
                .dottedProjectManager(new ArrayList<>())
                .build();

        UserDottedProjectManagerHierarchyDto dto = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .dottedProjectManager(List.of(parent))
                .build();

        // Act
        UserDottedProjectManagerHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertEquals(dto.getFirstName(), simpleDto.getFirstName());
        assertEquals(dto.getLastName(), simpleDto.getLastName());
        assertEquals(dto.getFullName(), simpleDto.getFullName());
        assertEquals(dto.getRole(), simpleDto.getRole());
        assertEquals(dto.getDepartment(), simpleDto.getDepartment());
        assertTrue(simpleDto.getDottedProjectManager().isEmpty());
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - toSimpleDto with Null Values")
    void userDottedProjectManagerHierarchyDto_ToSimpleDtoWithNullValues() {
        // Arrange
        UserDottedProjectManagerHierarchyDto dto = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .role(null)
                .department(null)
                .dottedProjectManager(null)
                .build();

        // Act
        UserDottedProjectManagerHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertNull(simpleDto.getFirstName());
        assertNull(simpleDto.getLastName());
        assertNull(simpleDto.getFullName());
        assertNull(simpleDto.getRole());
        assertNull(simpleDto.getDepartment());
        assertNotNull(simpleDto.getDottedProjectManager());
        assertTrue(simpleDto.getDottedProjectManager().isEmpty());
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - Equals and HashCode")
    void userDottedProjectManagerHierarchyDto_EqualsAndHashCode() {
        // Arrange
        UserDottedProjectManagerHierarchyDto dto1 = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();
        UserDottedProjectManagerHierarchyDto dto2 = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();
        UserDottedProjectManagerHierarchyDto dto3 = UserDottedProjectManagerHierarchyDto.builder()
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
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - ToString")
    void userDottedProjectManagerHierarchyDto_ToString() {
        // Arrange
        UserDottedProjectManagerHierarchyDto dto = UserDottedProjectManagerHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();

        // Act
        String toString = dto.toString();

        // Assert
        assertNotNull(toString);
        assertTrue(toString.contains("UserDottedProjectManagerHierarchyDto"));
    }

    @Test
    @DisplayName("Test UserDottedProjectManagerHierarchyDto - Builder with All Nulls")
    void userDottedProjectManagerHierarchyDto_BuilderWithAllNulls() {
        // Act
        UserDottedProjectManagerHierarchyDto dto = UserDottedProjectManagerHierarchyDto.builder()
                .id(null)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .role(null)
                .department(null)
                .dottedProjectManager(null)
                .build();

        // Assert
        assertNotNull(dto);
        assertNull(dto.getId());
        assertNull(dto.getFirstName());
        assertNull(dto.getLastName());
        assertNull(dto.getFullName());
        assertNull(dto.getRole());
        assertNull(dto.getDepartment());
        assertNull(dto.getDottedProjectManager());
    }
}


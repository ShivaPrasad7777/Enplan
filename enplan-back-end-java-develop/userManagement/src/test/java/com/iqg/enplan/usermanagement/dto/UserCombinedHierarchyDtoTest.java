package com.iqg.enplan.usermanagement.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for UserCombinedHierarchyDto.
 */
class UserCombinedHierarchyDtoTest {


    @Test
    @DisplayName("Test UserCombinedHierarchyDto - No Args Constructor")
    void userCombinedHierarchyDto_NoArgsConstructor() {
        // Act
        UserCombinedHierarchyDto dto = new UserCombinedHierarchyDto();

        // Assert
        assertNotNull(dto);
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - All Args Constructor")
    void userCombinedHierarchyDto_AllArgsConstructor() {
        // Arrange
        Long id = 1L;
        String firstName = "John";
        String lastName = "Doe";
        String fullName = "John Doe";
        String role = "Manager";
        String department = "IT";
        List<UserCombinedHierarchyDto> reportingManager = new ArrayList<>();
        List<UserCombinedHierarchyDto> dottedProjectManager = new ArrayList<>();

        // Act
        UserCombinedHierarchyDto dto = new UserCombinedHierarchyDto(
            id, firstName, lastName, fullName, role, department,
            reportingManager, dottedProjectManager
        );

        // Assert
        assertNotNull(dto);
        assertEquals(id, dto.getId());
        assertEquals(firstName, dto.getFirstName());
        assertEquals(lastName, dto.getLastName());
        assertEquals(fullName, dto.getFullName());
        assertEquals(role, dto.getRole());
        assertEquals(department, dto.getDepartment());
        assertEquals(reportingManager, dto.getReportingManager());
        assertEquals(dottedProjectManager, dto.getDottedProjectManager());
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - Getters and Setters")
    void userCombinedHierarchyDto_GettersAndSetters() {
        // Arrange
        UserCombinedHierarchyDto dto = new UserCombinedHierarchyDto();
        List<UserCombinedHierarchyDto> reportingManager = new ArrayList<>();
        List<UserCombinedHierarchyDto> dottedProjectManager = new ArrayList<>();

        // Act
        dto.setId(1L);
        dto.setFirstName("John");
        dto.setLastName("Doe");
        dto.setFullName("John Doe");
        dto.setRole("Manager");
        dto.setDepartment("IT");
        dto.setReportingManager(reportingManager);
        dto.setDottedProjectManager(dottedProjectManager);

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
        assertEquals("Manager", dto.getRole());
        assertEquals("IT", dto.getDepartment());
        assertEquals(reportingManager, dto.getReportingManager());
        assertEquals(dottedProjectManager, dto.getDottedProjectManager());
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - toSimpleDto with Null Values")
    void userCombinedHierarchyDto_ToSimpleDtoWithNullValues() {
        // Arrange
        UserCombinedHierarchyDto dto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .role(null)
                .department(null)
                .reportingManager(null)
                .dottedProjectManager(null)
                .build();

        // Act
        UserCombinedHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertNull(simpleDto.getFirstName());
        assertNull(simpleDto.getLastName());
        assertNull(simpleDto.getFullName());
        assertNull(simpleDto.getRole());
        assertNull(simpleDto.getDepartment());
        assertNotNull(simpleDto.getReportingManager());
        assertNotNull(simpleDto.getDottedProjectManager());
        assertTrue(simpleDto.getReportingManager().isEmpty());
        assertTrue(simpleDto.getDottedProjectManager().isEmpty());
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - All Field Combinations")
    void userCombinedHierarchyDto_AllFieldCombinations() {
        // Arrange
        UserCombinedHierarchyDto dto = new UserCombinedHierarchyDto();
        List<UserCombinedHierarchyDto> reportingManager = new ArrayList<>();
        List<UserCombinedHierarchyDto> dottedProjectManager = new ArrayList<>();

        // Act
        dto.setId(1L);
        dto.setFirstName("John");
        dto.setLastName("Doe");
        dto.setFullName("John Doe");
        dto.setRole("Manager");
        dto.setDepartment("IT");
        dto.setReportingManager(reportingManager);
        dto.setDottedProjectManager(dottedProjectManager);

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
        assertEquals("Manager", dto.getRole());
        assertEquals("IT", dto.getDepartment());
        assertEquals(reportingManager, dto.getReportingManager());
        assertEquals(dottedProjectManager, dto.getDottedProjectManager());
    }

        @Test
        @DisplayName("Test UserCombinedHierarchyDto - Equals and HashCode (Basic)")
        void userCombinedHierarchyDto_EqualsAndHashCode_Basic() {
        UserCombinedHierarchyDto dto1 = UserCombinedHierarchyDto.builder()
            .id(1L)
            .firstName("John")
            .lastName("Doe")
            .build();
        UserCombinedHierarchyDto dto2 = UserCombinedHierarchyDto.builder()
            .id(1L)
            .firstName("John")
            .lastName("Doe")
            .build();
        UserCombinedHierarchyDto dto3 = UserCombinedHierarchyDto.builder()
            .id(2L)
            .firstName("Jane")
            .lastName("Smith")
            .build();
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertNotEquals(dto1, dto3);
        }

        @Test
        @DisplayName("Test UserCombinedHierarchyDto - Equals edge cases")
        void userCombinedHierarchyDto_Equals_EdgeCases() {
        UserCombinedHierarchyDto dto = UserCombinedHierarchyDto.builder()
            .id(1L)
            .firstName("John")
            .lastName("Doe")
            .build();
        // Self comparison
        assertEquals(dto, dto);
        // Null comparison
        assertNotEquals(dto, null);
        // Different type
        assertNotEquals(dto, "not a dto");
        // Different fields (nulls)
        UserCombinedHierarchyDto dtoNulls = UserCombinedHierarchyDto.builder()
            .id(null)
            .firstName(null)
            .lastName(null)
            .build();
        assertNotEquals(dto, dtoNulls);
        // Different fields (empty lists)
        UserCombinedHierarchyDto dtoEmptyLists = UserCombinedHierarchyDto.builder()
            .id(1L)
            .firstName("John")
            .lastName("Doe")
            .reportingManager(new ArrayList<>())
            .dottedProjectManager(new ArrayList<>())
            .build();
        assertNotEquals(dto, dtoEmptyLists); // Null and empty lists are not equal
        // Different fields (one null, one empty)
        UserCombinedHierarchyDto dtoNullLists = UserCombinedHierarchyDto.builder()
            .id(1L)
            .firstName("John")
            .lastName("Doe")
            .reportingManager(null)
            .dottedProjectManager(null)
            .build();
        assertNotEquals(dtoEmptyLists, dtoNullLists);
        }


    @Test
    @DisplayName("Test UserCombinedHierarchyDto - HashCode edge cases")
    void userCombinedHierarchyDto_HashCode_EdgeCases() {
        UserCombinedHierarchyDto dtoNulls = UserCombinedHierarchyDto.builder()
                .id(null)
                .firstName(null)
                .lastName(null)
                .build();
        UserCombinedHierarchyDto dtoEmptyLists = UserCombinedHierarchyDto.builder()
                .id(null)
                .firstName(null)
                .lastName(null)
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        assertNotEquals(dtoNulls.hashCode(), dtoEmptyLists.hashCode());
        // HashCode for self
        assertEquals(dtoNulls.hashCode(), dtoNulls.hashCode());
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - canEqual method")
    void userCombinedHierarchyDto_CanEqual() {
        UserCombinedHierarchyDto dto = UserCombinedHierarchyDto.builder().build();
        assertTrue(dto.canEqual(dto));
        assertFalse(dto.canEqual("not a dto"));
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - ToString")
    void userCombinedHierarchyDto_ToString() {
        // Arrange
        UserCombinedHierarchyDto dto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();

        // Act
        String toString = dto.toString();

        // Assert
        assertNotNull(toString);
        assertTrue(toString.contains("UserCombinedHierarchyDto"));
    }

    @Test
    @DisplayName("Test UserCombinedHierarchyDto - Builder with All Nulls")
    void userCombinedHierarchyDto_BuilderWithAllNulls() {
        // Act
        UserCombinedHierarchyDto dto = UserCombinedHierarchyDto.builder()
                .id(null)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .role(null)
                .department(null)
                .reportingManager(null)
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
        assertNull(dto.getReportingManager());
        assertNull(dto.getDottedProjectManager());
    }
}


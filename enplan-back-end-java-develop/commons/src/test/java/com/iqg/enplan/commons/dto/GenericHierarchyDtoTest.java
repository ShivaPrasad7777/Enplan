
package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for GenericHierarchyDto.
 * Tests constructors, builders, and toSimpleDto method.
 */
class GenericHierarchyDtoTest {

    @Test
    @DisplayName("Test GenericHierarchyDto - No Args Constructor")
    void genericHierarchyDto_NoArgsConstructor() {
        // Act
        GenericHierarchyDto dto = new GenericHierarchyDto();

        // Assert
        assertNotNull(dto);
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - All Args Constructor")
    void genericHierarchyDto_AllArgsConstructor() {
        // Arrange
        Long id = 1L;
        String displayName = "John Doe";
        String identifier = "john@test.com";
        String type = "Manager";
        List<GenericHierarchyDto> parents = new ArrayList<>();
        List<GenericHierarchyDto> children = new ArrayList<>();

        // Act
        GenericHierarchyDto dto = new GenericHierarchyDto(
            id, displayName, identifier, type, parents, children
        );

        // Assert
        assertNotNull(dto);
        assertEquals(id, dto.getId());
        assertEquals(displayName, dto.getDisplayName());
        assertEquals(identifier, dto.getIdentifier());
        assertEquals(type, dto.getType());
        assertEquals(parents, dto.getParents());
        assertEquals(children, dto.getChildren());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - Builder")
    void genericHierarchyDto_Builder() {
        // Act
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("John Doe")
                .identifier("john@test.com")
                .type("Manager")
                .parents(new ArrayList<>())
                .children(new ArrayList<>())
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("John Doe", dto.getDisplayName());
        assertEquals("john@test.com", dto.getIdentifier());
        assertEquals("Manager", dto.getType());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - toSimpleDto")
    void genericHierarchyDto_ToSimpleDto() {
        // Arrange
        GenericHierarchyDto parent = GenericHierarchyDto.builder()
                .id(2L)
                .displayName("Jane Smith")
                .identifier("jane@test.com")
                .type("Director")
                .parents(new ArrayList<>())
                .children(new ArrayList<>())
                .build();

        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("John Doe")
                .identifier("john@test.com")
                .type("Manager")
                .parents(List.of(parent))
                .children(new ArrayList<>())
                .build();

        // Act
        GenericHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertEquals(dto.getDisplayName(), simpleDto.getDisplayName());
        assertEquals(dto.getIdentifier(), simpleDto.getIdentifier());
        assertEquals(dto.getType(), simpleDto.getType());
        assertTrue(simpleDto.getParents().isEmpty());
        assertTrue(simpleDto.getChildren().isEmpty());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - Getters and Setters")
    void genericHierarchyDto_GettersAndSetters() {
        // Arrange
        GenericHierarchyDto dto = new GenericHierarchyDto();
        List<GenericHierarchyDto> parents = new ArrayList<>();
        List<GenericHierarchyDto> children = new ArrayList<>();

        // Act
        dto.setId(1L);
        dto.setDisplayName("John Doe");
        dto.setIdentifier("john@test.com");
        dto.setType("Manager");
        dto.setParents(parents);
        dto.setChildren(children);

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("John Doe", dto.getDisplayName());
        assertEquals("john@test.com", dto.getIdentifier());
        assertEquals("Manager", dto.getType());
        assertEquals(parents, dto.getParents());
        assertEquals(children, dto.getChildren());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - toSimpleDto with Null Values")
    void genericHierarchyDto_ToSimpleDtoWithNullValues() {
        // Arrange
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(1L)
                .displayName(null)
                .identifier(null)
                .type(null)
                .parents(null)
                .children(null)
                .build();

        // Act
        GenericHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertNull(simpleDto.getDisplayName());
        assertNull(simpleDto.getIdentifier());
        assertNull(simpleDto.getType());
        assertNotNull(simpleDto.getParents());
        assertNotNull(simpleDto.getChildren());
        assertTrue(simpleDto.getParents().isEmpty());
        assertTrue(simpleDto.getChildren().isEmpty());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - All Field Combinations")
    void genericHierarchyDto_AllFieldCombinations() {
        // Arrange
        GenericHierarchyDto dto = new GenericHierarchyDto();

        // Act & Assert - Test all setter/getter combinations
        dto.setId(1L);
        assertEquals(1L, dto.getId());

        dto.setDisplayName("John Doe");
        assertEquals("John Doe", dto.getDisplayName());

        dto.setIdentifier("john@test.com");
        assertEquals("john@test.com", dto.getIdentifier());

        dto.setType("Manager");
        assertEquals("Manager", dto.getType());

        List<GenericHierarchyDto> parents = new ArrayList<>();
        dto.setParents(parents);
        assertEquals(parents, dto.getParents());

        List<GenericHierarchyDto> children = new ArrayList<>();
        dto.setChildren(children);
        assertEquals(children, dto.getChildren());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - Builder with All Fields")
    void genericHierarchyDto_BuilderWithAllFields() {
        // Arrange
        List<GenericHierarchyDto> parents = new ArrayList<>();
        List<GenericHierarchyDto> children = new ArrayList<>();

        // Act
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("John Doe")
                .identifier("john@test.com")
                .type("Manager")
                .parents(parents)
                .children(children)
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("John Doe", dto.getDisplayName());
        assertEquals("john@test.com", dto.getIdentifier());
        assertEquals("Manager", dto.getType());
        assertEquals(parents, dto.getParents());
        assertEquals(children, dto.getChildren());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - Equals and HashCode")
    void genericHierarchyDto_EqualsAndHashCode() {
        // Arrange
        GenericHierarchyDto dto1 = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("John Doe")
                .identifier("john@test.com")
                .build();
        GenericHierarchyDto dto2 = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("John Doe")
                .identifier("john@test.com")
                .build();
        GenericHierarchyDto dto3 = GenericHierarchyDto.builder()
                .id(2L)
                .displayName("Jane Smith")
                .identifier("jane@test.com")
                .build();

        // Assert
        assertEquals(dto1, dto2);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertNotEquals(dto1, dto3);
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - ToString")
    void genericHierarchyDto_ToString() {
        // Arrange
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("John Doe")
                .build();

        // Act
        String toString = dto.toString();

        // Assert
        assertNotNull(toString);
        assertTrue(toString.contains("GenericHierarchyDto"));
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - Builder with All Nulls")
    void genericHierarchyDto_BuilderWithAllNulls() {
        // Act
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(null)
                .displayName(null)
                .identifier(null)
                .type(null)
                .parents(null)
                .children(null)
                .build();

        // Assert
        assertNotNull(dto);
        assertNull(dto.getId());
        assertNull(dto.getDisplayName());
        assertNull(dto.getIdentifier());
        assertNull(dto.getType());
        assertNull(dto.getParents());
        assertNull(dto.getChildren());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - With Non-Empty Parents and Children")
    void genericHierarchyDto_WithNonEmptyParentsAndChildren() {
        // Arrange
        GenericHierarchyDto parent = GenericHierarchyDto.builder()
                .id(2L)
                .displayName("Parent")
                .build();
        GenericHierarchyDto child = GenericHierarchyDto.builder()
                .id(3L)
                .displayName("Child")
                .build();

        // Act
        GenericHierarchyDto dto = GenericHierarchyDto.builder()
                .id(1L)
                .displayName("Test")
                .parents(List.of(parent))
                .children(List.of(child))
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1, dto.getParents().size());
        assertEquals(1, dto.getChildren().size());
        assertEquals(2L, dto.getParents().get(0).getId());
        assertEquals(3L, dto.getChildren().get(0).getId());
    }
    @Test
    @DisplayName("Test GenericHierarchyDto - Equals edge cases")
    void genericHierarchyDto_Equals_EdgeCases() {
    GenericHierarchyDto dto = GenericHierarchyDto.builder()
        .id(1L)
        .displayName("John Doe")
        .identifier("john@test.com")
        .type("Manager")
        .parents(null)
        .children(null)
        .build();
    // Self comparison
    assertEquals(dto, dto);
    // Null comparison
    assertNotEquals(dto, null);
    // Different type
    assertNotEquals(dto, "not a dto");
    // Different fields (nulls)
    GenericHierarchyDto dtoNulls = GenericHierarchyDto.builder()
        .id(null)
        .displayName(null)
        .identifier(null)
        .type(null)
        .parents(null)
        .children(null)
        .build();
    assertNotEquals(dto, dtoNulls);
    // Different fields (empty lists)
    GenericHierarchyDto dtoEmptyLists = GenericHierarchyDto.builder()
        .id(1L)
        .displayName("John Doe")
        .identifier("john@test.com")
        .type("Manager")
        .parents(new ArrayList<>())
        .children(new ArrayList<>())
        .build();
    assertNotEquals(dto, dtoEmptyLists); // Null and empty lists are not equal
    // Different fields (one null, one empty)
    GenericHierarchyDto dtoNullLists = GenericHierarchyDto.builder()
        .id(1L)
        .displayName("John Doe")
        .identifier("john@test.com")
        .type("Manager")
        .parents(null)
        .children(new ArrayList<>())
        .build();
    assertNotEquals(dtoEmptyLists, dtoNullLists);
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - HashCode edge cases")
    void genericHierarchyDto_HashCode_EdgeCases() {
    GenericHierarchyDto dtoNulls = GenericHierarchyDto.builder()
        .id(null)
        .displayName(null)
        .identifier(null)
        .type(null)
        .parents(null)
        .children(null)
        .build();
    GenericHierarchyDto dtoEmptyLists = GenericHierarchyDto.builder()
        .id(null)
        .displayName(null)
        .identifier(null)
        .type(null)
        .parents(new ArrayList<>())
        .children(new ArrayList<>())
        .build();
    assertNotEquals(dtoNulls.hashCode(), dtoEmptyLists.hashCode());
    // HashCode for self
    assertEquals(dtoNulls.hashCode(), dtoNulls.hashCode());
    }

    @Test
    @DisplayName("Test GenericHierarchyDto - canEqual method")
    void genericHierarchyDto_CanEqual() {
    GenericHierarchyDto dto = GenericHierarchyDto.builder().build();
    assertTrue(dto.canEqual(dto));
    assertFalse(dto.canEqual("not a dto"));
    }
}

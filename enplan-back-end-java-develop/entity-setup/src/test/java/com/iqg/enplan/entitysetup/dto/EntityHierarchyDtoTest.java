package com.iqg.enplan.entitysetup.dto;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

class EntityHierarchyDtoTest {

    @Test
    void testNoArgsConstructor() {
        EntityHierarchyDto dto = new EntityHierarchyDto();
        assertNotNull(dto);
    }

    @Test
    void testAllArgsConstructor() {
        EntityHierarchyDto dto = new EntityHierarchyDto(1L, "BusinessName", "Type", "DisplayName", List.of(), List.of());
        assertEquals(1L, dto.getId());
        assertEquals("BusinessName", dto.getLegalBusinessName());
        assertEquals("Type", dto.getEntityType());
        assertEquals("DisplayName", dto.getDisplayName());
        assertTrue(dto.getParent().isEmpty());
        assertTrue(dto.getParents().isEmpty());
    }

    @Test
    void testSettersAndGetters() {
        EntityHierarchyDto dto = new EntityHierarchyDto();
        dto.setId(2L);
        dto.setLegalBusinessName("NewBusinessName");
        dto.setEntityType("NewType");
        dto.setDisplayName("NewDisplayName");
        dto.setParent(List.of(new EntityHierarchyDto()));
        dto.setParents(List.of(new EntityHierarchyDto()));

        assertEquals(2L, dto.getId());
        assertEquals("NewBusinessName", dto.getLegalBusinessName());
        assertEquals("NewType", dto.getEntityType());
        assertEquals("NewDisplayName", dto.getDisplayName());
        assertEquals(1, dto.getParent().size());
        assertEquals(1, dto.getParents().size());
    }

    @Test
    void testToSimpleDto() {
        EntityHierarchyDto dto = new EntityHierarchyDto(1L, "BusinessName", "Type", "DisplayName", List.of(new EntityHierarchyDto()), List.of(new EntityHierarchyDto()));
        EntityHierarchyDto simpleDto = dto.toSimpleDto();

        assertEquals(1L, simpleDto.getId());
        assertEquals("BusinessName", simpleDto.getLegalBusinessName());
        assertEquals("Type", simpleDto.getEntityType());
        assertEquals("DisplayName", simpleDto.getDisplayName());
        assertTrue(simpleDto.getParent().isEmpty());
        assertTrue(simpleDto.getParents().isEmpty());
    }

    @Test
    void testEqualsAndHashCode() {
        EntityHierarchyDto dto1 = new EntityHierarchyDto(1L, "BusinessName", "Type", "DisplayName", List.of(), List.of());
        EntityHierarchyDto dto2 = new EntityHierarchyDto(1L, "BusinessName", "Type", "DisplayName", List.of(), List.of());
        EntityHierarchyDto dto3 = new EntityHierarchyDto(2L, "OtherName", "OtherType", "OtherDisplay", List.of(), List.of());

        assertEquals(dto1, dto2);
        assertNotEquals(dto1, dto3);
        assertEquals(dto1.hashCode(), dto2.hashCode());
        assertNotEquals(dto1.hashCode(), dto3.hashCode());
    }

    @Test
    void testToString() {
        EntityHierarchyDto dto = new EntityHierarchyDto(1L, "BusinessName", "Type", "DisplayName", List.of(), List.of());
        String expected = "EntityHierarchyDto(id=1, legalBusinessName=BusinessName, entityType=Type, displayName=DisplayName, parent=[], parents=[])";
        assertEquals(expected, dto.toString());
    }
}
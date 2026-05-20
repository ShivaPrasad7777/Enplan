package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;

class HierarchyResponseTest {

    @Test
    @DisplayName("Test setting and getting childMasterName")
    void testChildMasterName() {
        HierarchyResponse response = new HierarchyResponse();
        response.setChildMasterName("ChildA");

        assertEquals("ChildA", response.getChildMasterName());
    }

    @Test
    @DisplayName("Test setting and getting parentHierarchy")
    void testParentHierarchy() {
        HierarchyResponse response = new HierarchyResponse();
        HierarchyResponse.ParentNode parentNode = new HierarchyResponse.ParentNode("Parent1", 1);
        response.setParentHierarchy(Collections.singletonList(parentNode));

        assertEquals(1, response.getParentHierarchy().size());
        assertEquals("Parent1", response.getParentHierarchy().get(0).getMasterName());
    }

    @Test
    @DisplayName("Test ParentNode constructors and setters/getters")
    void testParentNode() {
        HierarchyResponse.ParentNode node = new HierarchyResponse.ParentNode();
        node.setMasterName("ParentX");
        node.setLevel(2);

        assertEquals("ParentX", node.getMasterName());
        assertEquals(2, node.getLevel());
    }

    @Test
    @DisplayName("Test nested parent hierarchy")
    void testNestedParentHierarchy() {
        HierarchyResponse.ParentNode level2 = new HierarchyResponse.ParentNode("GrandParent", 2);
        HierarchyResponse.ParentNode level1 = new HierarchyResponse.ParentNode("Parent", 1);
        level1.setParentHierarchy(Collections.singletonList(level2));

        HierarchyResponse response = new HierarchyResponse();
        response.setParentHierarchy(Collections.singletonList(level1));

        assertEquals("Parent", response.getParentHierarchy().get(0).getMasterName());
        assertEquals("GrandParent", response.getParentHierarchy().get(0).getParentHierarchy().get(0).getMasterName());
    }

    @Test
    @DisplayName("Test ParentNode constructor with parameters")
    void testParentNodeConstructorWithParams() {
        HierarchyResponse.ParentNode node = new HierarchyResponse.ParentNode("MasterTest", 5);

        assertEquals("MasterTest", node.getMasterName());
        assertEquals(5, node.getLevel());
        assertTrue(node.getParentHierarchy().isEmpty());
    }
}
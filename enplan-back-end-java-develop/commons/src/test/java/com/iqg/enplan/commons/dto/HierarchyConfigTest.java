package com.iqg.enplan.commons.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for HierarchyConfig.
 * Tests constructors, builders, and getters/setters.
 */
class HierarchyConfigTest {

    @Test
    @DisplayName("Test HierarchyConfig - No Args Constructor")
    void hierarchyConfig_NoArgsConstructor() {
        // Act
        HierarchyConfig config = new HierarchyConfig();

        // Assert
        assertNotNull(config);
    }

    @Test
    @DisplayName("Test HierarchyConfig - All Args Constructor")
    void hierarchyConfig_AllArgsConstructor() {
        // Arrange
        String tableName = "user_management";
        String idColumn = "id";
        String parentColumn = "reportingmanager";
        String displayNameColumn = "displayname";
        String firstNameColumn = "firstname";
        String lastNameColumn = "lastname";
        String identifierColumn = "emailid";
        String typeColumn = "role";
        String exclusionColumn = "selfreporting";
        Object exclusionValue = true;
        String additionalWhereClause = "status = 'Active'";

        // Act
        HierarchyConfig config = new HierarchyConfig(
            tableName, idColumn, parentColumn, displayNameColumn,
            firstNameColumn, lastNameColumn, identifierColumn, typeColumn,
            exclusionColumn, exclusionValue, additionalWhereClause
        );

        // Assert
        assertNotNull(config);
        assertEquals(tableName, config.getTableName());
        assertEquals(idColumn, config.getIdColumn());
        assertEquals(parentColumn, config.getParentColumn());
        assertEquals(displayNameColumn, config.getDisplayNameColumn());
        assertEquals(firstNameColumn, config.getFirstNameColumn());
        assertEquals(lastNameColumn, config.getLastNameColumn());
        assertEquals(identifierColumn, config.getIdentifierColumn());
        assertEquals(typeColumn, config.getTypeColumn());
        assertEquals(exclusionColumn, config.getExclusionColumn());
        assertEquals(exclusionValue, config.getExclusionValue());
        assertEquals(additionalWhereClause, config.getAdditionalWhereClause());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Builder")
    void hierarchyConfig_Builder() {
        // Act
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .exclusionColumn("selfreporting")
                .exclusionValue(true)
                .additionalWhereClause("status = 'Active'")
                .build();

        // Assert
        assertNotNull(config);
        assertEquals("user_management", config.getTableName());
        assertEquals("id", config.getIdColumn());
        assertEquals("reportingmanager", config.getParentColumn());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Getters and Setters")
    void hierarchyConfig_GettersAndSetters() {
        // Arrange
        HierarchyConfig config = new HierarchyConfig();

        // Act
        config.setTableName("user_management");
        config.setIdColumn("id");
        config.setParentColumn("reportingmanager");
        config.setDisplayNameColumn("displayname");
        config.setFirstNameColumn("firstname");
        config.setLastNameColumn("lastname");
        config.setIdentifierColumn("emailid");
        config.setTypeColumn("role");
        config.setExclusionColumn("selfreporting");
        config.setExclusionValue(true);
        config.setAdditionalWhereClause("status = 'Active'");

        // Assert
        assertEquals("user_management", config.getTableName());
        assertEquals("id", config.getIdColumn());
        assertEquals("reportingmanager", config.getParentColumn());
        assertEquals("displayname", config.getDisplayNameColumn());
        assertEquals("firstname", config.getFirstNameColumn());
        assertEquals("lastname", config.getLastNameColumn());
        assertEquals("emailid", config.getIdentifierColumn());
        assertEquals("role", config.getTypeColumn());
        assertEquals("selfreporting", config.getExclusionColumn());
        assertEquals(true, config.getExclusionValue());
        assertEquals("status = 'Active'", config.getAdditionalWhereClause());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Partial Builder")
    void hierarchyConfig_PartialBuilder() {
        // Act
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .build();

        // Assert
        assertNotNull(config);
        assertEquals("user_management", config.getTableName());
        assertEquals("id", config.getIdColumn());
        assertEquals("reportingmanager", config.getParentColumn());
        assertNull(config.getDisplayNameColumn());
        assertNull(config.getFirstNameColumn());
    }

    @Test
    @DisplayName("Test HierarchyConfig - All Field Combinations")
    void hierarchyConfig_AllFieldCombinations() {
        // Arrange
        HierarchyConfig config = new HierarchyConfig();

        // Act & Assert - Test all setter/getter combinations
        config.setTableName("user_management");
        assertEquals("user_management", config.getTableName());

        config.setIdColumn("id");
        assertEquals("id", config.getIdColumn());

        config.setParentColumn("reportingmanager");
        assertEquals("reportingmanager", config.getParentColumn());

        config.setDisplayNameColumn("displayname");
        assertEquals("displayname", config.getDisplayNameColumn());

        config.setFirstNameColumn("firstname");
        assertEquals("firstname", config.getFirstNameColumn());

        config.setLastNameColumn("lastname");
        assertEquals("lastname", config.getLastNameColumn());

        config.setIdentifierColumn("emailid");
        assertEquals("emailid", config.getIdentifierColumn());

        config.setTypeColumn("role");
        assertEquals("role", config.getTypeColumn());

        config.setExclusionColumn("selfreporting");
        assertEquals("selfreporting", config.getExclusionColumn());

        config.setExclusionValue(true);
        assertEquals(true, config.getExclusionValue());

        config.setAdditionalWhereClause("status = 'Active'");
        assertEquals("status = 'Active'", config.getAdditionalWhereClause());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Builder with Null Values")
    void hierarchyConfig_BuilderWithNullValues() {
        // Act
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName(null)
                .idColumn(null)
                .parentColumn(null)
                .displayNameColumn(null)
                .firstNameColumn(null)
                .lastNameColumn(null)
                .identifierColumn(null)
                .typeColumn(null)
                .exclusionColumn(null)
                .exclusionValue(null)
                .additionalWhereClause(null)
                .build();

        // Assert
        assertNotNull(config);
        assertNull(config.getTableName());
        assertNull(config.getIdColumn());
        assertNull(config.getParentColumn());
        assertNull(config.getDisplayNameColumn());
        assertNull(config.getFirstNameColumn());
        assertNull(config.getLastNameColumn());
        assertNull(config.getIdentifierColumn());
        assertNull(config.getTypeColumn());
        assertNull(config.getExclusionColumn());
        assertNull(config.getExclusionValue());
        assertNull(config.getAdditionalWhereClause());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Builder with Different Exclusion Values")
    void hierarchyConfig_BuilderWithDifferentExclusionValues() {
        // Test with boolean
        HierarchyConfig config1 = HierarchyConfig.builder()
                .exclusionValue(true)
                .build();
        assertEquals(true, config1.getExclusionValue());

        // Test with string
        HierarchyConfig config2 = HierarchyConfig.builder()
                .exclusionValue("excluded")
                .build();
        assertEquals("excluded", config2.getExclusionValue());

        // Test with integer
        HierarchyConfig config3 = HierarchyConfig.builder()
                .exclusionValue(1)
                .build();
        assertEquals(1, config3.getExclusionValue());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals and HashCode")
    void hierarchyConfig_EqualsAndHashCode() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .build();
        HierarchyConfig config3 = HierarchyConfig.builder()
                .tableName("other_table")
                .idColumn("id")
                .parentColumn("parent")
                .build();

        // Assert
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
        assertNotEquals(config1, config3);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Null")
    void hierarchyConfig_EqualsWithNull() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .build();

        // Assert
        assertNotEquals(config, null);
        assertNotEquals(null, config);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Same Instance")
    void hierarchyConfig_EqualsWithSameInstance() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .build();

        // Assert - Reflexive property
        assertEquals(config, config);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different Type")
    void hierarchyConfig_EqualsWithDifferentType() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .build();

        // Assert
        assertNotEquals(config, "not a HierarchyConfig");
        assertNotEquals(config, 123);
        assertNotEquals(config, new Object());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different TableName")
    void hierarchyConfig_EqualsWithDifferentTableName() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("other_table")
                .idColumn("id")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different IdColumn")
    void hierarchyConfig_EqualsWithDifferentIdColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("other_id")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different ParentColumn")
    void hierarchyConfig_EqualsWithDifferentParentColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .parentColumn("reportingmanager")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .parentColumn("other_parent")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different DisplayNameColumn")
    void hierarchyConfig_EqualsWithDifferentDisplayNameColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .displayNameColumn("displayname")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .displayNameColumn("other_display")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different FirstNameColumn")
    void hierarchyConfig_EqualsWithDifferentFirstNameColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .firstNameColumn("firstname")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .firstNameColumn("other_first")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different LastNameColumn")
    void hierarchyConfig_EqualsWithDifferentLastNameColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .lastNameColumn("lastname")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .lastNameColumn("other_last")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different IdentifierColumn")
    void hierarchyConfig_EqualsWithDifferentIdentifierColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .identifierColumn("emailid")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .identifierColumn("other_identifier")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different TypeColumn")
    void hierarchyConfig_EqualsWithDifferentTypeColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .typeColumn("role")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .typeColumn("other_type")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different ExclusionColumn")
    void hierarchyConfig_EqualsWithDifferentExclusionColumn() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionColumn("selfreporting")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionColumn("other_exclusion")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different ExclusionValue")
    void hierarchyConfig_EqualsWithDifferentExclusionValue() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(true)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(false)
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different AdditionalWhereClause")
    void hierarchyConfig_EqualsWithDifferentAdditionalWhereClause() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .additionalWhereClause("status = 'Active'")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .additionalWhereClause("status = 'Inactive'")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Null vs NonNull Fields")
    void hierarchyConfig_EqualsWithNullVsNonNullFields() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with All Null Fields")
    void hierarchyConfig_EqualsWithAllNullFields() {
        // Arrange
        HierarchyConfig config1 = new HierarchyConfig();
        HierarchyConfig config2 = new HierarchyConfig();

        // Assert
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with All Fields Same")
    void hierarchyConfig_EqualsWithAllFieldsSame() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .exclusionColumn("selfreporting")
                .exclusionValue(true)
                .additionalWhereClause("status = 'Active'")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .exclusionColumn("selfreporting")
                .exclusionValue(true)
                .additionalWhereClause("status = 'Active'")
                .build();

        // Assert
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Null TableName")
    void hierarchyConfig_EqualsWithNullTableName() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Both Null TableName")
    void hierarchyConfig_EqualsWithBothNullTableName() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();

        // Assert
        assertEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - HashCode Consistency")
    void hierarchyConfig_HashCodeConsistency() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .exclusionColumn("selfreporting")
                .exclusionValue(true)
                .additionalWhereClause("status = 'Active'")
                .build();

        // Act - Call hashCode multiple times
        int hashCode1 = config.hashCode();
        int hashCode2 = config.hashCode();
        int hashCode3 = config.hashCode();

        // Assert - Should be consistent
        assertEquals(hashCode1, hashCode2);
        assertEquals(hashCode2, hashCode3);
    }

    @Test
    @DisplayName("Test HierarchyConfig - HashCode with Null Fields")
    void hierarchyConfig_HashCodeWithNullFields() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn(null)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn(null)
                .build();

        // Assert - Same null fields should produce same hashCode
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test HierarchyConfig - HashCode with Different Null Combinations")
    void hierarchyConfig_HashCodeWithDifferentNullCombinations() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();

        // Assert - Different null combinations may or may not have same hashCode
        // But they should not be equal
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals Symmetric Property")
    void hierarchyConfig_EqualsSymmetricProperty() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();

        // Assert - Symmetric property: if a.equals(b), then b.equals(a)
        assertEquals(config1, config2);
        assertEquals(config2, config1);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals Transitive Property")
    void hierarchyConfig_EqualsTransitiveProperty() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();
        HierarchyConfig config3 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();

        // Assert - Transitive property: if a.equals(b) and b.equals(c), then a.equals(c)
        assertEquals(config1, config2);
        assertEquals(config2, config3);
        assertEquals(config1, config3);
    }

    @Test
    @DisplayName("Test HierarchyConfig - CanEqual Method")
    void hierarchyConfig_CanEqual() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .build();
        Object differentObject = new Object();

        // Act
        boolean canEqualSame = config1.canEqual(config2);
        boolean canEqualDifferent = config1.canEqual(differentObject);

        // Assert
        assertTrue(canEqualSame);
        assertFalse(canEqualDifferent);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Null ExclusionValue")
    void hierarchyConfig_EqualsWithNullExclusionValue() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(null)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(true)
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Both Null ExclusionValue")
    void hierarchyConfig_EqualsWithBothNullExclusionValue() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(null)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(null)
                .build();

        // Assert
        assertEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - HashCode with All Fields")
    void hierarchyConfig_HashCodeWithAllFields() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .exclusionColumn("selfreporting")
                .exclusionValue(true)
                .additionalWhereClause("status = 'Active'")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .firstNameColumn("firstname")
                .lastNameColumn("lastname")
                .identifierColumn("emailid")
                .typeColumn("role")
                .exclusionColumn("selfreporting")
                .exclusionValue(true)
                .additionalWhereClause("status = 'Active'")
                .build();

        // Assert - Equal objects must have equal hashCodes
        assertEquals(config1, config2);
        assertEquals(config1.hashCode(), config2.hashCode());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Mixed Null and NonNull")
    void hierarchyConfig_EqualsWithMixedNullAndNonNull() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn(null)
                .displayNameColumn("displayname")
                .firstNameColumn(null)
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn(null)
                .displayNameColumn("displayname")
                .firstNameColumn(null)
                .build();

        // Assert
        assertEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different Mixed Null and NonNull")
    void hierarchyConfig_EqualsWithDifferentMixedNullAndNonNull() {
        // Arrange
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn(null)
                .displayNameColumn("displayname")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("reportingmanager")
                .displayNameColumn("displayname")
                .build();

        // Assert
        assertNotEquals(config1, config2);
    }

    @Test
    @DisplayName("Test HierarchyConfig - ToString")
    void hierarchyConfig_ToString() {
        // Arrange
        HierarchyConfig config = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .build();

        // Act
        String toString = config.toString();

        // Assert
        assertNotNull(toString);
        assertTrue(toString.contains("HierarchyConfig"));
    }

    @Test
    @DisplayName("Test HierarchyConfig - All Fields Set and Get")
    void hierarchyConfig_AllFieldsSetAndGet() {
        // Arrange
        HierarchyConfig config = new HierarchyConfig();
        String tableName = "test_table";
        String idColumn = "test_id";
        String parentColumn = "test_parent";
        String displayNameColumn = "test_display";
        String firstNameColumn = "test_first";
        String lastNameColumn = "test_last";
        String identifierColumn = "test_identifier";
        String typeColumn = "test_type";
        String exclusionColumn = "test_exclusion";
        Object exclusionValue = "test_value";
        String additionalWhereClause = "test_where";

        // Act
        config.setTableName(tableName);
        config.setIdColumn(idColumn);
        config.setParentColumn(parentColumn);
        config.setDisplayNameColumn(displayNameColumn);
        config.setFirstNameColumn(firstNameColumn);
        config.setLastNameColumn(lastNameColumn);
        config.setIdentifierColumn(identifierColumn);
        config.setTypeColumn(typeColumn);
        config.setExclusionColumn(exclusionColumn);
        config.setExclusionValue(exclusionValue);
        config.setAdditionalWhereClause(additionalWhereClause);

        // Assert
        assertEquals(tableName, config.getTableName());
        assertEquals(idColumn, config.getIdColumn());
        assertEquals(parentColumn, config.getParentColumn());
        assertEquals(displayNameColumn, config.getDisplayNameColumn());
        assertEquals(firstNameColumn, config.getFirstNameColumn());
        assertEquals(lastNameColumn, config.getLastNameColumn());
        assertEquals(identifierColumn, config.getIdentifierColumn());
        assertEquals(typeColumn, config.getTypeColumn());
        assertEquals(exclusionColumn, config.getExclusionColumn());
        assertEquals(exclusionValue, config.getExclusionValue());
        assertEquals(additionalWhereClause, config.getAdditionalWhereClause());
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Null vs NonNull for Each Field")
    void hierarchyConfig_EqualsWithNullVsNonNullForEachField() {
        // Test each field individually: one null, one non-null
        HierarchyConfig base = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn("id")
                .parentColumn("parent")
                .displayNameColumn("display")
                .firstNameColumn("first")
                .lastNameColumn("last")
                .identifierColumn("identifier")
                .typeColumn("type")
                .exclusionColumn("exclusion")
                .exclusionValue("value")
                .additionalWhereClause("where")
                .build();

        // Test tableName null vs non-null
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();
        assertNotEquals(config1, base);

        // Test idColumn null vs non-null
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .build();
        assertNotEquals(config2, base);

        // Test parentColumn null vs non-null
        HierarchyConfig config3 = HierarchyConfig.builder()
                .tableName("user_management")
                .parentColumn(null)
                .build();
        HierarchyConfig config3b = HierarchyConfig.builder()
                .tableName("user_management")
                .parentColumn("parent")
                .build();
        assertNotEquals(config3, config3b);

        // Test displayNameColumn null vs non-null
        HierarchyConfig config4 = HierarchyConfig.builder()
                .tableName("user_management")
                .displayNameColumn(null)
                .build();
        HierarchyConfig config4b = HierarchyConfig.builder()
                .tableName("user_management")
                .displayNameColumn("display")
                .build();
        assertNotEquals(config4, config4b);

        // Test firstNameColumn null vs non-null
        HierarchyConfig config5 = HierarchyConfig.builder()
                .tableName("user_management")
                .firstNameColumn(null)
                .build();
        HierarchyConfig config5b = HierarchyConfig.builder()
                .tableName("user_management")
                .firstNameColumn("first")
                .build();
        assertNotEquals(config5, config5b);

        // Test lastNameColumn null vs non-null
        HierarchyConfig config6 = HierarchyConfig.builder()
                .tableName("user_management")
                .lastNameColumn(null)
                .build();
        HierarchyConfig config6b = HierarchyConfig.builder()
                .tableName("user_management")
                .lastNameColumn("last")
                .build();
        assertNotEquals(config6, config6b);

        // Test identifierColumn null vs non-null
        HierarchyConfig config7 = HierarchyConfig.builder()
                .tableName("user_management")
                .identifierColumn(null)
                .build();
        HierarchyConfig config7b = HierarchyConfig.builder()
                .tableName("user_management")
                .identifierColumn("identifier")
                .build();
        assertNotEquals(config7, config7b);

        // Test typeColumn null vs non-null
        HierarchyConfig config8 = HierarchyConfig.builder()
                .tableName("user_management")
                .typeColumn(null)
                .build();
        HierarchyConfig config8b = HierarchyConfig.builder()
                .tableName("user_management")
                .typeColumn("type")
                .build();
        assertNotEquals(config8, config8b);

        // Test exclusionColumn null vs non-null
        HierarchyConfig config9 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionColumn(null)
                .build();
        HierarchyConfig config9b = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionColumn("exclusion")
                .build();
        assertNotEquals(config9, config9b);

        // Test exclusionValue null vs non-null
        HierarchyConfig config10 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(null)
                .build();
        HierarchyConfig config10b = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue("value")
                .build();
        assertNotEquals(config10, config10b);

        // Test additionalWhereClause null vs non-null
        HierarchyConfig config11 = HierarchyConfig.builder()
                .tableName("user_management")
                .additionalWhereClause(null)
                .build();
        HierarchyConfig config11b = HierarchyConfig.builder()
                .tableName("user_management")
                .additionalWhereClause("where")
                .build();
        assertNotEquals(config11, config11b);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Both Null for Each Field")
    void hierarchyConfig_EqualsWithBothNullForEachField() {
        // Test each field individually: both null
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName(null)
                .idColumn("id")
                .build();
        assertEquals(config1, config2);

        HierarchyConfig config3 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .build();
        HierarchyConfig config4 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .build();
        assertEquals(config3, config4);

        HierarchyConfig config5 = HierarchyConfig.builder()
                .tableName("user_management")
                .parentColumn(null)
                .build();
        HierarchyConfig config6 = HierarchyConfig.builder()
                .tableName("user_management")
                .parentColumn(null)
                .build();
        assertEquals(config5, config6);

        HierarchyConfig config7 = HierarchyConfig.builder()
                .tableName("user_management")
                .displayNameColumn(null)
                .build();
        HierarchyConfig config8 = HierarchyConfig.builder()
                .tableName("user_management")
                .displayNameColumn(null)
                .build();
        assertEquals(config7, config8);

        HierarchyConfig config9 = HierarchyConfig.builder()
                .tableName("user_management")
                .firstNameColumn(null)
                .build();
        HierarchyConfig config10 = HierarchyConfig.builder()
                .tableName("user_management")
                .firstNameColumn(null)
                .build();
        assertEquals(config9, config10);

        HierarchyConfig config11 = HierarchyConfig.builder()
                .tableName("user_management")
                .lastNameColumn(null)
                .build();
        HierarchyConfig config12 = HierarchyConfig.builder()
                .tableName("user_management")
                .lastNameColumn(null)
                .build();
        assertEquals(config11, config12);

        HierarchyConfig config13 = HierarchyConfig.builder()
                .tableName("user_management")
                .identifierColumn(null)
                .build();
        HierarchyConfig config14 = HierarchyConfig.builder()
                .tableName("user_management")
                .identifierColumn(null)
                .build();
        assertEquals(config13, config14);

        HierarchyConfig config15 = HierarchyConfig.builder()
                .tableName("user_management")
                .typeColumn(null)
                .build();
        HierarchyConfig config16 = HierarchyConfig.builder()
                .tableName("user_management")
                .typeColumn(null)
                .build();
        assertEquals(config15, config16);

        HierarchyConfig config17 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionColumn(null)
                .build();
        HierarchyConfig config18 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionColumn(null)
                .build();
        assertEquals(config17, config18);

        HierarchyConfig config19 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(null)
                .build();
        HierarchyConfig config20 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(null)
                .build();
        assertEquals(config19, config20);

        HierarchyConfig config21 = HierarchyConfig.builder()
                .tableName("user_management")
                .additionalWhereClause(null)
                .build();
        HierarchyConfig config22 = HierarchyConfig.builder()
                .tableName("user_management")
                .additionalWhereClause(null)
                .build();
        assertEquals(config21, config22);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Complex Field Combinations")
    void hierarchyConfig_EqualsWithComplexFieldCombinations() {
        // Test with multiple fields having different null/non-null combinations
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .parentColumn("parent")
                .displayNameColumn(null)
                .firstNameColumn("first")
                .lastNameColumn(null)
                .identifierColumn("identifier")
                .typeColumn(null)
                .exclusionColumn("exclusion")
                .exclusionValue(null)
                .additionalWhereClause("where")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .parentColumn("parent")
                .displayNameColumn(null)
                .firstNameColumn("first")
                .lastNameColumn(null)
                .identifierColumn("identifier")
                .typeColumn(null)
                .exclusionColumn("exclusion")
                .exclusionValue(null)
                .additionalWhereClause("where")
                .build();
        assertEquals(config1, config2);

        // Test with one field different in complex combination
        HierarchyConfig config3 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .parentColumn("parent")
                .displayNameColumn(null)
                .firstNameColumn("first")
                .lastNameColumn(null)
                .identifierColumn("identifier")
                .typeColumn(null)
                .exclusionColumn("exclusion")
                .exclusionValue(null)
                .additionalWhereClause("where")
                .build();
        HierarchyConfig config4 = HierarchyConfig.builder()
                .tableName("user_management")
                .idColumn(null)
                .parentColumn("parent")
                .displayNameColumn(null)
                .firstNameColumn("first")
                .lastNameColumn(null)
                .identifierColumn("identifier")
                .typeColumn(null)
                .exclusionColumn("exclusion")
                .exclusionValue(null)
                .additionalWhereClause("different")
                .build();
        assertNotEquals(config3, config4);
    }

    @Test
    @DisplayName("Test HierarchyConfig - Equals with Different Object Types in ExclusionValue")
    void hierarchyConfig_EqualsWithDifferentObjectTypesInExclusionValue() {
        // Test exclusionValue with different types
        HierarchyConfig config1 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue("string")
                .build();
        HierarchyConfig config2 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(123)
                .build();
        assertNotEquals(config1, config2);

        HierarchyConfig config3 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(true)
                .build();
        HierarchyConfig config4 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(false)
                .build();
        assertNotEquals(config3, config4);

        HierarchyConfig config5 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(true)
                .build();
        HierarchyConfig config6 = HierarchyConfig.builder()
                .tableName("user_management")
                .exclusionValue(true)
                .build();
        assertEquals(config5, config6);
    }
}

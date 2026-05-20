package com.iqg.enplan.usermanagement.dto;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for UserHierarchyDto.
 * Tests constructors, builders, and toSimpleDto method.
 */
class UserHierarchyDtoTest {

    @Test
    @DisplayName("Test UserHierarchyDto - No Args Constructor")
    void userHierarchyDto_NoArgsConstructor() {
        // Act
        UserHierarchyDto dto = new UserHierarchyDto();

        // Assert
        assertNotNull(dto);
    }

    @Test
    @DisplayName("Test UserHierarchyDto - All Args Constructor")
    void userHierarchyDto_AllArgsConstructor() {
        // Arrange
        Long id = 1L;
        String firstName = "John";
        String lastName = "Doe";
        String fullName = "John Doe";
        List<UserHierarchyDto> reportingManagerList = new ArrayList<>();
        List<UserHierarchyDto> directReports = new ArrayList<>();

        // Act
        UserHierarchyDto dto = new UserHierarchyDto(
            id, firstName, lastName, fullName, "email@test.com", "Manager", "IT",
            "1234567890", "Active", true, "reporting", "dotted", false,
            new HashMap<>(), new HashMap<>(), new HashMap<>(), new HashMap<>(),
            new HashMap<>(), new HashMap<>(), new HashMap<>(), new HashMap<>(),
            LocalDateTime.now(), LocalDateTime.now(), "admin", "admin", null, null, null,
            reportingManagerList, directReports, new ArrayList<>(), new ArrayList<>()
        );

        // Assert
        assertNotNull(dto);
        assertEquals(id, dto.getId());
        assertEquals(firstName, dto.getFirstName());
        assertEquals(lastName, dto.getLastName());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - Builder")
    void userHierarchyDto_Builder() {
        // Act
        UserHierarchyDto dto = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .emailId("john@test.com")
                .role("Manager")
                .department("IT")
                .reportingManagerList(new ArrayList<>())
                .directReports(new ArrayList<>())
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - toSimpleDto")
    void userHierarchyDto_ToSimpleDto() {
        // Arrange
        UserHierarchyDto dto = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .emailId("john@test.com")
                .role("Manager")
                .department("IT")
                .phoneNumber("1234567890")
                .status("Active")
                .isEnabled(true)
                .reportingManager("2")
                .dottedOrProjectManager("3")
                .selfReporting(false)
                .regions(new HashMap<>())
                .countries(new HashMap<>())
                .divisions(new HashMap<>())
                .groups(new HashMap<>())
                .departments(new HashMap<>())
                .classField(new HashMap<>())
                .subclass(new HashMap<>())
                .permissions(new HashMap<>())
                .createdAt(LocalDateTime.now())
                .lastUpdatedAt(LocalDateTime.now())
                .createdBy("admin")
                .lastUpdatedBy("admin")
                .reportingManagerList(new ArrayList<>())
                .directReports(new ArrayList<>())
                .dottedProjectManagerList(new ArrayList<>())
                .dottedProjectReports(new ArrayList<>())
                .build();

        // Act
        UserHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertEquals(dto.getFirstName(), simpleDto.getFirstName());
        assertEquals(dto.getLastName(), simpleDto.getLastName());
        assertEquals(dto.getFullName(), simpleDto.getFullName());
        assertEquals(dto.getEmailId(), simpleDto.getEmailId());
        assertEquals(dto.getRole(), simpleDto.getRole());
        assertEquals(dto.getDepartment(), simpleDto.getDepartment());
        assertTrue(simpleDto.getReportingManagerList().isEmpty());
        assertTrue(simpleDto.getDirectReports().isEmpty());
        assertTrue(simpleDto.getDottedProjectManagerList().isEmpty());
        assertTrue(simpleDto.getDottedProjectReports().isEmpty());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - Getters and Setters")
    void userHierarchyDto_GettersAndSetters() {
        // Arrange
        UserHierarchyDto dto = new UserHierarchyDto();
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> regions = new HashMap<>();
        regions.put("region1", "value1");

        // Act
        dto.setId(1L);
        dto.setFirstName("John");
        dto.setLastName("Doe");
        dto.setFullName("John Doe");
        dto.setEmailId("john@test.com");
        dto.setRole("Manager");
        dto.setDepartment("IT");
        dto.setPhoneNumber("1234567890");
        dto.setStatus("Active");
        dto.setIsEnabled(true);
        dto.setReportingManager("2");
        dto.setDottedOrProjectManager("3");
        dto.setSelfReporting(false);
        dto.setRegions(regions);
        dto.setCreatedAt(now);
        dto.setLastUpdatedAt(now);
        dto.setCreatedBy("admin");
        dto.setLastUpdatedBy("admin");
        dto.setReportingManagerList(new ArrayList<>());
        dto.setDirectReports(new ArrayList<>());
        dto.setDottedProjectManagerList(new ArrayList<>());
        dto.setDottedProjectReports(new ArrayList<>());

        // Assert
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
        assertEquals("john@test.com", dto.getEmailId());
        assertEquals("Manager", dto.getRole());
        assertEquals("IT", dto.getDepartment());
        assertEquals("1234567890", dto.getPhoneNumber());
        assertEquals("Active", dto.getStatus());
        assertTrue(dto.getIsEnabled());
        assertEquals("2", dto.getReportingManager());
        assertEquals("3", dto.getDottedOrProjectManager());
        assertFalse(dto.getSelfReporting());
        assertEquals(regions, dto.getRegions());
        assertEquals(now, dto.getCreatedAt());
        assertEquals(now, dto.getLastUpdatedAt());
        assertEquals("admin", dto.getCreatedBy());
        assertEquals("admin", dto.getLastUpdatedBy());
        assertNotNull(dto.getReportingManagerList());
        assertNotNull(dto.getDirectReports());
        assertNotNull(dto.getDottedProjectManagerList());
        assertNotNull(dto.getDottedProjectReports());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - toSimpleDto with Null Values")
    void userHierarchyDto_ToSimpleDtoWithNullValues() {
        // Arrange
        UserHierarchyDto dto = UserHierarchyDto.builder()
                .id(1L)
                .firstName(null)
                .lastName(null)
                .fullName(null)
                .emailId(null)
                .role(null)
                .department(null)
                .phoneNumber(null)
                .status(null)
                .isEnabled(null)
                .reportingManager(null)
                .dottedOrProjectManager(null)
                .selfReporting(null)
                .regions(null)
                .countries(null)
                .divisions(null)
                .groups(null)
                .departments(null)
                .classField(null)
                .subclass(null)
                .permissions(null)
                .createdAt(null)
                .lastUpdatedAt(null)
                .createdBy(null)
                .lastUpdatedBy(null)
                .transferedBy(null)
                .transferedTo(null)
                .transferedDate(null)
                .reportingManagerList(null)
                .directReports(null)
                .dottedProjectManagerList(null)
                .dottedProjectReports(null)
                .build();

        // Act
        UserHierarchyDto simpleDto = dto.toSimpleDto();

        // Assert
        assertNotNull(simpleDto);
        assertEquals(dto.getId(), simpleDto.getId());
        assertNull(simpleDto.getFirstName());
        assertNull(simpleDto.getLastName());
        assertNull(simpleDto.getFullName());
        assertNull(simpleDto.getEmailId());
        assertNull(simpleDto.getRole());
        assertNull(simpleDto.getDepartment());
        assertNotNull(simpleDto.getReportingManagerList());
        assertNotNull(simpleDto.getDirectReports());
        assertNotNull(simpleDto.getDottedProjectManagerList());
        assertNotNull(simpleDto.getDottedProjectReports());
        assertTrue(simpleDto.getReportingManagerList().isEmpty());
        assertTrue(simpleDto.getDirectReports().isEmpty());
        assertTrue(simpleDto.getDottedProjectManagerList().isEmpty());
        assertTrue(simpleDto.getDottedProjectReports().isEmpty());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - equals and hashCode edge cases and field branches")
    void userHierarchyDto_EqualsHashCodeEdgeCases() throws Exception {
        // Create a fully populated DTO
        UserHierarchyDto full = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .emailId("john@test.com")
                .role("Manager")
                .department("IT")
                .phoneNumber("1234567890")
                .status("Active")
                .isEnabled(true)
                .reportingManager("2")
                .dottedOrProjectManager("3")
                .selfReporting(false)
                .regions(new HashMap<>())
                .countries(new HashMap<>())
                .divisions(new HashMap<>())
                .groups(new HashMap<>())
                .departments(new HashMap<>())
                .classField(new HashMap<>())
                .subclass(new HashMap<>())
                .permissions(new HashMap<>())
                .createdAt(LocalDateTime.now())
                .lastUpdatedAt(LocalDateTime.now())
                .createdBy("admin")
                .lastUpdatedBy("admin")
                .transferedBy("admin")
                .transferedTo("user")
                .transferedDate(LocalDateTime.now())
                .reportingManagerList(new ArrayList<>())
                .directReports(new ArrayList<>())
                .dottedProjectManagerList(new ArrayList<>())
                .dottedProjectReports(new ArrayList<>())
                .build();

        // Equality with identical values
        UserHierarchyDto fullCopy = UserHierarchyDto.builder()
                .id(full.getId())
                .firstName(full.getFirstName())
                .lastName(full.getLastName())
                .fullName(full.getFullName())
                .emailId(full.getEmailId())
                .role(full.getRole())
                .department(full.getDepartment())
                .phoneNumber(full.getPhoneNumber())
                .status(full.getStatus())
                .isEnabled(full.getIsEnabled())
                .reportingManager(full.getReportingManager())
                .dottedOrProjectManager(full.getDottedOrProjectManager())
                .selfReporting(full.getSelfReporting())
                .regions(full.getRegions())
                .countries(full.getCountries())
                .divisions(full.getDivisions())
                .groups(full.getGroups())
                .departments(full.getDepartments())
                .classField(full.getClassField())
                .subclass(full.getSubclass())
                .permissions(full.getPermissions())
                .createdAt(full.getCreatedAt())
                .lastUpdatedAt(full.getLastUpdatedAt())
                .createdBy(full.getCreatedBy())
                .lastUpdatedBy(full.getLastUpdatedBy())
                .transferedBy(full.getTransferedBy())
                .transferedTo(full.getTransferedTo())
                .transferedDate(full.getTransferedDate())
                .reportingManagerList(full.getReportingManagerList())
                .directReports(full.getDirectReports())
                .dottedProjectManagerList(full.getDottedProjectManagerList())
                .dottedProjectReports(full.getDottedProjectReports())
                .build();

        assertEquals(full, fullCopy);
        assertEquals(full.hashCode(), fullCopy.hashCode());

        // equals with null and different type
        assertFalse(full.equals(null));
        assertFalse(full.equals("some string"));

        // Subclass that overrides canEqual to return false -> triggers canEqual branch
        class NotEqualSubclass extends UserHierarchyDto {
            @Override
            public boolean canEqual(Object other) {
                return false;
            }
        }

        NotEqualSubclass sub = new NotEqualSubclass();
        sub.setId(full.getId());
        sub.setFirstName(full.getFirstName());
        assertFalse(full.equals(sub));

        // Reflection-based per-field null/non-null checks to exercise Lombok equals/hashCode branches
        String[] fields = new String[]{
                "id","firstName","lastName","fullName","emailId","role","department",
                "phoneNumber","status","isEnabled","reportingManager","dottedOrProjectManager",
                "selfReporting","regions","countries","divisions","groups","departments",
                "classField","subclass","permissions","createdAt","lastUpdatedAt","createdBy",
                "lastUpdatedBy","transferedBy","transferedTo","transferedDate","reportingManagerList",
                "directReports","dottedProjectManagerList","dottedProjectReports"
        };

        // full -> null for each field should make equals false
        for (String fName : fields) {
            UserHierarchyDto modified = deepCopyViaReflection(full);
            java.lang.reflect.Field f = UserHierarchyDto.class.getDeclaredField(fName);
            f.setAccessible(true);
            f.set(modified, null);
            assertFalse(full.equals(modified), "Expected inequality when field '" + fName + "' is null in other");
        }

        // null-base vs single-field set should be not equal (exercises null vs non-null branch)
        UserHierarchyDto nullBase = new UserHierarchyDto();
        for (String fName : fields) {
            UserHierarchyDto single = new UserHierarchyDto();
            java.lang.reflect.Field f = UserHierarchyDto.class.getDeclaredField(fName);
            f.setAccessible(true);
            Object val = f.get(full);
            f.set(single, val);
            assertFalse(full.equals(single), "Expected inequality when base has nulls and other has field '" + fName + "' set");
        }

        // hashCode on object with many nulls should not throw
        UserHierarchyDto mostlyNull = new UserHierarchyDto();
        mostlyNull.setId(2L);
        mostlyNull.hashCode();

        // canEqual direct calls
        assertFalse(full.canEqual("string"));
        assertTrue(full.canEqual(full));
    }

    // Helper: deep copy by constructing new instance and copying declared fields
    private UserHierarchyDto deepCopyViaReflection(UserHierarchyDto src) throws Exception {
        UserHierarchyDto dest = new UserHierarchyDto();
        java.lang.reflect.Field[] fields = UserHierarchyDto.class.getDeclaredFields();
        for (java.lang.reflect.Field f : fields) {
            f.setAccessible(true);
            f.set(dest, f.get(src));
        }
        return dest;
    }

    @Test
    @DisplayName("Test UserHierarchyDto - Additional Getters and Setters")
    void userHierarchyDto_AdditionalGettersAndSetters() {
        // Arrange
        UserHierarchyDto dto = new UserHierarchyDto();
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> countries = new HashMap<>();
        countries.put("country1", "value1");
        Map<String, Object> divisions = new HashMap<>();
        divisions.put("division1", "value1");
        Map<String, Object> groups = new HashMap<>();
        groups.put("group1", "value1");
        Map<String, Object> departments = new HashMap<>();
        departments.put("dept1", "value1");
        Map<String, Object> classField = new HashMap<>();
        classField.put("class1", "value1");
        Map<String, Object> subclass = new HashMap<>();
        subclass.put("subclass1", "value1");
        Map<String, Object> permissions = new HashMap<>();
        permissions.put("perm1", "value1");

        // Act
        dto.setCountries(countries);
        dto.setDivisions(divisions);
        dto.setGroups(groups);
        dto.setDepartments(departments);
        dto.setClassField(classField);
        dto.setSubclass(subclass);
        dto.setPermissions(permissions);
        dto.setTransferedBy("admin");
        dto.setTransferedTo("user");
        dto.setTransferedDate(now);

        // Assert
        assertEquals(countries, dto.getCountries());
        assertEquals(divisions, dto.getDivisions());
        assertEquals(groups, dto.getGroups());
        assertEquals(departments, dto.getDepartments());
        assertEquals(classField, dto.getClassField());
        assertEquals(subclass, dto.getSubclass());
        assertEquals(permissions, dto.getPermissions());
        assertEquals("admin", dto.getTransferedBy());
        assertEquals("user", dto.getTransferedTo());
        assertEquals(now, dto.getTransferedDate());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - All Fields with Builder")
    void userHierarchyDto_AllFieldsWithBuilder() {
        // Arrange
        LocalDateTime now = LocalDateTime.now();
        Map<String, Object> regions = new HashMap<>();
        regions.put("region1", "value1");
        Map<String, Object> countries = new HashMap<>();
        countries.put("country1", "value1");
        Map<String, Object> divisions = new HashMap<>();
        divisions.put("division1", "value1");
        Map<String, Object> groups = new HashMap<>();
        groups.put("group1", "value1");
        Map<String, Object> departments = new HashMap<>();
        departments.put("dept1", "value1");
        Map<String, Object> classField = new HashMap<>();
        classField.put("class1", "value1");
        Map<String, Object> subclass = new HashMap<>();
        subclass.put("subclass1", "value1");
        Map<String, Object> permissions = new HashMap<>();
        permissions.put("perm1", "value1");
        List<UserHierarchyDto> reportingManagerList = new ArrayList<>();
        List<UserHierarchyDto> directReports = new ArrayList<>();
        List<UserHierarchyDto> dottedProjectManagerList = new ArrayList<>();
        List<UserHierarchyDto> dottedProjectReports = new ArrayList<>();

        // Act
        UserHierarchyDto dto = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .emailId("john@test.com")
                .role("Manager")
                .department("IT")
                .phoneNumber("1234567890")
                .status("Active")
                .isEnabled(true)
                .reportingManager("2")
                .dottedOrProjectManager("3")
                .selfReporting(false)
                .regions(regions)
                .countries(countries)
                .divisions(divisions)
                .groups(groups)
                .departments(departments)
                .classField(classField)
                .subclass(subclass)
                .permissions(permissions)
                .createdAt(now)
                .lastUpdatedAt(now)
                .createdBy("admin")
                .lastUpdatedBy("admin")
                .transferedBy("admin")
                .transferedTo("user")
                .transferedDate(now)
                .reportingManagerList(reportingManagerList)
                .directReports(directReports)
                .dottedProjectManagerList(dottedProjectManagerList)
                .dottedProjectReports(dottedProjectReports)
                .build();

        // Assert
        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("John", dto.getFirstName());
        assertEquals("Doe", dto.getLastName());
        assertEquals("John Doe", dto.getFullName());
        assertEquals("john@test.com", dto.getEmailId());
        assertEquals("Manager", dto.getRole());
        assertEquals("IT", dto.getDepartment());
        assertEquals("1234567890", dto.getPhoneNumber());
        assertEquals("Active", dto.getStatus());
        assertTrue(dto.getIsEnabled());
        assertEquals("2", dto.getReportingManager());
        assertEquals("3", dto.getDottedOrProjectManager());
        assertFalse(dto.getSelfReporting());
        assertEquals(regions, dto.getRegions());
        assertEquals(countries, dto.getCountries());
        assertEquals(divisions, dto.getDivisions());
        assertEquals(groups, dto.getGroups());
        assertEquals(departments, dto.getDepartments());
        assertEquals(classField, dto.getClassField());
        assertEquals(subclass, dto.getSubclass());
        assertEquals(permissions, dto.getPermissions());
        assertEquals(now, dto.getCreatedAt());
        assertEquals(now, dto.getLastUpdatedAt());
        assertEquals("admin", dto.getCreatedBy());
        assertEquals("admin", dto.getLastUpdatedBy());
        assertEquals("admin", dto.getTransferedBy());
        assertEquals("user", dto.getTransferedTo());
        assertEquals(now, dto.getTransferedDate());
        assertEquals(reportingManagerList, dto.getReportingManagerList());
        assertEquals(directReports, dto.getDirectReports());
        assertEquals(dottedProjectManagerList, dto.getDottedProjectManagerList());
        assertEquals(dottedProjectReports, dto.getDottedProjectReports());
    }

    @Test
    @DisplayName("Test UserHierarchyDto - Equals and HashCode")
    void userHierarchyDto_EqualsAndHashCode() {
        // Arrange
        UserHierarchyDto dto1 = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();
        UserHierarchyDto dto2 = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();
        UserHierarchyDto dto3 = UserHierarchyDto.builder()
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
    @DisplayName("Test UserHierarchyDto - ToString")
    void userHierarchyDto_ToString() {
        // Arrange
        UserHierarchyDto dto = UserHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .build();

        // Act
        String toString = dto.toString();

        // Assert
        assertNotNull(toString);
        assertTrue(toString.contains("UserHierarchyDto"));
    }
}


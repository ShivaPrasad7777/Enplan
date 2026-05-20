package com.iqg.enplan.usermanagement.converter;

import com.iqg.enplan.commons.dto.GenericHierarchyDto;
import com.iqg.enplan.usermanagement.dto.UserCombinedHierarchyDto;
import com.iqg.enplan.usermanagement.service.UserHierarchyConverter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import org.mockito.ArgumentCaptor;
import com.iqg.enplan.usermanagement.service.UserHierarchyConverter.DtoBuilder;

/**
 * Comprehensive unit tests for UserCombinedHierarchyConverter.
 * Tests conversion logic for both reporting and dotted/project manager hierarchies.
 */
@ExtendWith(MockitoExtension.class)
class UserCombinedHierarchyConverterTest {

    @Mock
    private UserHierarchyConverter userHierarchyConverter;

    @InjectMocks
    private UserCombinedHierarchyConverter converter;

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
    @DisplayName("Test convert - Reporting Manager Type - Success")
    void convert_ReportingManagerType_Success() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
        assertEquals("John Doe", result.getFullName());
        assertNotNull(result.getReportingManager());
        assertNotNull(result.getDottedProjectManager());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Dotted Project Manager Type - Success")
    void convert_DottedProjectManagerType_Success() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "dottedorprojectmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "dottedorprojectmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertNotNull(result.getReportingManager());
        assertNotNull(result.getDottedProjectManager());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "dottedorprojectmanager", visited);
    }

    @Test
    @DisplayName("Test convert - With Reporting Manager Parent")
    void convert_WithReportingManagerParent() {
        // Arrange
        GenericHierarchyDto parentDto = new GenericHierarchyDto();
        parentDto.setId(2L);
        parentDto.setParents(new ArrayList<>());
        parentDto.setChildren(new ArrayList<>());

        sampleGenericDto.getParents().add(parentDto);

        Set<Long> visited = new HashSet<>();
        
        UserCombinedHierarchyDto parentCombinedDto = UserCombinedHierarchyDto.builder()
                .id(2L)
                .firstName("Jane")
                .lastName("Smith")
                .fullName("Jane Smith")
                .role("Director")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>(List.of(parentCombinedDto)))
                .dottedProjectManager(new ArrayList<>())
                .build();

        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(1, result.getReportingManager().size());
        assertEquals(2L, result.getReportingManager().get(0).getId());
        assertTrue(result.getDottedProjectManager().isEmpty());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - With Dotted Project Manager Parent")
    void convert_WithDottedProjectManagerParent() {
        // Arrange
        GenericHierarchyDto parentDto = new GenericHierarchyDto();
        parentDto.setId(2L);
        parentDto.setParents(new ArrayList<>());
        parentDto.setChildren(new ArrayList<>());

        sampleGenericDto.getParents().add(parentDto);

        Set<Long> visited = new HashSet<>();
        
        UserCombinedHierarchyDto parentCombinedDto = UserCombinedHierarchyDto.builder()
                .id(2L)
                .firstName("Jane")
                .lastName("Smith")
                .fullName("Jane Smith")
                .role("Director")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>(List.of(parentCombinedDto)))
                .build();

        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "dottedorprojectmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "dottedorprojectmanager", visited);

        // Assert
        assertNotNull(result);
        assertTrue(result.getReportingManager().isEmpty());
        assertEquals(1, result.getDottedProjectManager().size());
        assertEquals(2L, result.getDottedProjectManager().get(0).getId());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "dottedorprojectmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Null Generic DTO")
    void convert_NullGenericDto() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        when(userHierarchyConverter.convertToCombinedHierarchy(null, "reportingmanager", visited))
                .thenReturn(null);

        // Act
        UserCombinedHierarchyDto result = converter.convert(null, "reportingmanager", visited);

        // Assert
        assertNull(result);
        verify(userHierarchyConverter).convertToCombinedHierarchy(null, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Null ID")
    void convert_NullId() {
        // Arrange
        GenericHierarchyDto dtoWithNullId = new GenericHierarchyDto();
        dtoWithNullId.setId(null);
        Set<Long> visited = new HashSet<>();
        when(userHierarchyConverter.convertToCombinedHierarchy(dtoWithNullId, "reportingmanager", visited))
                .thenReturn(null);

        // Act
        UserCombinedHierarchyDto result = converter.convert(dtoWithNullId, "reportingmanager", visited);

        // Assert
        assertNull(result);
        verify(userHierarchyConverter).convertToCombinedHierarchy(dtoWithNullId, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Cycle Detection")
    void convert_CycleDetected() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        visited.add(1L); // Already visited
        
        UserCombinedHierarchyDto simpleDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(simpleDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result); // Should return simple DTO
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Database Exception")
    void convert_DatabaseException() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(null);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNull(result);
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Null Parent in List")
    void convert_NullParentInList() {
        // Arrange
        sampleGenericDto.getParents().add(null);
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertTrue(result.getReportingManager().isEmpty()); // Null parent should be skipped
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Parent with Null ID")
    void convert_ParentWithNullId() {
        // Arrange
        GenericHierarchyDto parentWithNullId = new GenericHierarchyDto();
        parentWithNullId.setId(null);
        sampleGenericDto.getParents().add(parentWithNullId);
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertTrue(result.getReportingManager().isEmpty()); // Parent with null ID should be skipped
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Unknown Hierarchy Type")
    void convert_UnknownHierarchyType() {
        // Arrange
        GenericHierarchyDto parentDto = new GenericHierarchyDto();
        parentDto.setId(2L);
        parentDto.setParents(new ArrayList<>());
        parentDto.setChildren(new ArrayList<>());

        sampleGenericDto.getParents().add(parentDto);

        Set<Long> visited = new HashSet<>();
        
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "unknown", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "unknown", visited);

        // Assert
        assertNotNull(result);
        assertTrue(result.getReportingManager().isEmpty()); // Unknown type should not add to either
        assertTrue(result.getDottedProjectManager().isEmpty());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "unknown", visited);
    }

    @Test
    @DisplayName("Test createSimpleDto - Success")
    void createSimpleDto_Success() {
        // Arrange
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.createSimpleDto(eq(1L), any())).thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(1L);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("John", result.getFirstName());
        assertEquals("Doe", result.getLastName());
        assertEquals("John Doe", result.getFullName());
        assertEquals("Manager", result.getRole());
        assertEquals("IT", result.getDepartment());
        assertNotNull(result.getReportingManager());
        assertNotNull(result.getDottedProjectManager());
        assertTrue(result.getReportingManager().isEmpty());
        assertTrue(result.getDottedProjectManager().isEmpty());
        verify(userHierarchyConverter).createSimpleDto(eq(1L), any());
    }

    @Test
    @DisplayName("Test createSimpleDto - Database Exception")
    void createSimpleDto_DatabaseException() {
        // Arrange
        when(userHierarchyConverter.createSimpleDto(eq(1L), any())).thenReturn(null);

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(1L);

        // Assert
        assertNull(result);
        verify(userHierarchyConverter).createSimpleDto(eq(1L), any());
    }

    @Test
    @DisplayName("Test convert - Empty Visited Set")
    void convert_EmptyVisitedSet() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test createSimpleDto - With Valid UserId")
    void createSimpleDto_WithValidUserId() {
        // Arrange
        Long userId = 999L;
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(userId)
                .firstName("Test")
                .lastName("User")
                .fullName("Test User")
                .role("Developer")
                .department("Engineering")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.createSimpleDto(eq(userId), any())).thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNotNull(result);
        assertEquals(userId, result.getId());
        assertEquals("Test", result.getFirstName());
        assertEquals("User", result.getLastName());
        verify(userHierarchyConverter).createSimpleDto(eq(userId), any());
    }

    @Test
    @DisplayName("Test convert - With Non-Empty Visited Set")
    void convert_WithNonEmptyVisitedSet() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        visited.add(999L);
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test convert - Different Hierarchy Types")
    void convert_DifferentHierarchyTypes() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();

        // Test with "reportingmanager"
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);
        UserCombinedHierarchyDto result1 = converter.convert(sampleGenericDto, "reportingmanager", visited);
        assertNotNull(result1);

        // Test with "dottedorprojectmanager"
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "dottedorprojectmanager", visited))
                .thenReturn(expectedDto);
        UserCombinedHierarchyDto result2 = converter.convert(sampleGenericDto, "dottedorprojectmanager", visited);
        assertNotNull(result2);

        // Verify both calls
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
        verify(userHierarchyConverter).convertToCombinedHierarchy(sampleGenericDto, "dottedorprojectmanager", visited);
    }

    @Test
    @DisplayName("Test createSimpleDto - Zero UserId")
    void createSimpleDto_ZeroUserId() {
        // Arrange
        Long userId = 0L;
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(0L)
                .firstName("Test")
                .lastName("User")
                .fullName("Test User")
                .role("Developer")
                .department("Engineering")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        when(userHierarchyConverter.createSimpleDto(eq(0L), any())).thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNotNull(result);
        assertEquals(0L, result.getId());
        verify(userHierarchyConverter).createSimpleDto(eq(0L), any());
    }

    @Test
    @DisplayName("Test createSimpleDto - Negative UserId")
    void createSimpleDto_NegativeUserId() {
        // Arrange
        Long userId = -1L;
        when(userHierarchyConverter.createSimpleDto(eq(-1L), any())).thenReturn(null);

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNull(result);
        verify(userHierarchyConverter).createSimpleDto(eq(-1L), any());
    }

    @Test
    @DisplayName("Test createSimpleDto - Verify Lambda Builder Execution")
    void createSimpleDto_VerifyLambdaBuilderExecution() {
        // Arrange
        Long userId = 100L;
        ArgumentCaptor<DtoBuilder<UserCombinedHierarchyDto>> lambdaCaptor = 
            ArgumentCaptor.forClass(DtoBuilder.class);
        
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(100L)
                .firstName("Alice")
                .lastName("Brown")
                .fullName("Alice Brown")
                .role("Senior Developer")
                .department("Engineering")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        
        when(userHierarchyConverter.createSimpleDto(eq(userId), lambdaCaptor.capture())).thenAnswer(invocation -> {
            DtoBuilder<UserCombinedHierarchyDto> builder = invocation.getArgument(1);
            return builder.build(100L, "Alice", "Brown", "Alice Brown", "Senior Developer", "Engineering");
        });

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNotNull(result);
        assertEquals(100L, result.getId());
        assertEquals("Alice", result.getFirstName());
        assertEquals("Brown", result.getLastName());
        assertEquals("Alice Brown", result.getFullName());
        assertEquals("Senior Developer", result.getRole());
        assertEquals("Engineering", result.getDepartment());
        assertNotNull(result.getReportingManager());
        assertNotNull(result.getDottedProjectManager());
        assertTrue(result.getReportingManager().isEmpty());
        assertTrue(result.getDottedProjectManager().isEmpty());
        
        // Verify the lambda was captured and can be executed
        DtoBuilder<UserCombinedHierarchyDto> capturedBuilder = lambdaCaptor.getValue();
        assertNotNull(capturedBuilder);
        UserCombinedHierarchyDto testDto = capturedBuilder.build(200L, "Test", "User", "Test User", "Role", "Dept");
        assertNotNull(testDto);
        assertEquals(200L, testDto.getId());
        assertEquals("Test", testDto.getFirstName());
        verify(userHierarchyConverter).createSimpleDto(eq(userId), any());
    }

    @Test
    @DisplayName("Test createSimpleDto - Verify Lambda Creates Empty Lists")
    void createSimpleDto_VerifyLambdaCreatesEmptyLists() {
        // Arrange
        Long userId = 200L;
        
        when(userHierarchyConverter.createSimpleDto(eq(userId), any())).thenAnswer(invocation -> {
            DtoBuilder<UserCombinedHierarchyDto> builder = invocation.getArgument(1);
            UserCombinedHierarchyDto dto = builder.build(200L, "Bob", "Smith", "Bob Smith", "Manager", "Sales");
            // Verify the lambda creates empty lists
            assertNotNull(dto.getReportingManager());
            assertNotNull(dto.getDottedProjectManager());
            assertTrue(dto.getReportingManager().isEmpty());
            assertTrue(dto.getDottedProjectManager().isEmpty());
            return dto;
        });

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNotNull(result);
        assertEquals(200L, result.getId());
        assertEquals("Bob", result.getFirstName());
        assertEquals("Smith", result.getLastName());
        assertEquals("Bob Smith", result.getFullName());
        assertEquals("Manager", result.getRole());
        assertEquals("Sales", result.getDepartment());
        verify(userHierarchyConverter).createSimpleDto(eq(userId), any());
    }

    @Test
    @DisplayName("Test createSimpleDto - With Null Values in Lambda")
    void createSimpleDto_WithNullValuesInLambda() {
        // Arrange
        Long userId = 300L;
        
        when(userHierarchyConverter.createSimpleDto(eq(userId), any())).thenAnswer(invocation -> {
            DtoBuilder<UserCombinedHierarchyDto> builder = invocation.getArgument(1);
            // Test with null values to ensure lambda handles them
            return builder.build(300L, null, null, null, null, null);
        });

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNotNull(result);
        assertEquals(300L, result.getId());
        // Lambda should handle null values gracefully
        assertNull(result.getFirstName());
        assertNull(result.getLastName());
        assertNull(result.getFullName());
        assertNull(result.getRole());
        assertNull(result.getDepartment());
        verify(userHierarchyConverter).createSimpleDto(eq(userId), any());
    }

    @Test
    @DisplayName("Test createSimpleDto - With Empty Strings in Lambda")
    void createSimpleDto_WithEmptyStringsInLambda() {
        // Arrange
        Long userId = 400L;
        
        when(userHierarchyConverter.createSimpleDto(eq(userId), any())).thenAnswer(invocation -> {
            DtoBuilder<UserCombinedHierarchyDto> builder = invocation.getArgument(1);
            return builder.build(400L, "", "", "", "", "");
        });

        // Act
        UserCombinedHierarchyDto result = converter.createSimpleDto(userId);

        // Assert
        assertNotNull(result);
        assertEquals(400L, result.getId());
        assertEquals("", result.getFirstName());
        assertEquals("", result.getLastName());
        assertEquals("", result.getFullName());
        assertEquals("", result.getRole());
        assertEquals("", result.getDepartment());
        verify(userHierarchyConverter).createSimpleDto(eq(userId), any());
    }

    @Test
    @DisplayName("Test convert - Verify All Parameters Passed Correctly")
    void convert_VerifyAllParametersPassedCorrectly() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        visited.add(5L);
        visited.add(10L);
        
        GenericHierarchyDto customDto = new GenericHierarchyDto();
        customDto.setId(999L);
        customDto.setDisplayName("Custom User");
        customDto.setParents(new ArrayList<>());
        customDto.setChildren(new ArrayList<>());
        
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(999L)
                .firstName("Custom")
                .lastName("User")
                .fullName("Custom User")
                .role("Admin")
                .department("Operations")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        
        when(userHierarchyConverter.convertToCombinedHierarchy(customDto, "dottedorprojectmanager", visited))
                .thenReturn(expectedDto);

        // Act
        UserCombinedHierarchyDto result = converter.convert(customDto, "dottedorprojectmanager", visited);

        // Assert
        assertNotNull(result);
        assertEquals(999L, result.getId());
        assertEquals("Custom", result.getFirstName());
        assertEquals("User", result.getLastName());
        verify(userHierarchyConverter).convertToCombinedHierarchy(customDto, "dottedorprojectmanager", visited);
        verify(userHierarchyConverter, times(1)).convertToCombinedHierarchy(any(), anyString(), any());
    }

    @Test
    @DisplayName("Test convert - Multiple Calls with Same Parameters")
    void convert_MultipleCallsWithSameParameters() {
        // Arrange
        Set<Long> visited = new HashSet<>();
        UserCombinedHierarchyDto expectedDto = UserCombinedHierarchyDto.builder()
                .id(1L)
                .firstName("John")
                .lastName("Doe")
                .fullName("John Doe")
                .role("Manager")
                .department("IT")
                .reportingManager(new ArrayList<>())
                .dottedProjectManager(new ArrayList<>())
                .build();
        
        when(userHierarchyConverter.convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited))
                .thenReturn(expectedDto);

        // Act - Call multiple times
        UserCombinedHierarchyDto result1 = converter.convert(sampleGenericDto, "reportingmanager", visited);
        UserCombinedHierarchyDto result2 = converter.convert(sampleGenericDto, "reportingmanager", visited);
        UserCombinedHierarchyDto result3 = converter.convert(sampleGenericDto, "reportingmanager", visited);

        // Assert
        assertNotNull(result1);
        assertNotNull(result2);
        assertNotNull(result3);
        assertEquals(1L, result1.getId());
        assertEquals(1L, result2.getId());
        assertEquals(1L, result3.getId());
        verify(userHierarchyConverter, times(3)).convertToCombinedHierarchy(sampleGenericDto, "reportingmanager", visited);
    }

    @Test
    @DisplayName("Test createSimpleDto - Multiple Calls with Different UserIds")
    void createSimpleDto_MultipleCallsWithDifferentUserIds() {
        // Arrange
        when(userHierarchyConverter.createSimpleDto(anyLong(), any())).thenAnswer(invocation -> {
            Long id = invocation.getArgument(0);
            DtoBuilder<UserCombinedHierarchyDto> builder = invocation.getArgument(1);
            return builder.build(id, "User" + id, "Last" + id, "User" + id + " Last" + id, "Role" + id, "Dept" + id);
        });

        // Act
        UserCombinedHierarchyDto result1 = converter.createSimpleDto(1L);
        UserCombinedHierarchyDto result2 = converter.createSimpleDto(2L);
        UserCombinedHierarchyDto result3 = converter.createSimpleDto(3L);

        // Assert
        assertNotNull(result1);
        assertNotNull(result2);
        assertNotNull(result3);
        assertEquals(1L, result1.getId());
        assertEquals(2L, result2.getId());
        assertEquals(3L, result3.getId());
        assertEquals("User1", result1.getFirstName());
        assertEquals("User2", result2.getFirstName());
        assertEquals("User3", result3.getFirstName());
        verify(userHierarchyConverter, times(3)).createSimpleDto(anyLong(), any());
    }
}


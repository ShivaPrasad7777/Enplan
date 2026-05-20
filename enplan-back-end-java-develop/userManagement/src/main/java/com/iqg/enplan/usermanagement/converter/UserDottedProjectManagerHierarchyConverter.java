package com.iqg.enplan.usermanagement.converter;

import com.iqg.enplan.commons.converter.AbstractHierarchyConverter;
import com.iqg.enplan.usermanagement.dto.UserDottedProjectManagerHierarchyDto;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Map;

/**
 * Converter for UserDottedProjectManagerHierarchyDto.
 * Extends AbstractHierarchyConverter to reuse common functionality.
 * Follows Single Responsibility Principle - only handles dotted/project manager hierarchy conversion.
 */
@Component
public class UserDottedProjectManagerHierarchyConverter extends AbstractHierarchyConverter<UserDottedProjectManagerHierarchyDto> {
    
    private static final String SIMPLIFIED_USER_SQL = 
        "SELECT id, firstname, lastname, role, department " +
        "FROM user_management WHERE id = ? AND status = 'Active'";
    
    public UserDottedProjectManagerHierarchyConverter(JdbcTemplate jdbcTemplate) {
        super(jdbcTemplate, SIMPLIFIED_USER_SQL);
    }
    
    @Override
    protected UserDottedProjectManagerHierarchyDto buildDto(Map<String, Object> entityRow) {
        String firstName = getStringValue(entityRow.get("firstname"));
        String lastName = getStringValue(entityRow.get("lastname"));
        String fullName = (firstName + " " + lastName).trim();
        Long id = getLongValue(entityRow.get("id"));
        String role = getStringValue(entityRow.get("role"));
        String department = getStringValue(entityRow.get("department"));
        
        return UserDottedProjectManagerHierarchyDto.builder()
                .id(id)
                .firstName(firstName)
                .lastName(lastName)
                .fullName(fullName)
                .role(role)
                .department(department)
                .dottedProjectManager(new ArrayList<>())
                .build();
    }
    
    @Override
    protected void addParent(UserDottedProjectManagerHierarchyDto dto, UserDottedProjectManagerHierarchyDto parent) {
        dto.getDottedProjectManager().add(parent);
    }
    
    @Override
    public UserDottedProjectManagerHierarchyDto createSimpleDto(Long userId) {
        try {
            Map<String, Object> userRow = fetchEntityData(userId);
            return buildDto(userRow);
        } catch (Exception e) {
            return null;
        }
    }
}


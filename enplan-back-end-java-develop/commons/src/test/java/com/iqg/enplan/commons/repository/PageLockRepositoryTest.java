package com.iqg.enplan.commons.repository;

import com.iqg.enplan.commons.config.QueryConfig;
import com.iqg.enplan.commons.model.PageLock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.BeanPropertyRowMapper;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class PageLockRepositoryTest {

    private JdbcTemplate jdbcTemplate;
    private QueryConfig queryConfig;
    private PageLockRepository repository;

    @BeforeEach
    void setUp() {
        jdbcTemplate = mock(JdbcTemplate.class);
        queryConfig = mock(QueryConfig.class);
        repository = new PageLockRepository(jdbcTemplate, queryConfig);
    }

    @Test
    void testFindByPageIdAndParametersJson_found() {
        String pageId = "testPage";
        String paramsJson = "{\"key\":\"value\"}";
        PageLock mockLock = new PageLock();
        mockLock.setPageId(pageId);
        mockLock.setParametersJson(paramsJson);
        mockLock.setLocked(true);
        when(queryConfig.getQuery("findLock")).thenReturn("SELECT * FROM page_lock WHERE page_id = ? AND parameters_json = ?");
        when(jdbcTemplate.queryForObject(
                anyString(),
                any(BeanPropertyRowMapper.class),
                eq(pageId),
                eq(paramsJson)
        )).thenReturn(mockLock);

        Optional<PageLock> result = repository.findByPageIdAndParametersJson(pageId, paramsJson);

        assertTrue(result.isPresent());
        assertEquals(mockLock, result.get());
        verify(queryConfig).getQuery("findLock");
    }

    @Test
    void testFindByPageIdAndParametersJson_notFound() {
        String pageId = "testPage";
        String paramsJson = "{\"key\":\"value\"}";

        when(queryConfig.getQuery("findLock")).thenReturn("SELECT * FROM page_lock WHERE page_id = ? AND parameters_json = ?");
        when(jdbcTemplate.queryForObject(
                anyString(),
                any(BeanPropertyRowMapper.class),
                eq(pageId),
                eq(paramsJson)
        )).thenThrow(mock(DataAccessException.class));

        Optional<PageLock> result = repository.findByPageIdAndParametersJson(pageId, paramsJson);

        assertFalse(result.isPresent());
    }

    @Test
    void testInsert() {
        PageLock lock = new PageLock();
        lock.setPageId("page1");
        lock.setParametersJson("{\"k\":\"v\"}");
        lock.setLocked(true);
        when(queryConfig.getQuery("insertLock")).thenReturn("INSERT INTO page_lock ...");
        repository.insert(lock);
        verify(jdbcTemplate).update("INSERT INTO page_lock ...", "page1", "{\"k\":\"v\"}", true);
    }

    @Test
    void testUpdateLockStatus() {
        // Arrange
        String pageId = "home-page";
        String parametersJson = "{\"userId\":\"123\"}";
        boolean newLockState = true;

        String updateSql = "UPDATE page_locks SET locked = ? WHERE page_id = ? AND parameters_json = ?";
        when(queryConfig.getQuery("updateLock")).thenReturn(updateSql);

        // Act
        repository.updateLockStatus(pageId, parametersJson, newLockState);

        // Assert
        verify(jdbcTemplate, times(1)).update(
                (updateSql),
                (newLockState), (pageId), (parametersJson)
        );
    }
}

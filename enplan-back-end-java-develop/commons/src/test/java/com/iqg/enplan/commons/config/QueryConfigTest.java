package com.iqg.enplan.commons.config;

import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.core.io.Resource;

import java.io.ByteArrayInputStream;
import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class QueryConfigTest {

    @Test
    void testQueryConfigLoadsQueriesAndGetQueryReturnsCorrectValue() throws IOException {
        String mockProperties = "select.user=SELECT * FROM users WHERE id = ?\n" +
                "select.all=SELECT * FROM users";
        ByteArrayInputStream inputStream = new ByteArrayInputStream(mockProperties.getBytes());
        Resource mockResource = Mockito.mock(Resource.class);
        Mockito.when(mockResource.getInputStream()).thenReturn(inputStream);
        QueryConfig queryConfig = new QueryConfig(mockResource);
        assertEquals("SELECT * FROM users WHERE id = ?", queryConfig.getQuery("select.user"));
        assertEquals("SELECT * FROM users", queryConfig.getQuery("select.all"));
        assertNull(queryConfig.getQuery("non.existent.key"));
    }
}

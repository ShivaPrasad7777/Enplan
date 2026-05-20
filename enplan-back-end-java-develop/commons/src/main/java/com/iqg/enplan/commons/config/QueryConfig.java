package com.iqg.enplan.commons.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;

import java.io.IOException;
import java.util.Properties;

@Configuration
public class QueryConfig {
    /**
     * Properties object holding all query mappings loaded from the properties file.
     */
    private final Properties queries = new Properties();

    /**
     * Constructor that loads SQL queries from the specified resource.
     *
     * @param resource the location of the `queries.properties` file on the classpath
     * @throws IOException if the file cannot be read
     */
    public QueryConfig(@Value("classpath:queries.properties") Resource resource) throws IOException {
        queries.load(resource.getInputStream());
    }

    /**
     * Retrieves a SQL query string by its key.
     *
     * @param key the name of the query to retrieve
     * @return the SQL query string, or {@code null} if the key is not found
     */
    public String getQuery(String key) {
        return queries.getProperty(key);
    }
}

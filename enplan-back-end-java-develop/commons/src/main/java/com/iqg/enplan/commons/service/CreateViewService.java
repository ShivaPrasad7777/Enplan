package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.client.CreateViewClient;
import com.iqg.enplan.commons.dto.CreateViewRequest;
import com.iqg.enplan.commons.dto.CreateViewResponse;
import com.iqg.enplan.commons.dto.ViewNameResponse;
import com.iqg.enplan.commons.exception.CustomViewRetrievalException;
import com.iqg.enplan.commons.exception.SqlFileLoadingException;
import com.iqg.enplan.commons.exception.TableCreationException;
import com.iqg.enplan.commons.exception.ViewCreationException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

/**
 * Service class responsible for delegating the view creation request to the Feign client.
 * <p>
 * This class acts as a business layer abstraction over the {@link CreateViewClient},
 * which integrates with the external .NET API that handles view creation logic.
 * </p>
 */
@Service
@Slf4j
public class CreateViewService {
    private final CreateViewClient createViewClient;
    private final JdbcTemplate jdbcTemplate;
    private final ResourceLoader resourceLoader;


    public CreateViewService(CreateViewClient createViewClient, JdbcTemplate jdbcTemplate, ResourceLoader resourceLoader) {
        this.createViewClient = createViewClient;
        this.jdbcTemplate = jdbcTemplate;
        this.resourceLoader = resourceLoader;
    }

    /**
     * Creates a new database view by delegating the request to the external view creation client.
     * <p>
     * If the response status from the client is "Ok", the method proceeds to insert a record
     * of the view into the {@code registered_views} table using a predefined SQL file.
     * </p>
     *
     * @param request the request object containing view definition details such as name, SQL structure, etc.
     * @return a {@link CreateViewResponse} object containing the response status and view name.
     * @throws ViewCreationException if any error occurs during the view creation or database insertion process.
     */
    public CreateViewResponse createView(CreateViewRequest request) {
        try {
            CreateViewResponse response = createViewClient.createView(request);
            String viewName = request.getViewName();
            response.setViewName(viewName);

            if ("Ok".equalsIgnoreCase(response.getStatus())) {
                String tableName = null;
                if (request.getQuery() != null && request.getQuery().getTables() != null
                        && !request.getQuery().getTables().isEmpty()) {
                    tableName = String.join(",", request.getQuery().getTables());
                }
                String insertSql = loadSql("insert_registered_view.sql");
                jdbcTemplate.update(insertSql, viewName, tableName);
            }
            return response;
        } catch (Exception e) {
            throw new ViewCreationException("Failed to create view: " + e.getMessage(), e);
        }
    }

    /**
     * Retrieves all custom view names from the database using a predefined SQL query.
     *
     * <p>This method loads the SQL from an external file, executes it using JdbcTemplate,
     * and returns the result as a ViewNameResponse object. It includes error handling
     * to wrap and throw a custom exception in case of failure.</p>
     *
     * @return ViewNameResponse containing a list of custom view records and a status message.
     * @throws CustomViewRetrievalException if any error occurs while executing the SQL query.
     */
    public ViewNameResponse getAllCustomViewNames() {
        try {
            String sql = loadSql("get_all_custom_views.sql");
            List<Map<String, Object>> views = jdbcTemplate.queryForList(sql);
            return new ViewNameResponse(views, views.isEmpty() ? "No views found" : "Success");
        } catch (Exception e) {
            throw new CustomViewRetrievalException("Failed to retrieve views: " + e.getMessage(), e);
        }
    }

    /**
     * Loads the content of a SQL file from the classpath.
     * This method works both when running from an IDE and from a JAR file.
     *
     * @param filename the name of the SQL file to load (e.g., "get_all_custom_views.sql")
     * @return the SQL content as a String
     * @throws SqlFileLoadingException if the SQL file cannot be loaded or read
     */
    private String loadSql(String filename) {
        try {
            // First try the primary location
            Resource resource = resourceLoader.getResource("classpath:sql/" + filename);
            
            // If not found, try root classpath as a fallback
            if (!resource.exists()) {
                resource = resourceLoader.getResource("classpath:" + filename);
            }
            
            // Use InputStream instead of Files which works with JAR resources
            try (InputStream inputStream = resource.getInputStream()) {
                byte[] bytes = inputStream.readAllBytes();
                return new String(bytes, StandardCharsets.UTF_8);
            }
        } catch (Exception e) {
            throw new SqlFileLoadingException("Failed to load SQL file: " + filename, e);
        }
    }


    @PostConstruct
    public void createTableIfNotExists() {
        String sql = loadSql("create_registered_views.sql");
        jdbcTemplate.execute(sql);
    }
}

package com.iqg.enplan.commons.service;

import com.iqg.enplan.commons.exception.SqlFileLoadingException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.ClassPathResource;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/**
 * Base service class providing common SQL file loading functionality.
 * This class helps eliminate code duplication across services that need to load SQL files.
 */
public abstract class BaseSqlService {

    private static final Logger logger = LoggerFactory.getLogger(BaseSqlService.class);

    /**
     * Loads SQL content from a file in the classpath.
     * 
     * @param fileName the name of the SQL file to load (without path)
     * @return the SQL content as a string
     * @throws SqlFileLoadingException if the file cannot be loaded or read
     */
    protected String loadSql(String fileName) {
        if (fileName == null || fileName.trim().isEmpty()) {
            logger.error("SQL file name cannot be null or empty");
            throw new SqlFileLoadingException("SQL file name cannot be null or empty");
        }
        
        ClassPathResource resource = new ClassPathResource("sql/" + fileName);
        if (!resource.exists()) {
            String errorMsg = "SQL file not found: sql/" + fileName;
            logger.error(errorMsg);
            throw new SqlFileLoadingException(errorMsg);
        }
        
        return readSqlContent(resource, fileName);
    }
    
    /**
     * Reads SQL content from the given resource.
     * 
     * @param resource the ClassPathResource to read from
     * @param fileName the original file name for error reporting
     * @return the SQL content as a string
     * @throws SqlFileLoadingException if reading fails
     */
    private String readSqlContent(ClassPathResource resource, String fileName) {
        try (InputStream inputStream = resource.getInputStream();
             BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream, StandardCharsets.UTF_8))) {
            
            StringBuilder content = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                content.append(line).append("\n");
            }
            
            String sql = content.toString().trim();
            if (sql.isEmpty()) {
                String errorMsg = "SQL file is empty: sql/" + fileName;
                logger.error(errorMsg);
                throw new SqlFileLoadingException(errorMsg);
            }
            
            logger.debug("Successfully loaded SQL file: {}", fileName);
            return sql;
            
        } catch (IOException ioException) { // NOSONAR - Exception is properly logged and rethrown with context
            // Log the exception with full context and rethrow with additional information
            String contextualErrorMsg = String.format("Failed to read SQL file content from: sql/%s", fileName);
            logger.error("IO error occurred while reading SQL file: sql/{}. Root cause: {}", 
                        fileName, ioException.getMessage(), ioException);
            
            // Rethrow with contextual information
            throw new SqlFileLoadingException(contextualErrorMsg + ". Root cause: " + ioException.getMessage(), ioException);
        }
    }
}
package com.iqg.enplan.commons.client;

import com.iqg.enplan.commons.dto.CreateViewRequest;
import com.iqg.enplan.commons.dto.CreateViewResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;

/**
 * Feign client interface for invoking the external .NET API responsible for SQL view creation.
 * <p>
 * This interface uses Spring Cloud OpenFeign to declaratively define
 * HTTP requests to the remote service at the configured URL.
 * </p>
 * <p>
 * The client calls the endpoint <code>/CreateView</code> using HTTP POST,
 * sending a {@link CreateViewRequest} object and expecting a {@link CreateViewResponse} in return.
 * </p>
 */
@FeignClient(name = "viewCreatorClient", url = "${app.external.view-creator.url}")
public interface CreateViewClient {

    /**
     * Sends a POST request to the external service's CreateView endpoint
     * to create a new SQL view based on the provided request data.
     *
     * @param request the {@link CreateViewRequest} containing view details and query definition
     * @return the {@link CreateViewResponse} containing status and message from the external API
     */
    @PostMapping("/api/v1/data/Data/CreateView")
    CreateViewResponse createView(CreateViewRequest request);
}

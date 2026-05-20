package com.iqg.enplan.settings.configuration;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.ComponentScan;

@ComponentScan(basePackages = "com.iqg.enplan.settings.configuration")
@SpringBootTest(properties = {
	"spring.cloud.discovery.enabled=false",
	"eureka.client.enabled=false",
	"eureka.client.register-with-eureka=false",
	"eureka.client.fetch-registry=false",
	"app.migration.api.create-table-url=http://localhost:0",
	"app.migration.api.save-data-url=http://localhost:0"
})
class SettingsConfigurationApplicationTests {

	@Test
	void contextLoads() {
	}

}


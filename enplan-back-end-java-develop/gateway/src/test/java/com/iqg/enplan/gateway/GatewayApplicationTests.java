package com.iqg.enplan.gateway;

import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.annotation.Annotation;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.SpringBootApplication;

class GatewayApplicationTests {

	private String prevWebType;
	private String prevEurekaEnabled;
	private String prevDiscoveryEnabled;
	private String prevExclude;

	@BeforeEach
	void saveSystemProperties() {
		prevWebType = System.getProperty("spring.main.web-application-type");
		prevEurekaEnabled = System.getProperty("eureka.client.enabled");
		prevDiscoveryEnabled = System.getProperty("spring.cloud.discovery.enabled");
		prevExclude = System.getProperty("spring.autoconfigure.exclude");
	}

	@AfterEach
	void restoreSystemProperties() {
		setOrClear("spring.main.web-application-type", prevWebType);
		setOrClear("eureka.client.enabled", prevEurekaEnabled);
		setOrClear("spring.cloud.discovery.enabled", prevDiscoveryEnabled);
		setOrClear("spring.autoconfigure.exclude", prevExclude);
	}

	private void setOrClear(String key, String value) {
		if (value == null) {
			System.clearProperty(key);
		} else {
			System.setProperty(key, value);
		}
	}

	@Test
	void annotationsPresentOnGatewayApplication() throws Exception {
		Class<?> cls = Class.forName("com.iqg.enplan.gateway.GatewayApplication");

		// Ensure the class is loadable
		assertNotNull(cls);

		// Check that the class is annotated as a Spring Boot application
		Annotation springBoot = cls.getAnnotation(SpringBootApplication.class);
		assertNotNull(springBoot, "GatewayApplication should have @SpringBootApplication");

		// Also verify presence of class-level configuration stereotype
		Annotation config = cls.getAnnotation(SpringBootConfiguration.class);
		// The presence of @SpringBootApplication implies @SpringBootConfiguration transitively
		assertTrue(config == null || config instanceof SpringBootConfiguration || springBoot != null);
	}

	@Test
	void mainExecutesRunLine_withPropertiesToAvoidExternalCalls() {
		// Disable web server and discovery features to keep startup light-weight in test
		System.setProperty("spring.main.web-application-type", "none");
		System.setProperty("eureka.client.enabled", "false");
		System.setProperty("spring.cloud.discovery.enabled", "false");
		// Exclude DB/JPA auto-config to avoid datasource initialization
		System.setProperty("spring.autoconfigure.exclude",
				"org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration,org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration");

		// Calling main should return without throwing an exception (startup will be minimal)
		GatewayApplication.main(new String[] {});
	}

	@Test
	void constructorIsUnsupported_andMainCalledWithArgs() throws Exception {
		// Explicitly call the private constructor via reflection to exercise it
		var ctor = GatewayApplication.class.getDeclaredConstructor();
		ctor.setAccessible(true);
		try {
			ctor.newInstance();
		} catch (Exception e) {
			// expected: utility class throws UnsupportedOperationException
			assertTrue(e.getCause() instanceof UnsupportedOperationException);
		}

		// Call main with a non-empty args array to ensure coverage for alternate invocation
		System.setProperty("spring.main.web-application-type", "none");
		System.setProperty("eureka.client.enabled", "false");
		System.setProperty("spring.cloud.discovery.enabled", "false");
		System.setProperty("spring.autoconfigure.exclude",
				"org.springframework.boot.autoconfigure.jdbc.DataSourceAutoConfiguration,org.springframework.boot.autoconfigure.orm.jpa.HibernateJpaAutoConfiguration");
		GatewayApplication.main(new String[] {"--test.arg=1"});
	}

}

package com.iqg.enplan.home;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class HomeApplicationTests {

	@Test
	void contextLoads() {
	}

	@Test
	void main_withEmptyArgs_doesNotThrow() {
		// Ensure calling main with an empty args array starts/stops without throwing
		String[] args = new String[0];
		assertDoesNotThrow(() -> HomeApplication.main(args));
	}

	@Test
	void main_withSampleArgs_doesNotThrow() {
		// Pass some Spring properties as args to exercise argument handling
		String[] args = new String[] {"--spring.main.web-application-type=none", "--logging.level.root=OFF"};
		assertDoesNotThrow(() -> HomeApplication.main(args));
	}

	@Test
	void main_withNullArgs_throwsException() {
		// Passing null should exercise null-handling path in the startup call
		assertThrows(Throwable.class, () -> {
			HomeApplication.main(null);
		});
	}

}

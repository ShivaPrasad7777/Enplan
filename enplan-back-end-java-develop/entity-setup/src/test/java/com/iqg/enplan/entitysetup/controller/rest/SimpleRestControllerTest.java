package com.iqg.enplan.entitysetup.controller.rest;

import org.junit.jupiter.api.Test;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;

class SimpleRestControllerTest {

    @Test
    void sayHello_withName_returnsGreeting() {
        SimpleRestController controller = new SimpleRestController();
        Map<String, String> res = controller.sayHello("Alice");
        assertEquals("Hello, Alice!", res.get("message"));
        assertNotNull(res.get("timestamp"));
    }

    @Test
    void sayHello_withBlankName_defaultsToWorld() {
        SimpleRestController controller = new SimpleRestController();
        Map<String, String> res = controller.sayHello("");
        assertEquals("Hello, World!", res.get("message"));
    }

    @Test
    void sayHello_withNullName_defaultsToWorld() {
        SimpleRestController controller = new SimpleRestController();
        Map<String, String> res = controller.sayHello(null);
        assertEquals("Hello, World!", res.get("message"));
    }

    @Test
    void sayHello_withWhitespaceName_defaultsToWorld() {
        SimpleRestController controller = new SimpleRestController();
        Map<String, String> res = controller.sayHello("   ");
        assertEquals("Hello, World!", res.get("message"));
    }
}

package kr.ac.mjc.wayable.route.api;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(RouteController.class)
@TestPropertySource(properties = "app.data-mode=mock")
class RouteControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Test
    void returnsGeneralAndAccessibleDemoRoutes() throws Exception {
        mockMvc.perform(get("/api/routes/demo"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.routes", hasSize(2)))
            .andExpect(jsonPath("$.routes[0].available").value(false))
            .andExpect(jsonPath("$.routes[1].type").value("ACCESSIBLE"))
            .andExpect(jsonPath("$.routes[1].available").value(true));
    }
}


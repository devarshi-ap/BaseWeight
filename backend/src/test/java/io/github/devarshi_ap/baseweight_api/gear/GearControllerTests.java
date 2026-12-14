package io.github.devarshi_ap.baseweight_api.gear;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import io.github.devarshi_ap.baseweight_api.TestcontainersConfiguration;

import io.github.devarshi_ap.baseweight_api.catalog.CatalogService;
import io.github.devarshi_ap.baseweight_api.user.User;
import io.github.devarshi_ap.baseweight_api.user.UserService;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.oidcLogin;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import org.springframework.http.MediaType;

@SpringBootTest 
@AutoConfigureMockMvc 
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class GearControllerTests {
    
    // dependencies
    private static final String SUB = "sub-a";

    @Autowired private MockMvc mockMvc;
    @Autowired private UserService userService;
    @Autowired private CatalogService catalogService;
    @Autowired private JdbcClient jdbcClient;

    private Long slotId;

    // BeforeEach
    @BeforeEach
    void setUp() {
        jdbcClient.sql("DELETE FROM users").update();
        User user = userService.signInOrRegister(SUB, "example1@gmail.com", "Steve Jobs");
        slotId = catalogService.getSlotsVisibleTo(user.getId()).get(0).getId();
    }

    // helper fx's

    // JSON body for a create request
    private String gearJson(int unitWeightG) {
        return """
                {"slotId": %d, "name": "Tent", "unitWeightG": %d, "quantity": 1}
                """.formatted(slotId, unitWeightG);
    }

    // Tests

    // Anonymous GET /api/gear → 401.
    @Test
    void rejectsAnonymousUser() throws Exception {
        mockMvc.perform(get("/api/gear"))
                .andExpect(status().isUnauthorized());
    }
    
    // POST with a valid body → 201, with the JSON echoed back.
    @Test
    void createsGear() throws Exception {
        mockMvc.perform(post("/api/gear")
                        .with(oidcLogin().idToken(token -> token.subject(SUB)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(gearJson(2209)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Tent"))
                .andExpect(jsonPath("$.totalWeightG").value(2209));
    }

    // POST with unitWeightG: 0 → 400.
    @Test
    void rejectsInvalidWeight() throws Exception {
        mockMvc.perform(post("/api/gear")
                        .with(oidcLogin().idToken(token -> token.subject(SUB)))
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(gearJson(0)))
                .andExpect(status().isBadRequest());
    }

    // POST without a CSRF token → 403
    @Test
    void rejectsPostWithoutCsrfToken() throws Exception {
        mockMvc.perform(post("/api/gear")
                        .with(oidcLogin().idToken(token -> token.subject(SUB)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(gearJson(2209)))
                .andExpect(status().isForbidden());
    }
}
